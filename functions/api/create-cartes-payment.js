import { FEDAPAY_SECRET_KEY_HARDCODED, json, pickCallbackUrl, upsertTx } from './_shared.js';
import { compteCartes, addOrder, CARTES_PRIX, CARTES_QUOTA } from './_cartes.js';

const API = 'https://api.fedapay.com/v1';

export async function onRequestPost({ request, env }) {
  const db = env.FPB_DB;
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Requête invalide.' }, 400); }
  const compte = await compteCartes(db, b.phone, b.code);
  if (!compte) return json({ error: 'Connectez-vous à votre compte FicheProBot.' }, 401);
  if (compte.owner) return json({ error: 'Le compte propriétaire est déjà illimité.' }, 400);
  const headers = { 'Authorization': `Bearer ${FEDAPAY_SECRET_KEY_HARDCODED}`, 'Content-Type': 'application/json' };
  const u = compte.user;
  try {
    const r = await fetch(`${API}/transactions`, { method: 'POST', headers, body: JSON.stringify({
      description: `Carte scolaire FicheProBot - ${CARTES_QUOTA} élèves`, amount: CARTES_PRIX, currency: { iso: 'XOF' },
      callback_url: pickCallbackUrl(b.callbackUrl, request),
      customer: { firstname: u.prenom || u.nom, lastname: u.nom, phone_number: { number: compte.phone, country: 'bj' } } }) });
    const d = await r.json();
    const id = (d['v1/transaction'] && d['v1/transaction'].id) || d.id;
    if (!r.ok || !id) return json({ error: d.message || 'Erreur lors de la création de la transaction.' }, 502);
    const t = await (await fetch(`${API}/transactions/${id}/token`, { method: 'POST', headers })).json();
    if (!t.url) return json({ error: 'Lien de paiement indisponible.' }, 502);
    await addOrder(db, id, compte.phone);
    await upsertTx(db, id, { type: 'cartes', status: 'pending', phone: compte.phone, nom: u.nom, prenom: u.prenom, amount: CARTES_PRIX, createdAt: Date.now() });
    return json({ url: t.url, transactionId: id });
  } catch (e) {
    return json({ error: 'Erreur réseau vers FedaPay.' }, 500);
  }
}

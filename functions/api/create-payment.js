// Cloudflare Pages Function — /api/create-payment
//
// Crée une transaction FedaPay avec le client (nom, prénom, téléphone, email)
// déjà attaché, puis génère le lien de paiement correspondant.

import { FEDAPAY_SECRET_KEY_HARDCODED, PLANS, planIndexFor, getPlanAmounts, getTiersEnabled, pickCallbackUrl, upsertTx, normalizePhone, getUser } from './_shared.js';

import { addOrder, CARTES_PRIX } from './_cartes.js';
import { requireVerifiedForNewAccount, saveAccountEmail, consumeToken } from './_verify.js';

const FEDAPAY_API_BASE = 'https://api.fedapay.com/v1';

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;

  const secretKey = FEDAPAY_SECRET_KEY_HARDCODED;
  if (!secretKey) {
    return json({ error: 'Clé FedaPay non configurée côté serveur.' }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Requête invalide.' }, 400);
  }

  const { days, tier, firstname, lastname, phone, email, callbackUrl, verifyToken, cartes } = body || {};

  // Montant calculé côté serveur à partir de la formule (jamais reçu du
  // client, pour éviter toute manipulation) — prix courants éventuellement
  // modifiés depuis l'onglet "Abonnements" du dashboard admin.
  const planIndex = planIndexFor(days, tier);
  if (planIndex === -1) {
    return json({ error: 'Formule inconnue.' }, 400);
  }
  if (!(await getTiersEnabled(db))) {
    return json({ error: "Les abonnements ne sont pas disponibles pour le moment." }, 403);
  }
  const amounts = await getPlanAmounts(db);
  const amount = amounts[planIndex];
  if (!amount) {
    return json({ error: 'Formule inconnue.' }, 400);
  }
  if (!firstname || !lastname || !phone) {
    return json({ error: 'Nom, prénom et téléphone requis.' }, 400);
  }

  // Nouveau compte : l'email doit avoir été vérifié (si l'envoi d'emails est configuré). Renouvellement : pas nécessaire.
  const phoneDigits = normalizePhone(phone);
  const gate = await requireVerifiedForNewAccount(db, context.env, phoneDigits, verifyToken, await getUser(db, phoneDigits));
  if (!gate.ok) return json({ error: 'Vérifie ton email avant de payer.', reason: 'verification_required' }, 403);

  const customer = {
    firstname: String(firstname),
    lastname: String(lastname),
    phone_number: { number: String(phone), country: 'bj' }
  };
  if (gate.email) customer.email = gate.email; else if (email) customer.email = String(email);

  try {
    const txRes = await fetch(`${FEDAPAY_API_BASE}/transactions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: `Abonnement FicheProBot ${({ manuel: 'Manuel', assiste: 'Assisté', base: 'Base', standard: 'Standard', premium: 'Premium' })[PLANS[planIndex].tier] || ''} - ${days} jours`,
        amount: amount + (cartes ? CARTES_PRIX : 0),
        currency: { iso: 'XOF' },
        callback_url: pickCallbackUrl(callbackUrl, request),
        customer
      })
    });

    const txData = await txRes.json();
    if (!txRes.ok) {
      return json({ error: txData.message || 'Erreur lors de la création de la transaction.' }, 502);
    }
    const transactionId = (txData['v1/transaction'] && txData['v1/transaction'].id) || txData.id;
    if (!transactionId) {
      return json({ error: 'Identifiant de transaction introuvable.' }, 502);
    }

    const tokenRes = await fetch(`${FEDAPAY_API_BASE}/transactions/${transactionId}/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secretKey}`,
        'Content-Type': 'application/json'
      }
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.url) {
      return json({ error: tokenData.message || 'Erreur lors de la génération du lien de paiement.' }, 502);
    }

    if (cartes) await addOrder(db, transactionId, phone);

    // Réservation AVANT la redirection : le webhook (ou la vérification active de /api/payment-status) retrouve ainsi
    // la formule et le compte même si le prix a été modifié depuis, et l'application peut suivre le paiement tout de suite.
    try {
      await upsertTx(db, transactionId, {
        type: 'subscription', status: 'pending', planIndex, phone: normalizePhone(phone),
        nom: String(lastname), prenom: String(firstname), amount: amount + (cartes ? CARTES_PRIX : 0), createdAt: Date.now()
      });
    } catch (e) { /* le webhook sait aussi retrouver la formule par le montant */ }

    if (gate.token) { try { if (gate.email) await saveAccountEmail(db, phoneDigits, gate.email, false); await consumeToken(db, context.env, verifyToken); } catch (e) {} }
    return json({ url: tokenData.url, transactionId });
  } catch (err) {
    return json({ error: 'Erreur réseau vers FedaPay.' }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

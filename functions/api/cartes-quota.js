import { json } from './_shared.js';
import { compteCartes, etatCartes } from './_cartes.js';

/* POST { phone, code, keys? } : état du quota ; avec keys, réserve les élèves avant le PDF. */
export async function onRequestPost({ request, env }) {
  const db = env.FPB_DB;
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Requête invalide.' }, 400); }
  const compte = await compteCartes(db, b.phone, b.code);
  if (!compte) return json({ error: 'Connectez-vous à votre compte FicheProBot.' }, 401);
  if (compte.owner) return json({ ok: true, owner: true });
  const etat = await etatCartes(db, compte.phone);
  const keys = [...new Set((Array.isArray(b.keys) ? b.keys : []).filter(k => /^[0-9a-f]{64}$/.test(k)))];
  if (!keys.length) return json({ ok: true, ...etat });
  const { results } = await db.prepare('SELECT cle FROM cartes_eleves WHERE phone = ?').bind(compte.phone).all();
  const deja = new Set((results || []).map(r => r.cle));
  const neufs = keys.filter(k => !deja.has(k));
  if (!etat.total || etat.used + neufs.length > etat.total) {
    return json({ ok: false, ...etat, nouveaux: neufs.length, error: !etat.total ? 'Option carte scolaire non payée.' : `Quota insuffisant : ${etat.total - etat.used} élève(s) restant(s), ${neufs.length} nouveau(x) demandé(s).` }, 402);
  }
  for (const k of neufs) await db.prepare('INSERT OR IGNORE INTO cartes_eleves (phone, cle) VALUES (?, ?)').bind(compte.phone, k).run();
  return json({ ok: true, total: etat.total, used: etat.used + neufs.length });
}

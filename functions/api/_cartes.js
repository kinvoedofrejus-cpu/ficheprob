import { normalizePhone, getUser } from './_shared.js';
import { OWNER_PHONE_HARDCODED, OWNER_CODE_HARDCODED } from './user-login.js';

export const CARTES_PRIX = 3000;
export const CARTES_QUOTA = 80;

export async function ensureCartes(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS cartes_orders (tx_id TEXT PRIMARY KEY, phone TEXT NOT NULL, credited INTEGER NOT NULL DEFAULT 0)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS cartes_eleves (phone TEXT NOT NULL, cle TEXT NOT NULL, PRIMARY KEY (phone, cle))').run();
}

/* Renvoie { phone, owner } si le numéro et le code sont bons, sinon null. */
export async function compteCartes(db, phone, code) {
  const p = normalizePhone(phone), c = String(code || '').trim().toUpperCase();
  if (p.length < 8 || !c) return null;
  if (p === normalizePhone(OWNER_PHONE_HARDCODED) && c === OWNER_CODE_HARDCODED) return { phone: p, owner: true };
  const u = await getUser(db, p);
  return u && u.active && (u.code || '').toUpperCase() === c ? { phone: p, owner: false, user: u } : null;
}

export async function addOrder(db, txId, phone) {
  await ensureCartes(db);
  await db.prepare('INSERT OR IGNORE INTO cartes_orders (tx_id, phone) VALUES (?, ?)').bind(String(txId), normalizePhone(phone)).run();
}

export async function creditCartes(db, txId) {
  await ensureCartes(db);
  await db.prepare('UPDATE cartes_orders SET credited = 1 WHERE tx_id = ?').bind(String(txId)).run();
}

/* Le droit = 80 élèves par commande payée ; chaque élève n'est compté qu'une fois. */
export async function etatCartes(db, phone) {
  await ensureCartes(db);
  const o = await db.prepare('SELECT COUNT(*) AS n FROM cartes_orders WHERE phone = ? AND credited = 1').bind(phone).first();
  const e = await db.prepare('SELECT COUNT(*) AS n FROM cartes_eleves WHERE phone = ?').bind(phone).first();
  return { total: o.n * CARTES_QUOTA, used: e.n };
}

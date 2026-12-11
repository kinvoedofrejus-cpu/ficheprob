/*
  Synchronisation de l'historique des discussions avec Mr KINVOS (décembre 2026).

  La conversation d'un compte est stockée dans la table D1 « chat_sync » (une ligne par compte).
  Table créée au besoin (CREATE TABLE IF NOT EXISTS) : aucune migration à lancer.

  POST /api/sync-chat
    { phone, code, add: [ { k, t, role, text, id?, photo? } ], clear?: true, clearedAt?: <ms> }
  Réponse
    { ok, messages: [ { k, t, role, text, id?, photo? } ], clearedAt }

  - k = identifiant unique du message, t = heure de création (ms) : la fusion se fait par k (pas de doublon),
    l'ordre est celui de t.
  - Effacer la conversation (clear) : on retient l'heure d'effacement ; tout message plus ancien est supprimé
    sur TOUS les téléphones à leur prochaine synchronisation.
  - On garde les 80 derniers messages (comme sur le téléphone).
  - Authentification : même principe que sync-fiches (numéro + code d'accès).
*/
import { normalizePhone, json, getUser } from './_shared.js';

const OWNER_PHONE_HARDCODED = '0166661846';
const OWNER_CODE_HARDCODED = 'KINVOS';

const MAX_MESSAGES = 80;
const MAX_ADD_PER_CALL = 120;
const MAX_TEXT = 5000;
const MAX_BYTES = 600 * 1024;   // une ligne D1 ne doit pas dépasser ~2 Mo

let tableReady = false;
async function ensureTable(db) {
  if (tableReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS chat_sync (
    phone      TEXT PRIMARY KEY,
    data       TEXT NOT NULL DEFAULT '[]',
    cleared_at INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL DEFAULT 0
  )`).run();
  tableReady = true;
}

function cleanMessage(m) {
  if (!m || typeof m !== 'object') return null;
  const k = String(m.k || '').slice(0, 60);
  const t = Number(m.t) || 0;
  const role = m.role === 'user' ? 'user' : (m.role === 'bot' ? 'bot' : '');
  const text = String(m.text == null ? '' : m.text).slice(0, MAX_TEXT);
  if (!k || !t || !role || !text) return null;
  const out = { k, t, role, text };
  const id = String(m.id || '').slice(0, 40);
  if (id) out.id = id;
  if (m.photo) out.photo = true;
  return out;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const code = (body.code || '').trim().toUpperCase();
    if (phone.length < 8 || !code) return json({ ok: false, reason: 'invalid' }, 400);

    const isOwner = phone === normalizePhone(OWNER_PHONE_HARDCODED) && code === OWNER_CODE_HARDCODED;
    if (!isOwner) {
      const record = await getUser(db, phone);
      if (!record || (record.code || '').toUpperCase() !== code) return json({ ok: false, reason: 'invalid' }, 401);
      if (!record.active) return json({ ok: false, reason: 'inactive' }, 403);
      // Pas de contrôle d'expiration : l'enseignant doit toujours retrouver ses discussions.
    }

    await ensureTable(db);

    const row = await db.prepare('SELECT data, cleared_at FROM chat_sync WHERE phone = ?').bind(phone).first();
    let list = [];
    if (row && row.data) { try { list = JSON.parse(row.data) || []; } catch (e) { list = []; } }
    let clearedAt = (row && row.cleared_at) || 0;
    let changed = false;

    // Effacement demandé : on retient l'heure (celle du téléphone, plafonnée à « maintenant + 5 min »).
    if (body.clear) {
      const now = Date.now();
      const asked = Math.min(Number(body.clearedAt) || now, now + 5 * 60 * 1000);
      if (asked > clearedAt) clearedAt = asked;
      changed = true;
    }
    if (clearedAt) {
      const before = list.length;
      list = list.filter(m => m.t > clearedAt);
      if (list.length !== before) changed = true;
    }

    // Fusion des nouveaux messages (par identifiant k).
    const add = Array.isArray(body.add) ? body.add.slice(0, MAX_ADD_PER_CALL) : [];
    if (add.length) {
      const known = new Set(list.map(m => m.k));
      for (const raw of add) {
        const m = cleanMessage(raw);
        if (!m || m.t <= clearedAt || known.has(m.k)) continue;
        known.add(m.k); list.push(m); changed = true;
      }
    }

    if (changed) {
      list.sort((a, b) => a.t - b.t || (a.k < b.k ? -1 : 1));
      if (list.length > MAX_MESSAGES) list = list.slice(-MAX_MESSAGES);
      let dataStr = JSON.stringify(list);
      while (dataStr.length > MAX_BYTES && list.length > 1) { list.shift(); dataStr = JSON.stringify(list); }
      await db.prepare(`
        INSERT INTO chat_sync (phone, data, cleared_at, updated_at) VALUES (?,?,?,?)
        ON CONFLICT(phone) DO UPDATE SET data = excluded.data, cleared_at = excluded.cleared_at, updated_at = excluded.updated_at
      `).bind(phone, dataStr, clearedAt, Date.now()).run();
    }

    return json({ ok: true, messages: list, clearedAt });
  } catch (err) {
    return json({ error: 'Erreur de synchronisation : ' + err.message }, 500);
  }
}

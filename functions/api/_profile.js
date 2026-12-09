import { normalizePhone, getUser, isAmbassadorUser } from './_shared.js';

/* Profil enrichi du compte (décembre 2026) : photo de profil, photo de couverture, galerie, école, fonction, ville, présentation.
   Table à part (user_profiles) : elle se crée toute seule au premier appel, la table « users » n'est jamais modifiée.
   Les photos sont dans R2 (FPB_IMAGES) sous « <téléphone>/profil/... » et servies par /api/get-image. */

const OWNER_PHONE_HARDCODED = '0166661846';
const OWNER_CODE_HARDCODED = 'KINVOS';

export const GALLERY_MAX = 8;
export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
export const NAME_CHANGES_MAX = 3;                       // changements de nom/prénom autorisés…
export const NAME_CHANGES_WINDOW_MS = 30 * 24 * 3600 * 1000; // …par période de 30 jours

/* Classes que l'enseignant peut déclarer comme « classe tenue cette année ». */
export const CLASSES_TENUES = ['Maternelle', 'CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'];

let ready = false;
export async function ensureProfileTable(db) {
  if (ready) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS user_profiles (
    phone TEXT PRIMARY KEY, ecole TEXT, fonction TEXT, ville TEXT, bio TEXT,
    avatar TEXT, cover TEXT, gallery TEXT DEFAULT '[]', name_changes TEXT DEFAULT '[]', updated_at INTEGER,
    classe_tenue TEXT, directeur TEXT, circonscription TEXT)`).run();
  /* Table créée avant décembre 2026 : on ajoute les colonnes manquantes (classe tenue, directeur, circonscription). */
  try {
    const info = await db.prepare('PRAGMA table_info(user_profiles)').all();
    const have = new Set(((info && info.results) || []).map(c => c.name));
    for (const col of ['classe_tenue', 'directeur', 'circonscription']) {
      if (!have.has(col)) await db.prepare(`ALTER TABLE user_profiles ADD COLUMN ${col} TEXT`).run();
    }
  } catch (e) { /* colonne déjà ajoutée par un autre appel en parallèle : sans conséquence */ }
  ready = true;
}

/* Vérifie numéro + code (comme record-usage / save-contact). Un compte expiré repasse déjà au niveau gratuit à la lecture,
   donc seul un compte désactivé est refusé. Renvoie { ok, phone, record, isOwner } ou { ok:false, status, reason }. */
export async function authAccount(db, phoneRaw, codeRaw) {
  const phone = normalizePhone(phoneRaw);
  const code = String(codeRaw || '').trim().toUpperCase();
  if (phone.length < 8 || !code) return { ok: false, status: 400, reason: 'invalid' };
  if (phone === normalizePhone(OWNER_PHONE_HARDCODED) && code === OWNER_CODE_HARDCODED) {
    return { ok: true, phone, record: null, isOwner: true };
  }
  const record = await getUser(db, phone);
  if (!record || String(record.code || '').toUpperCase() !== code) return { ok: false, status: 401, reason: 'invalid' };
  if (!record.active) return { ok: false, status: 403, reason: 'inactive' };
  return { ok: true, phone, record, isOwner: false };
}

export async function getProfileRow(db, phone) {
  await ensureProfileTable(db);
  return await db.prepare('SELECT * FROM user_profiles WHERE phone = ?').bind(phone).first();
}

function parseList(raw) {
  try { const a = JSON.parse(raw || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
export function parseGallery(row) { return parseList(row && row.gallery).filter(k => typeof k === 'string'); }
export function parseNameChanges(row) { return parseList(row && row.name_changes).map(Number).filter(n => Number.isFinite(n)); }

export function imageUrl(key) { return key ? `/api/get-image?key=${encodeURIComponent(key)}` : ''; }

/* Texte propre : une seule ligne (sauf présentation), longueur limitée, pas de balises. */
export function cleanText(v, max, multiline) {
  let s = String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\u0000/g, '');
  s = multiline ? s.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

export function nameChangesLeft(row, now = Date.now()) {
  const recent = parseNameChanges(row).filter(t => now - t < NAME_CHANGES_WINDOW_MS);
  return Math.max(0, NAME_CHANGES_MAX - recent.length);
}

/* Vue envoyée à l'application. */
export function profileView(auth, row, contact) {
  const r = row || {};
  const rec = auth.record || {};
  return {
    phone: auth.phone,
    nom: rec.nom || '',
    prenom: rec.prenom || '',
    ecole: r.ecole || '',
    fonction: r.fonction || '',
    ville: r.ville || '',
    circ: r.circonscription || '',
    classe: r.classe_tenue || '',
    directeur: r.directeur || '',
    bio: r.bio || '',
    email: (contact && contact.email) || '',
    whatsapp: (contact && contact.whatsapp) || '',
    avatar: imageUrl(r.avatar),
    cover: imageUrl(r.cover),
    gallery: parseGallery(r).map(k => ({ key: k, url: imageUrl(k) })),
    galleryMax: GALLERY_MAX,
    memberSince: rec.createdAt || null,
    ambassador: !!(auth.record && isAmbassadorUser(auth.record)),
    nameChangesLeft: auth.isOwner ? null : nameChangesLeft(row)
  };
}

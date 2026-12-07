import { json } from './_shared.js';
import { authAccount, ensureProfileTable, getProfileRow, parseGallery, imageUrl, GALLERY_MAX, PHOTO_MAX_BYTES } from './_profile.js';

/* POST /api/profile-photo  (multipart/form-data)
     phone, code, action = upload | delete, kind = avatar | cover | gallery
     upload : image (fichier, déjà compressée par l'application) → avatar/cover remplacent l'ancienne photo, gallery ajoute (8 max)
     delete : kind = avatar | cover, ou kind = gallery + key
   Réponse : { ok, avatar, cover, gallery:[{key,url}] } */
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function save(db, phone, row, patch) {
  const next = {
    avatar: row && row.avatar || null, cover: row && row.cover || null,
    gallery: JSON.stringify(parseGallery(row))
  };
  Object.assign(next, patch);
  await db.prepare(`INSERT INTO user_profiles (phone, avatar, cover, gallery, updated_at) VALUES (?,?,?,?,?)
    ON CONFLICT(phone) DO UPDATE SET avatar=excluded.avatar, cover=excluded.cover, gallery=excluded.gallery, updated_at=excluded.updated_at`)
    .bind(phone, next.avatar, next.cover, next.gallery, Date.now()).run();
  return next;
}
function view(next) {
  let g = []; try { g = JSON.parse(next.gallery || '[]'); } catch (e) {}
  return { ok: true, avatar: imageUrl(next.avatar), cover: imageUrl(next.cover), gallery: g.map(k => ({ key: k, url: imageUrl(k) })), galleryMax: GALLERY_MAX };
}
async function dropObject(env, key) { if (key) { try { await env.FPB_IMAGES.delete(key); } catch (e) {} } }

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const form = await request.formData();
    const auth = await authAccount(db, form.get('phone'), form.get('code'));
    if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);
    await ensureProfileTable(db);
    const row = await getProfileRow(db, auth.phone);
    const action = String(form.get('action') || 'upload');
    const kind = String(form.get('kind') || '');
    if (!['avatar', 'cover', 'gallery'].includes(kind)) return json({ ok: false, reason: 'kind' }, 400);
    const gallery = parseGallery(row);

    if (action === 'delete') {
      if (kind === 'gallery') {
        const key = String(form.get('key') || '');
        if (!gallery.includes(key)) return json({ ok: false, reason: 'not-found' }, 404);   // on ne supprime que ses propres photos
        await dropObject(env, key);
        return json(view(await save(db, auth.phone, row, { gallery: JSON.stringify(gallery.filter(k => k !== key)) })));
      }
      await dropObject(env, row && row[kind]);
      return json(view(await save(db, auth.phone, row, { [kind]: null })));
    }

    const file = form.get('image');
    if (!file || typeof file === 'string') return json({ ok: false, reason: 'no-file' }, 400);
    const ext = TYPES[file.type];
    if (!ext) return json({ ok: false, reason: 'not-image' }, 400);
    if (file.size > PHOTO_MAX_BYTES) return json({ ok: false, reason: 'too-large' }, 413);
    if (kind === 'gallery' && gallery.length >= GALLERY_MAX) return json({ ok: false, reason: 'gallery-full' }, 409);

    const key = `${auth.phone}/profil/${kind}-${Date.now()}-${crypto.randomUUID()}.${ext}`;
    await env.FPB_IMAGES.put(key, file.stream(), { httpMetadata: { contentType: file.type } });

    if (kind === 'gallery') return json(view(await save(db, auth.phone, row, { gallery: JSON.stringify(gallery.concat([key])) })));
    const old = row && row[kind];
    const out = view(await save(db, auth.phone, row, { [kind]: key }));
    await dropObject(env, old);
    return json(out);
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}

import { json } from './_shared.js';
import { getContact } from './_notify.js';
import { authAccount, getProfileRow, profileView } from './_profile.js';

/* POST /api/profile-get  { phone, code }  →  { ok, profile } */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const auth = await authAccount(db, body.phone, body.code);
    if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);
    const row = await getProfileRow(db, auth.phone);
    let contact = null;
    try { contact = await getContact(db, auth.phone); } catch (e) {}
    return json({ ok: true, profile: profileView(auth, row, contact) });
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}

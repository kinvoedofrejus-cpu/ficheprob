import { json, upsertUser, isAmbassadorUser } from './_shared.js';
import { saveContact, getContact, normalizeWhatsApp, cleanEmailAddr } from './_notify.js';
import { authAccount, ensureProfileTable, getProfileRow, profileView, cleanText, parseNameChanges, nameChangesLeft, NAME_CHANGES_WINDOW_MS } from './_profile.js';

/* POST /api/profile-update  { phone, code, nom?, prenom?, ecole?, fonction?, ville?, bio?, email?, whatsapp? }
   Seuls les champs envoyés sont modifiés. Le numéro de téléphone ne se change pas ici (il identifie le compte et les paiements).
   Nom/prénom : 3 changements par période de 30 jours ; figés pour un compte Ambassadeur ; le compte propriétaire garde sa gestion locale. */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const auth = await authAccount(db, body.phone, body.code);
    if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);
    await ensureProfileTable(db);
    const now = Date.now();
    const row = await getProfileRow(db, auth.phone);

    /* --- Nom / prénom (table users) --- */
    if (!auth.isOwner && (body.nom !== undefined || body.prenom !== undefined)) {
      const rec = auth.record;
      const nom = body.nom !== undefined ? cleanText(body.nom, 60) : rec.nom;
      const prenom = body.prenom !== undefined ? cleanText(body.prenom, 60) : (rec.prenom || '');
      if (!nom) return json({ ok: false, error: 'Le nom est obligatoire.' }, 400);
      if (nom !== rec.nom || prenom !== (rec.prenom || '')) {
        if (isAmbassadorUser(rec)) return json({ ok: false, error: 'Le nom d\'un compte Ambassadeur est figé. Contacte l\'équipe FicheProBot pour le modifier.' }, 403);
        if (nameChangesLeft(row, now) <= 0) return json({ ok: false, error: 'Tu as déjà modifié ton nom 3 fois ces 30 derniers jours. Réessaie plus tard ou contacte l\'équipe.' }, 429);
        const log = parseNameChanges(row).filter(t => now - t < NAME_CHANGES_WINDOW_MS).concat([now]);
        rec.nom = nom; rec.prenom = prenom; rec.updatedAt = now;
        await upsertUser(db, rec);
        await db.prepare(`INSERT INTO user_profiles (phone, name_changes, updated_at) VALUES (?,?,?)
          ON CONFLICT(phone) DO UPDATE SET name_changes=excluded.name_changes, updated_at=excluded.updated_at`)
          .bind(auth.phone, JSON.stringify(log), now).run();
      }
    }

    /* --- Contact (e-mail / WhatsApp), mêmes règles que /api/save-contact --- */
    if (body.email !== undefined || body.whatsapp !== undefined) {
      const data = { source: 'profil' };
      if (body.email !== undefined) {
        const e = String(body.email || '').trim();
        if (e && !cleanEmailAddr(e)) return json({ ok: false, error: 'Adresse e-mail invalide.' }, 400);
        data.email = e;
      }
      if (body.whatsapp !== undefined) {
        const w = String(body.whatsapp || '').trim();
        if (w && !normalizeWhatsApp(w)) return json({ ok: false, error: 'Numéro WhatsApp invalide (ex. 0197001234 ou +33612345678).' }, 400);
        data.whatsapp = w;
      }
      await saveContact(db, auth.phone, data);
    }

    /* --- Informations professionnelles --- */
    const fields = { ecole: 120, fonction: 80, ville: 80 };
    const sets = []; const vals = [];
    for (const k of Object.keys(fields)) {
      if (body[k] !== undefined) { sets.push(k); vals.push(cleanText(body[k], fields[k])); }
    }
    if (body.bio !== undefined) { sets.push('bio'); vals.push(cleanText(body.bio, 500, true)); }
    if (sets.length) {
      const cols = sets.join(', ');
      const ph = sets.map(() => '?').join(',');
      const upd = sets.map(c => `${c}=excluded.${c}`).join(', ');
      await db.prepare(`INSERT INTO user_profiles (phone, ${cols}, updated_at) VALUES (?, ${ph}, ?)
        ON CONFLICT(phone) DO UPDATE SET ${upd}, updated_at=excluded.updated_at`)
        .bind(auth.phone, ...vals, now).run();
    }

    const fresh = await authAccount(db, body.phone, body.code);   // relit le compte (nom à jour)
    const view = profileView(fresh.ok ? fresh : auth, await getProfileRow(db, auth.phone), await getContact(db, auth.phone));
    return json({ ok: true, profile: view });
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}

import { requireAdmin, json, normalizePhone, ensureUserAccessColumn, parseAccess, TIER_FEATURES, TIER_LABELS, tierOfUser, getUser } from './_shared.js';

/* Cloudflare Function — /api/admin-user-access   (accès spécifiques par utilisateur, décembre 2026)
   Body : { token, action, ... }
     list  : tous les comptes qui ont un accès spécifique ;
     set   : { phones:[…], features:{ clé: nombre | null }, until?: ms | null, note? } — attribue (nombre : -1 illimité, 0 désactivé, N)
             ou retire (null) un accès pour chacun des numéros ; les autres fonctionnalités déjà réglées sont conservées ;
     clear : { phones:[…] } — retire tous les accès spécifiques de ces comptes. */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    await ensureUserAccessColumn(db);
    const action = String(body.action || '');

    if (action === 'list') {
      const rows = await db.prepare("SELECT phone, nom, prenom, plan_index, plan_label, expiry_ts, access FROM users WHERE access IS NOT NULL AND access <> ''").all();
      const items = [];
      for (const r of ((rows && rows.results) || [])) {
        const access = parseAccess(r.access);
        if (!access) continue;
        const u = await getUser(db, r.phone);
        const tier = u ? tierOfUser(u) : 'premium';
        items.push({ phone: r.phone, nom: r.nom || '', prenom: r.prenom || '', tier, tierLabel: TIER_LABELS[tier], access });
      }
      return json({ ok: true, items });
    }

    const seen = new Set();
    const phones = (Array.isArray(body.phones) ? body.phones : []).map(normalizePhone).filter(p => p.length >= 8 && !seen.has(p) && seen.add(p)).slice(0, 500);
    if (!phones.length) return json({ error: 'Aucun numéro de téléphone valide.' }, 400);

    if (action === 'clear') {
      let n = 0;
      for (const p of phones) { const r = await db.prepare('UPDATE users SET access = NULL WHERE phone = ?').bind(p).run(); n += (r && r.meta && r.meta.changes) || 0; }
      return json({ ok: true, cleared: n });
    }

    if (action === 'set') {
      const features = body.features && typeof body.features === 'object' ? body.features : {};
      const keys = Object.keys(features);
      for (const k of keys) {
        if (!TIER_FEATURES.some(f => f.key === k)) return json({ error: 'Fonctionnalité inconnue : ' + k }, 400);
        const v = features[k];
        if (v !== null && !(Number.isInteger(Number(v)) && Number(v) >= -1 && Number(v) <= 100000)) return json({ error: 'Nombre invalide pour ' + k }, 400);
      }
      const hasUntil = Object.prototype.hasOwnProperty.call(body, 'until');
      const until = hasUntil && body.until !== null ? Number(body.until) : null;
      if (hasUntil && body.until !== null && !(until > Date.now())) return json({ error: 'La date de fin doit être dans le futur.' }, 400);
      const note = Object.prototype.hasOwnProperty.call(body, 'note') ? String(body.note || '').slice(0, 200) : null;

      const updated = [], notFound = [];
      for (const p of phones) {
        const row = await db.prepare('SELECT phone, access FROM users WHERE phone = ?').bind(p).first();
        if (!row) { notFound.push(p); continue; }
        const cur = parseAccess(row.access) || { f: {}, until: null, note: '' };
        keys.forEach(k => { if (features[k] === null) delete cur.f[k]; else cur.f[k] = Number(features[k]); });
        if (hasUntil) cur.until = until;
        if (note !== null) cur.note = note;
        const value = Object.keys(cur.f).length ? JSON.stringify(cur) : null;
        await db.prepare('UPDATE users SET access = ? WHERE phone = ?').bind(value, p).run();
        updated.push(p);
      }
      return json({ ok: true, updated: updated.length, notFound });
    }

    return json({ error: 'Action inconnue.' }, 400);
  } catch (err) {
    return json({ error: "Erreur lors de l'attribution des accès : " + err.message }, 500);
  }
}

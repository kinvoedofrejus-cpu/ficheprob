import { PLANS, normalizePhone, json, getUser, upsertUser, upsertTx, generateUniqueCode, listPromos, findActivePromo, GRATUIT_PLAN_INDEX, getEffectivePlans, getTiersEnabled } from './_shared.js';
import { requireVerifiedForNewAccount, saveAccountEmail, consumeToken, ensureVerifTables, cleanEmail } from './_verify.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const { nom, prenom, phone, planIndex, verifyToken, email, currentCode } = await request.json();

    if (!(await getTiersEnabled(db))) return json({ error: "Les abonnements ne sont pas disponibles pour le moment." }, 403);
    const list = await listPromos(db);
    const active = findActivePromo(list);
    if (!active || active.planIndex !== planIndex) {
      return json({ error: "Cette formule n'est plus en promotion gratuite." }, 400);
    }

    const plan = (await getEffectivePlans(db))[planIndex];
    if (!plan) return json({ error: 'Plan invalide' }, 400);

    const phoneDigits = normalizePhone(phone);
    if (phoneDigits.length < 8) return json({ error: 'Numéro de téléphone invalide' }, 400);
    if (!nom || !nom.trim()) return json({ error: 'Nom manquant' }, 400);

    const existing = await getUser(db, phoneDigits);
    /* Compte existant : seul son propriétaire (qui connaît le code actuel) peut prendre l'offre. Sinon, n'importe qui
       connaissant le numéro recevrait le code du compte. */
    if (existing && String(currentCode || '').trim().toUpperCase() !== String(existing.code || '').toUpperCase()) {
      return json({ error: "Un compte existe déjà avec ce numéro. Connecte-toi d'abord avec ton code (ou utilise « Code oublié »), puis reprends l'offre.", reason: 'login_required' }, 403);
    }

    const gate = await requireVerifiedForNewAccount(db, env, phoneDigits, verifyToken, existing);
    if (!gate.ok) return json({ error: 'Vérifie ton email avant de créer ton compte.', reason: 'verification_required' }, 403);

    const code = (existing && existing.code) ? existing.code : await generateUniqueCode(db, 8);   // compte existant : il garde son code
    if (!code) return json({ error: 'Impossible de générer un code unique, réessaie.' }, 500);

    const now = Date.now();
    const expiryTs = now + plan.days * 86400000;

    const record = {
      phone: phoneDigits,
      nom: nom.trim(),
      prenom: (prenom || '').trim(),
      code,
      planIndex,
      planLabel: plan.label,
      classe: existing ? existing.classe : null,
      expiryTs,
      quotaTotal: plan.quota,
      quotaUsed: (existing && existing.planIndex !== GRATUIT_PLAN_INDEX) ? (existing.quotaUsed || 0) : 0,
      active: true,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      history: [
        ...((existing && existing.history) || []),
        { code, planLabel: plan.label, expiryTs, generatedAt: now, source: 'promo' }
      ]
    };

    await upsertUser(db, record);
    /* Nouveau compte sans vérification par code : on garde l'email saisi pour « Code oublié ». Jamais pour un compte existant. */
    if (!existing && !gate.token && cleanEmail(email)) {
      try { await ensureVerifTables(db); await saveAccountEmail(db, phoneDigits, cleanEmail(email)); } catch (e) { console.error(e); }
    }
    if (gate.token) { if (gate.email) await saveAccountEmail(db, phoneDigits, gate.email); await consumeToken(db, env, verifyToken); }

    await upsertTx(db, `promo_${now}`, {
      source: 'promo',
      status: 'paid',
      planIndex,
      phone: phoneDigits,
      nom: record.nom,
      prenom: record.prenom,
      amount: 0,
      code,
      paidAt: now,
      createdAt: now
    });

    return json({ ok: true, code, expiryTs, quotaTotal: plan.quota, planLabel: plan.label });
  } catch (err) {
    return json({ error: "Erreur lors de l'obtention de l'offre : " + err.message }, 500);
  }
}

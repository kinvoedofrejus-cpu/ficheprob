import { getProfileRow, imageUrl } from './_profile.js';
import { normalizePhone, json, getUser, isAmbassadorUser, getTierLimits, getTierLimitsByDays, tierLimitsMapFor, tierDaysOfUser, tierOfUser, TIER_LABELS } from './_shared.js';

/* ---------- Compte administrateur codé en dur (abonnement illimité, sans date sur les fiches) ---------- */
export const OWNER_PHONE_HARDCODED = '0166661846';
export const OWNER_CODE_HARDCODED = 'KINVOS';

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const { phone, code } = await request.json();
    const phoneDigits = normalizePhone(phone);
    const cleanCode = (code || '').trim().toUpperCase();
    if (phoneDigits.length < 8 || !cleanCode) {
      return json({ ok: false, reason: 'invalid' }, 400);
    }

    if (phoneDigits === normalizePhone(OWNER_PHONE_HARDCODED) && cleanCode === OWNER_CODE_HARDCODED) {
      return json({
        ok: true,
        profile: {
          phone: OWNER_PHONE_HARDCODED,
          nom: 'KINVOEDO FREJUS S.E',
          prenom: '',
          code: OWNER_CODE_HARDCODED,
          planLabel: 'Illimité',
          expiryTs: Date.now() + 100 * 365 * 24 * 60 * 60 * 1000,
          quotaTotal: 999999999,
          quotaUsed: 0,
          classe: null,
          promo: null,
          unlimited: true,
          tier: 'premium',
          tierLabel: 'Illimité',
          tierLimits: null   // null = aucune limite (propriétaire)
        }
      });
    }

    const record = await getUser(db, phoneDigits);
    if (!record || (record.code || '').toUpperCase() !== cleanCode) {
      return json({ ok: false, reason: 'invalid' }, 401);
    }
    if (!record.active) return json({ ok: false, reason: 'inactive' }, 403);
    if (record.expiryTs <= Date.now()) return json({ ok: false, reason: 'expired' }, 403);

    let avatar = '';
    try { const pr = await getProfileRow(db, phoneDigits); avatar = pr ? imageUrl(pr.avatar) : ''; } catch (e) { /* profil absent : pas de photo */ }
    const promo = (record.promo && record.promo.endsAt > Date.now()) ? record.promo : null;
    const ambassador = isAmbassadorUser(record);
    const tier = tierOfUser(record);
    const allLimits = await getTierLimits(db);
    const byDays = await getTierLimitsByDays(db);

    return json({
      ok: true,
      profile: {
        phone: record.phone,
        nom: record.nom,
        prenom: record.prenom,
        code: record.code,
        planLabel: record.planLabel,
        expiryTs: record.expiryTs,
        quotaTotal: record.quotaTotal,
        quotaUsed: record.quotaUsed,
        classe: record.classe || null,
        avatar,
        promo,
        // Compte ambassadeur : avantages « illimité » du propriétaire (fiches et téléchargements gratuits
        // illimités) mais nom figé, fiche verrouillée après PDF, et validité 1 an renouvelable.
        // Niveau de compte (gratuit | base | standard | premium) et nombre d'accès réglés par l'admin pour ce niveau.
        tier,
        tierLabel: TIER_LABELS[tier],
        tierDays: ambassador ? null : tierDaysOfUser(record),
        tierLimits: tierLimitsMapFor(allLimits, record, byDays),
        ...(ambassador ? { unlimited: true, ambassador: true } : {})
      }
    });
  } catch (err) {
    return json({ error: 'Erreur lors de la connexion : ' + err.message }, 500);
  }
}

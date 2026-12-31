import { normalizePhone, json, getUser, upsertUser, isAmbassadorUser } from './_shared.js';

const VALID_CLASSES = ['maternelle', 'ci-cp', 'ce1-cm2'];

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const { phone, code, classe } = await request.json();
    const phoneDigits = normalizePhone(phone);
    const cleanCode = (code || '').trim().toUpperCase();
    const cleanClasse = (classe || '').trim().toLowerCase();

    if (phoneDigits.length < 8 || !cleanCode || !VALID_CLASSES.includes(cleanClasse)) {
      return json({ ok: false, reason: 'invalid' }, 400);
    }

    const record = await getUser(db, phoneDigits);
    if (!record || (record.code || '').toUpperCase() !== cleanCode) {
      return json({ ok: false, reason: 'invalid' }, 401);
    }

    // Compte ambassadeur : accès à toutes les classes, on ne fixe jamais de classe.
    if (isAmbassadorUser(record)) return json({ ok: true, classe: null });

    // La classe n'est plus liée au compte : chaque enseignant prépare les fiches de toutes les classes.
    return json({ ok: true, classe: null });
  } catch (err) {
    return json({ error: 'Erreur : ' + err.message }, 500);
  }
}

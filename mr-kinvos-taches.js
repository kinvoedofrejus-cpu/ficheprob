/*
  TÂCHES DE MR KINVOS — l'assistant d'aide de FicheProBot (bouton « Aide ») peut maintenant faire des tâches à la place de
  l'enseignant : tout ce qui est un ACCÈS ou une FONCTIONNALITÉ de l'application.

  Pour chaque demande, Mr KINVOS :
   1. repère la fonctionnalité demandée (liste de la classe, planification, statistiques, point d'exécution, expression écrite,
      démarches, résumés, ressources, épreuves, fiche d'intégration, Mode Assisté, création de fiche) ;
   2. VÉRIFIE L'ACCÈS du compte sur le serveur : si l'accès est épuisé ou absent du niveau du compte, il le NOTIFIE (et propose
      « Mes accès » / les niveaux) sans rien faire ;
   3. si l'accès est disponible :
        - tâche automatisée (pour l'instant : « Liste de la classe » et « Cahier d'expression écrite ») → il demande les informations dans le chat, applique le
          même code que l'outil habituel, DÉCOMPTE l'accès, envoie le PDF dans la conversation (bouton de téléchargement) et
          l'ajoute à l'« Historique des téléchargements » ;
        - autre fonctionnalité → il confirme l'accès restant et ouvre l'écran concerné sur demande (l'accès se décompte à
          l'ouverture de l'écran, comme d'habitude).
  Il sait aussi répondre à « Mes accès » (restants, épuisés, non inclus).
  LISTE DE LA CLASSE ENVOYÉE UNE FOIS : l'enseignant peut simplement coller (ou importer) la liste de sa classe ; Mr KINVOS demande alors
  s'il veut la liste alphabétique ou le cahier d'expression écrite, et réutilise la même liste pour l'autre tâche.
  Les questions libres restent possibles à tout moment (elles vont au serveur d'aide, puis Mr KINVOS reprend la tâche en cours).

  RÉDACTION DE FICHES (Mode Assisté) : « Création de fiches » est maintenant une tâche automatisée. Mr KINVOS demande la classe
  (Maternelle, CI, CP, CE1 à CM2 ; classe du profil reprise d'office), la matière et le titre de la séance, vérifie les accès « Fiches » ET « Mode Assisté », rédige la fiche avec le même code
  que l'écran de création (générateur de la matière + IA), l'enregistre dans l'historique des fiches (elle reste modifiable) et
  envoie le PDF dans la conversation.

  FICHE D'INTÉGRATION (10/12/2026) : Mr KINVOS demande aussi « Dactylographie ou Manuscrite ? » (f.sortie) ; classe du profil reprise d'office.

  FORME DE LA FICHE (décembre 2026) : après le titre, Mr KINVOS demande « Dactylographie ou Manuscrite ? » (Maternelle et CE1 à CM2 ; question sautée pour
  CI et CP, dont le format manuscrit n'existe pas). Le choix règle f.sortie, comme l'écran « Quelle forme de fiche ? » du Mode Assisté.
  Si l'enseignant l'a déjà dit dans sa demande (« fiche manuscrite de… »), la question n'est pas reposée.

  MÊME RENDU QUE L'APPLICATION : le PDF passe par buildFichesMergedPdf (même mise en page que l'export de l'écran fiche). Comme dans l'application :
  le nom de l'enseignant (« Par : » + filigrane) est demandé s'il manque ; la date d'élaboration est inscrite ; les résumés de cours sont chargés
  avant la rédaction et le champ « Résumé » est rempli d'après le titre (si aucun ne correspond, Mr KINVOS propose de choisir le résumé de la leçon).

  NOM DU COMPTE (09/12/2026) : le nom écrit sur les PDF (« Par : », signature, filigrane) est TOUJOURS celui du compte (accountName()) : Mr KINVOS ne le
  demande plus (ni pour les fiches, ni pour la liste de classe). askTeacherName est remplacé le temps d'une tâche ; un compte sans nom est renvoyé vers son profil.

  AUTRES TÂCHES AUTOMATISÉES (09/12/2026) : planification mensuelle (remplie semaine par semaine d'après le projet de planification ; depuis le 10/12/2026 l'enseignant choisit aussi, matière par matière, le Dossier / la SA de départ comme dans l'écran de planification), point d'exécution
  (« Français 6, Maths 4… »), statistiques (évaluation / fin du mois), démarches, résumés et ressources. Chacune est une entrée AUTO avec generic:true
  (steps, recap, run) : le PDF de l'outil habituel est CAPTÉ (window.__fpbCapture) au lieu d'être téléchargé ; les saisies de l'enseignant dans les écrans
  habituels (planification, cases du point d'exécution, chiffres des statistiques) sont sauvegardées puis remises telles quelles. Démarches, résumés et
  ressources gardent les règles de l'application (gratuits, achats, 1er téléchargement offert).

  ÉPREUVES ET FICHE D'INTÉGRATION (10/12/2026) : ces deux dernières fonctionnalités sont maintenant automatisées elles aussi — plus aucune n'ouvre
  seulement l'écran. Mr KINVOS demande la classe, la matière et OÙ EN EST l'enseignant dans le programme (liste numérotée des SA : « 5 » = les 5
  premières, « 1, 3, 4 », « tout », ou une leçon écrite à la main ; EPS : début / en cours / fin de programme), puis :
   - ÉPREUVE (AUTO.epreuve) : demande aussi le mois, le type de texte (expression écrite) et l'en-tête (école, circonscription, mémorisés), appelle
     EPH.auto (epreuves.js : même rédaction que le bouton « Générer l'épreuve », sans ouvrir l'écran), puis capte les DEUX PDF (épreuve et corrigé,
     EPH.pdf). Le SERVEUR décompte l'épreuve (limite « épreuves par jour » du niveau) : Mr KINVOS ne la décompte donc pas lui-même ; si seul le PDF
     échoue, « Réessayer » ne redécompte pas.
   - FICHE D'INTÉGRATION (AUTO.integration, CE1 à CM2) : vérifie l'accès « Fiches » (+ plafond d'intégration) comme la création habituelle, appelle
     INTEG.auto (integration.js : fiche créée, rubriques pré-remplies, épreuve d'intégration insérée), inscrit le nom du compte et la date, enregistre
     la fiche dans l'historique (modifiable) et envoie le PDF (buildFichesMergedPdf).
  Une demande qui contient « épreuve » est reconnue comme épreuve même si elle cite aussi « expression écrite », « résumés », etc.

  CLASSE (10/12/2026) : plus de restriction par tranche. La classe du PROFIL (« classe tenue cette année ») est reprise d'office pour les fiches et les fiches
  d'intégration ; l'enseignant peut la changer (« Changer de classe ») ou citer une autre classe dans sa demande.

  MATERNELLE (09/12/2026) : « Création de fiches » accepte aussi la classe Maternelle. Mr KINVOS demande le DOMAINE (1 à 5 : « domaine 3 » ou le nom
  d'une composante suffit), la COMPOSANTE (Domaine 2 : Éducation du mouvement, automatique), le titre, la SECTION (Petits / Moyens / Grands), puis, au choix,
  le thème et la durée. Même rédaction que l'écran de création (applyMaternelleFixed + IA « maternelle » d'un seul bloc), mêmes accès (« Fiches » + « Mode
  Assisté »), pas de résumé de cours en Maternelle ; forme Dactylographie ou Manuscrite (10/12/2026). Compétence proposée selon la composante, Activité N°3 retirée
  pour Pré-lecture, Activités libres et le Domaine 1, comme à l'écran.

  PLUSIEURS FICHES (10/12/2026) : à l'étape « titre », l'enseignant peut envoyer jusqu'à MAX_FICHES (5) titres de la même classe et matière (un par
  ligne ou séparés par « ; »). Mr KINVOS les rédige l'une après l'autre (1 accès « Fiches » + 1 « Mode Assisté » par fiche, vérifiés à chaque fiche), puis
  envoie UN PDF fusionné. Moins d'accès que de titres → seules les premières sont faites ; accès épuisés ou échec en cours de route → les fiches déjà
  rédigées sont conservées (T.done) et « Réessayer » reprend à la suivante sans redécompter. Chant/poésie/conte (texte fourni) : une fiche à la fois.

  PAIEMENTS (10/12/2026) : Mr KINVOS prend en charge les paiements (« Je veux payer », « renouveler mon abonnement », « acheter les résumés du CM1 »…) :
  création de compte (Premium gratuit ou payant), réabonnement / passage à Premium, fiches prêtes (classe ou matière, PDF ou Word, nom sur les fiches),
  résumés (matière, classe, toutes les classes), ressources (un document ou tous les niveaux), toutes les démarches, cahier d'expression écrite.
  Il pose les questions, montre le prix, puis appelle la fonction de paiement de l'écran habituel (payAutomatically, registerFree, claimFreePlan,
  startReadyFichePurchase, startResumeBundlePurchase, buyResource, buyDemarches, buyCahierEE) : même serveur, même FedaPay, même suivi.
  Visiteur sans compte : le numéro Mobile Money est demandé dans le chat (window.__fpbPayerPhone, lu par askPayerPhone). Regroupement et version
  papier : Mr KINVOS explique et ouvre l'écran. Chaque proposition [[go:subscribe]] ajoute le bouton « Créer mon compte ici / Renouveler ici ».

  CONNEXION (10/12/2026) : « Me connecter », « connecte-moi » ou le bouton « 🔑 Me connecter ici » (qui remplace l'envoi vers l'écran de connexion quand
  aucun compte n'est connecté) : Mr KINVOS demande le numéro puis le code d'accès et appelle loginWithCode (même serveur user-login que l'écran). Le code est
  caché à l'écran (points), n'est jamais écrit dans la conversation (« 🔒 Code d'accès envoyé ») ni envoyé au serveur d'aide, et n'est pas gardé après l'essai.

  Pour ajouter une tâche automatisée : une entrée dans AUTO (étapes + génération) et auto:true dans FEATS.

  Dépend de index.html : getSession, tierCall, tierLimitOf, tierStatus, tierRefreshStatus, tierWindowOpen, tierWindowSet,
  TIER_FEATURES_META, tiersEnabled, remainingQuota, sessionTierName, downloadPdfBlob, fpbLogDownload, fpbHelpPush, fpbHelpBusy,
  fpbHelpRender ;  pour les fiches : blankFiche, ASSISTED_GENERATORS, SUBJECTS, applyAiGeneratedFields, aiFieldStatus, fixTitrePlaceholder,
  fiches, saveFiches, recordFicheCreated, fpbTierFicheGate, fpbLastGateInfo, buildFichesMergedPdf, matiereShortLabel, canCreateFiche,
  sessionHasAssisted, isPremium, ensureResumesLoaded ;  de liste-classe.js (window.LC) ;  de epreuves.js (EPH.auto, EPH.pdf, EPH.entete, EPH.types,
  EPH.textes, EPH.mois, EPH.integGroups) ;  et de integration.js (INTEG.auto, INTEG.mats, INTEG.levels).
*/
(function(){
'use strict';

function clean(x){ return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }

/* ------------------------------------------------------------------ */
/* Fonctionnalités reconnues                                            */
/* ------------------------------------------------------------------ */
var FEATS = [
  { key:'registreAppel',  label:'Registre d’appel',              go:'registre',   auto:true, re:/registre|faire\s+l.?appel|l.appel\b/i },
  { key:'cartesScolaires',label:'Cartes scolaires',              go:'cartes',     auto:true, re:/cartes?\s+scolaires?/i },
  { key:'calendrier',     label:'Calendrier scolaire',           go:'calendrier', auto:true, re:/calendrier|cong[ée]s\s+scolaires|jours?\s+f[ée]ri[ée]s?/i },
  { key:'connexion',      label:'Connexion',                     go:'login',      auto:true, login:true, not:/arrive\s+pas|oubli|perdu|impossible|probl[èe]me|pourquoi|comment|d[ée]connect|cr[ée]e/i, re:/(?:me|se|te|nous)\s+connecter|connecte[- ]?moi|\bconnexion\b|\bme\s+loguer|\blogin\b/i },
  { key:'paiement',       label:'Paiements',                     go:'purchases',  auto:true, pay:true, not:/\bfiches?\s+(?:p[ée]dagogiques?|de\s+(?!pr[êe]))|[ée]preuve|int[ée]gration|planification|statistique|liste\s+de/i, re:/(\bpa[yi]e[rsz]?\b|\bpaiements?\b|\bach[eè]te[rsz]?\b|\bachats?\b|r[ée]abonn|renouvel|\babonnement|m.abonner|passer\s+(?:à|a|au)\s+(?:premium|un\s+niveau)|cr[ée]e[rz]?\s+(?:un\s+|mon\s+)?compte)/i },
  { key:'pretes',        label:'Fiches prêtes',                 go:'ready',      auto:true, owner:true, not:/pay|ach[eè]t|regroup|prix|combien|tarif|abonn/i, re:/fiches?\s+pr[êe]tes?/i },
  { key:'listeAlpha',     label:'Liste de la classe',            go:'liste',      auto:true, re:/liste\s+(alphab[ée]tique|de\s+(la\s+)?classe|des\s+[ée]l[èe]ves)|liste\s+de\s+classe/i },
  { key:'integration',    label:'Fiche d’intégration',           go:'integration',auto:true, re:/int[ée]gration/i },
  { key:'fiches',         label:'Création de fiches',            go:'new',        auto:true, re:/((nouvelle|une)\s+fiche\b|fiche\s+(p[ée]dagogique|de\s+pr[ée]paration|de\s+(maternelle|grammaire|conjugaison|orthographe|lecture|maths?|math[ée]matiques?|vocabulaire|communication|po[ée]sie|chant|conte|dessin|eps|est|histoire|g[ée]ographie|morale|civisme))|fiche\b[^.!?]{0,40}\bmaternelle|fiche\s+(du\s+)?domaine\s*[1-5]|fiche\b[^.!?]{0,30}\bmanuel(?:le)?\b|mode\s+manuel)/i, not:/int[ée]gration|pr[êe]te|liste|d.?[ée]preuve/i },
  { key:'assiste',        label:'Mode Assisté',                  go:'new',        re:/mode\s+assist[ée]/i },
  { key:'planification',  label:'Planification mensuelle',       go:'planif',     auto:true, re:/planification/i },
  { key:'pointExecution', label:'Point d’exécution du programme', go:'execution',  auto:true, re:/point\s+d.?ex[ée]cution|ex[ée]cution\s+du\s+programme/i },
  { key:'statistiques',   label:'Statistiques de classe',        go:'stats',      auto:true, re:/statistiques?/i, not:/[ée]preuve/i },
  { key:'expression',     label:'Cahier d’expression écrite',    go:'expression', auto:true, re:/expression\s+[ée]crite|cahier\s+d.?expression/i, not:/[ée]preuve/i },
  { key:'demarchesDl',    label:'Téléchargement des démarches',  go:'demarches',  auto:true, re:/d[ée]marches?/i, not:/[ée]preuve/i },
  { key:'resumesDl',      label:'Téléchargement des résumés',    go:'resumes',    auto:true, re:/r[ée]sum[ée]s?/i, not:/[ée]preuve/i },
  { key:'ressourcesDl',   label:'Téléchargement des ressources', go:'resources',  auto:true, re:/ressources?|exercices?\s+structuraux|calcul\s+mental|concr[ée]tisation|emploi\s+du\s+temps|fournitures?\s+scolaires?|sch[ée]ma\s*\/?\s*support/i, not:/[ée]preuve/i },
  { key:'epreuve',        label:'Épreuves',                      go:'epreuves',   auto:true, re:/[ée]preuves?/i },
];
/* Fiche en MODE MANUEL (11/12/2026) : fiche vierge dont l'en-tête est rempli ; l'enseignant écrit lui-même le contenu dans l'éditeur. */
function isManuelReq(q){ q = String(q || ''); return /\bmanuel(?:le)?s?\b/i.test(q) && !/assist/i.test(q); }
var LABELS = {}; FEATS.forEach(function(f){ LABELS[f.key] = f.label; });

var ACTION_RE = /(connect|connex|loguer|login|pa[yi]e|ach[eè]t|abonn|renouvel|cr[ée]e[rz]?\s+(?:un\s+|mon\s+)?compte|fais|fait|faire|pr[ée]par|g[ée]n[èe]r|cr[ée]e|cr[ée]er|donne|envoie|t[ée]l[ée]charg|je\s+veux|je\s+voudrais|j.aimerais|aide[- ]moi|besoin|il\s+me\s+faut|peux[- ]tu|pouvez|ouvre|imprim|monte|r[ée]dige)/i;
var QUESTION_RE = /^(comment|o[uù]\s|pourquoi|quand|qu.est|c.est\s+quoi|combien\s+(co[ûu]te|de\s+prix)|quel|quelle|est-ce)/i;
var ACCESS_RE = /(mes\s+acc[èe]s|acc[èe]s\s+(restants?|[ée]puis[ée]s?|disponibles?)|combien.*(reste|restant)|ce\s+qu.il\s+me\s+reste)/i;
var CANCEL_RE = /^(annule|annuler|stop|laisse\s+tomber|quitter|arr[êe]te)/i;

function detectFeature(q){
  if(q.length > 220 || QUESTION_RE.test(q) || !ACTION_RE.test(q)) return null;
  for(var i = 0; i < FEATS.length; i++) if(FEATS[i].re.test(q) && !(FEATS[i].not && FEATS[i].not.test(q)) && (!FEATS[i].owner || isOwnerNow())) return FEATS[i];
  return null;
}

/* ------------------------------------------------------------------ */
/* Vérification de l'accès                                              */
/* ------------------------------------------------------------------ */
function statusOf(feat){
  var s = getSession();
  var st = (typeof tierStatus !== 'undefined' && tierStatus && tierStatus.phone === s.phone && tierStatus.features) ? tierStatus.features[feat] : null;
  var lim = tierLimitOf(feat), used = st ? (st.used || 0) : 0;
  if(feat === 'fiches' && !s.ambassador && !s.unlimited && s.quotaTotal < 1000000){ lim = s.quotaTotal; used = s.quotaUsed || 0; }   // anciens abonnements : quota de fiches
  return { lim: lim, used: used, left: lim < 0 ? Infinity : Math.max(0, lim - used) };
}
/* Renvoie { state:'ok'|'none'|'out'|'nologin', left, lim, perDay } */
async function accessOf(feat){
  var s = getSession();
  if(!s) return { state:'nologin' };
  if(s.unlimited && !s.ambassador) return { state:'ok', left:Infinity, lim:-1 };
  try{ await tierRefreshStatus(); }catch(e){}
  if(feat === 'integration' && tierLimitOf('integration') === 0) feat = 'fiches';   // les fiches d'intégration comptent dans les fiches
  var x = statusOf(feat), meta = (typeof tierFeatureMeta === 'function') ? tierFeatureMeta(feat) : { unit:'validite' };
  var perDay = meta.unit === 'jour';
  if(x.lim < 0) return { state:'ok', left:Infinity, lim:-1, perDay:perDay };
  if(x.lim === 0) return { state:'none', lim:0, perDay:perDay, feat:feat };
  if(tierWindowOpen(feat)) return { state:'ok', left:x.left, lim:x.lim, perDay:perDay, already:true };   // déjà décompté dans les 30 dernières minutes
  if(x.left <= 0) return { state:'out', lim:x.lim, perDay:perDay, feat:feat };
  return { state:'ok', left:x.left, lim:x.lim, perDay:perDay };
}
function leftText(a){
  if(a.left === Infinity) return 'Tes accès sont illimités.';
  return 'Il te reste **' + a.left + ' accès' + (a.perDay ? ' aujourd’hui' : '') + '**.';
}
function notifyText(f, a){
  var go = '\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '');
  if(a.state === 'none'){
    var tn = ''; try{ tn = sessionTierName(); }catch(e){}
    return 'Je ne peux pas faire cette tâche : **' + f.label + '** n’est **pas incluse** dans ton compte' + (tn ? ' (' + tn + ')' : '') + '.' + (tiersEnabled ? ' Tu peux passer à un niveau qui l’inclut.' : '') + go;
  }
  return 'Je ne peux pas faire cette tâche : tes accès à **' + f.label + '** sont **épuisés** (' + a.lim + ').' + (a.perDay ? ' Ils reviennent demain.' : ' Ils sont valables pour la durée de ton abonnement.') + (tiersEnabled ? ' Tu peux aussi renouveler ou passer à un niveau supérieur pour en avoir davantage.' : '') + go;
}
/* Consomme l'accès sur le serveur (comme l'outil habituel : fenêtre de 30 min, jamais deux fois pour le même travail). */
async function consumeAccess(feat){
  var s = getSession();
  if(!s || (s.unlimited && !s.ambassador)) return { ok:true };
  if(tierLimitOf(feat) === -1) return { ok:true };
  if(tierWindowOpen(feat)) return { ok:true, already:true };
  var r = await tierCall('consume', feat);
  if(r && r.allowed){ tierWindowSet(feat); return { ok:true }; }
  if(r && r.allowed === false) return { ok:false, info:r };
  tierWindowSet(feat);   // pas de réseau : comme l'outil habituel, on laisse passer (le serveur re-vérifie ensuite)
  return { ok:true };
}

/* ------------------------------------------------------------------ */
/* Utilitaires de conversation                                          */
/* ------------------------------------------------------------------ */
var T = null;                      // tâche automatisée en cours { feat, i, phase }
var PDFS = {};                     // id -> { blob, filename } (en mémoire seulement)
/* Prénom de l'enseignant connecté, précédé d'une espace (« Voilà Gautier, … »), ou vide. */
function hi(){ try{ var n = (typeof fpbHelpFirstName === 'function') ? fpbHelpFirstName() : ''; return n ? ' ' + n : ''; }catch(e){ return ''; } }
/* Quand Mr KINVOS propose de créer un compte ou de renouveler ([[go:subscribe]]), il propose aussi de le faire lui-même. */
function say(text, extra){
  var chips = [];
  if(/\[\[go:login\]\]/.test(text || '') && !logged() && !T && !(extra && extra.chips)) chips.push({ l:'🔑 Me connecter ici', a:'login' });
  if(/\[\[go:subscribe\]\]/.test(text || '') && !(extra && extra.chips) && !(T && T.feat === 'paiement')) chips.push({ l: logged() ? '💳 Renouveler / passer à Premium ici' : '👤 Créer mon compte ici', a:'pay:compte' });
  if(chips.length) extra = Object.assign({}, extra || {}, { chips: chips });
  fpbHelpPush('bot', text, extra); syncInput();
}
var ECHO_OFF = false;               // message envoyé hors connexion : déjà affiché dans la conversation, on ne le répète pas
function user(text){ if(ECHO_OFF){ ECHO_OFF = false; return; } fpbHelpPush('user', text); }
/* --- Hors connexion (11/12/2026) ---
   Les questions de chaque tâche se posent sans internet ; seul le LANCEMENT (accès, rédaction IA, PDF, paiement, connexion) en a besoin.
   Sans réseau, Mr KINVOS garde les réponses, le dit clairement et prévient dès que le réseau revient (MKT.netBack). */
function online(){ try{ return navigator.onLine !== false; }catch(e){ return true; } }
var NET_ACTS = /^(go$|pay:|dl-again:|cp-open$|rec-wa$|forgot$|rec-resend$)/;
function offlineBlock(a){
  if(online()) return false;
  var lab = (T && AUTO[T.feat] && AUTO[T.feat].label) ? '**' + AUTO[T.feat].label + '**' : 'cette action';
  if(T){ if(T.phase === 'work') T.phase = 'recap'; T.netWait = a || 'go'; }
  say('📴 Pas de connexion internet pour le moment : je ne peux pas lancer ' + lab + ' (il faut internet pour vérifier tes accès, rédiger ou préparer le document).'
    + (T ? ' Tes réponses sont **gardées** : dès que le réseau revient, je te préviens et tu n’auras qu’à appuyer sur le bouton.' : ' Réessaie dès que le réseau revient.'),
    { chips: T ? [ { l:'🔁 Réessayer', a: a || 'go' }, { l:'Annuler', a:'cancel' } ] : [ { l:'🔁 Réessayer', a: a || 'go' } ] });
  return true;
}
function netBack(){
  if(!T || !T.netWait) return;
  var a = T.netWait; T.netWait = null;
  var lab = (AUTO[T.feat] && AUTO[T.feat].label) ? '**' + AUTO[T.feat].label + '**' : 'ta tâche';
  say('📶 Le réseau est revenu' + hi() + ' : tu peux lancer ' + lab + ' maintenant.', { chips:[ { l:'▶️ Lancer maintenant', a:a }, { l:'Annuler', a:'cancel' } ] });
}
/* Contexte de la tâche en cours pour le message à l'équipe : jamais de code, de liste d'élèves ni de texte long. */
function taskCtx(){
  if(!T || !AUTO[T.feat]) return null;
  var out = { label: AUTO[T.feat].label || T.feat, phase: T.phase, step:'', data:[] };
  try{ if(T.phase === 'ask'){ var st = curStep(); out.step = st && !st.secret ? (st.k || '') : ''; } }catch(e){}
  try{
    Object.keys(T.data || {}).forEach(function(k){
      if(out.data.length >= 8 || /code|secret|pass|liste|list|texte|text|eleve|phone|tel|whatsapp|email|adresse/i.test(k)) return;
      var v = T.data[k];
      if(Array.isArray(v)) v = v.length <= 5 && v.every(function(x){ return typeof x === 'string' || typeof x === 'number'; }) ? v.join(', ') : '';
      if(typeof v !== 'string' && typeof v !== 'number') return;
      v = clean(String(v)); if(!v) return;
      out.data.push(k + ' : ' + (v.length > 60 ? v.slice(0, 57) + '…' : v));
    });
  }catch(e){}
  return out;
}
function busy(on){ fpbHelpBusy = !!on; fpbHelpRender(); }
function isSecretStep(){ try{ if(!T || T.phase !== 'ask') return false; var st = AUTO[T.feat] && AUTO[T.feat].steps && AUTO[T.feat].steps[T.i]; return !!(st && st.secret); }catch(e){ return false; } }
/* Bandeau « Tâche en cours » avec le bouton pour la quitter. */
function taskBar(){
  var el = document.getElementById('hpBar'); if(!el) return;
  el.className = 'hp-bar' + (T ? ' on' : '');
  var tx = document.getElementById('hpBarTxt'); if(tx && T) tx.textContent = 'En cours : ' + ((AUTO[T.feat] && AUTO[T.feat].label) || 'ta tâche').replace(/\*/g, '');
}
function syncInput(){
  taskBar();
  var i = document.getElementById('hpInput'); if(!i) return;
  var sec = isSecretStep();
  i.placeholder = sec ? (T.feat === 'codeOublie' ? 'Code à 6 chiffres…' : 'Ton code d’accès…') : T ? 'Ta réponse…' : 'Écris ici…';
  /* Étape « code d'accès » : les caractères tapés sont cachés à l'écran (points), et le champ ne propose aucune suggestion. */
  i.style.webkitTextSecurity = sec ? 'disc' : '';
  i.setAttribute('autocomplete', sec ? 'off' : 'on'); i.setAttribute('autocapitalize', sec ? 'characters' : 'sentences'); i.setAttribute('spellcheck', sec ? 'false' : 'true');
}

/* ------------------------------------------------------------------ */
/* Tâche automatisée : LISTE DE LA CLASSE                               */
/* ------------------------------------------------------------------ */
var LC_KEY = 'fpb_liste_classe_v1', uidBase = 900000;
var CLASSES = ['CI','CP','CE1','CE2','CM1','CM2'];
function S(){ return window.LC && window.LC._state; }
function loadStored(){
  var s = S(); if(!s || s.loaded) return;
  try{
    var o = JSON.parse(localStorage.getItem(LC_KEY) || '{}') || {};
    ['ecole','circ','groupe','classe','directeur','enseignant'].forEach(function(k){ if(typeof o[k] === 'string') s[k] = o[k]; });
    if(Array.isArray(o.eleves)) s.eleves = o.eleves.filter(function(e){ return e && e.n; }).map(function(e, i){ return { id: uidBase + i, n: clean(e.n), f: !!e.f }; });
  }catch(e){}
  try{   // le profil de l'enseignant l'emporte sur la saisie locale
    if(typeof fpbPI === 'function'){
      ['ecole','circ','directeur'].forEach(function(k){ var v = fpbPI(k); if(v) s[k] = v; });
      var pc = fpbPI('classe'); if(pc && CLASSES.indexOf(pc) >= 0) s.classe = pc;
    }
  }catch(e){}
  if(!s.enseignant){
    try{ var se = getSession(); if(se){ var nm = clean((se.prenom || '') + ' ' + (se.nom || '')); if(nm) s.enseignant = nm; } }catch(e){}
  }
  s.loaded = true;
}
var CLASSES_EE = ['CE1','CE2','CM1','CM2'];
var PL = null;       // liste de classe envoyée par l'enseignant [{n,f}], gardée en mémoire seulement : sert à la liste alphabétique ET au cahier d'expression écrite
var AUTO = {
  listeAlpha: {
    kind: 'liste', label: 'ta liste alphabétique de classe',
    steps: [
      { k:'ecole',      q:'Quel est le nom de ton école ?' },
      { k:'circ',       q:'Quelle est ta circonscription scolaire ?' },
      { k:'groupe',     q:'Quel est ton groupe pédagogique ?' },
      { k:'classe',     q:'Quelle est ta classe ?', choices:CLASSES },
      { k:'directeur',  q:'Quel est le nom du directeur (ou de la directrice) ? Il s’écrira en bas à gauche, avec sa place de signature.', optional:true },
      { k:'eleves',     q:'Envoie-moi maintenant la liste de ta classe : **un élève par ligne**, NOM puis prénoms, puis **F** pour une fille ou **G** pour un garçon (exemple : AGBO Marie F). Tu peux la coller ici (Maj + Entrée pour passer à la ligne) ou importer un fichier.' }
    ]
  },
  expression: {
    kind: 'cahier-ee', label: 'ton cahier d’expression écrite',
    steps: [
      { k:'classe', q:'Pour quelle classe est le cahier d’expression écrite ?', choices:CLASSES_EE },
      { k:'eleves', q:'Envoie-moi la liste de ta classe : **un élève par ligne** (NOM puis prénoms). Le cahier aura une page de garde puis **une page par élève**, avec son nom déjà inscrit. Tu peux la coller ici (Maj + Entrée pour passer à la ligne) ou importer un fichier.' }
    ]
  }
};
/* ---- Rédaction de fiches (Mode Assisté) : matières proposées = celles de CE1–CM2 qui ont un générateur assisté ---- */
var FICHE_CLASSES = ['Maternelle','CI','CP','CE1','CE2','CM1','CM2'];
var MAX_FICHES = 5;   // fiches rédigées ensemble par demande (même classe, même matière)
var TEXTE_MAT = { chant:'les **paroles du chant**', poesie:'le **texte du poème**', conte:'le **texte du conte** (ou son résumé)',
                  cicpChant:'les **paroles du chant**', cicpPoesie:'le **texte du poème**', cicpConte:'le **texte du conte** (ou son résumé)' };
var TEXTE_LABEL = { chant:'Texte du chant', poesie:'Texte du poème', conte:'Texte du conte', cicpChant:'Texte du chant', cicpPoesie:'Texte du poème', cicpConte:'Texte du conte' };
var FICHE_EXCLUDE = [];   // chant / poésie / conte : proposés à toutes les classes ; l'enseignant saisit le texte, Mr KINVOS rédige la démarche autour
function isCicp(c){ return c === 'CI' || c === 'CP'; }
function isMat(c){ return c === 'Maternelle'; }
/* Classe du profil (« classe tenue cette année ») : proposée d'office pour les fiches, mais l'enseignant peut en changer à tout moment
   (« Changer de classe ») ou citer une autre classe dans sa demande. Aucune restriction par tranche. */
function profileFicheClasse(list){
  try{ var c = typeof fpbPI === 'function' ? clean(fpbPI('classe')) : ''; return (c && list.indexOf(c) >= 0) ? c : ''; }catch(e){ return ''; }
}
function useProfileClasse(list){
  if(!T || !T.data || T.data.classe || T.noProfClasse) return false;
  var c = profileFicheClasse(list); if(!c) return false;
  T.data.classe = c; T.fromProfile = true; return true;
}
/* ---- Maternelle : 5 domaines, chacun avec ses composantes (mêmes listes que l'écran de création) ---- */
var MAT_DOMAINES = [
  { key:'domaine1', label:'Domaine 1 – Bien-être (santé et environnement)',   chip:'D1 · Santé et environnement' },
  { key:'domaine2', label:'Domaine 2 – Bien-être physique et moteur',          chip:'D2 · Éducation du mouvement' },
  { key:'domaine3', label:'Domaine 3 – Aptitudes cognitives et intellectuelles', chip:'D3 · Pré-apprentissages' },
  { key:'domaine4', label:'Domaine 4 – Sentiments et émotions',                chip:'D4 · Sentiments et émotions' },
  { key:'domaine5', label:'Domaine 5 – Relations et interactions sociales',    chip:'D5 · Relations sociales' }
];
var MAT_MOUVEMENT = 'Éducation du mouvement';
function matComposantes(key){
  if(key === 'domaine2') return [MAT_MOUVEMENT];
  try{
    var l = (typeof composantesOf === 'function') ? composantesOf(key) : [];
    return l.filter(function(c){ return typeof composanteAssistee !== 'function' || composanteAssistee(key, c); });
  }catch(e){ return []; }
}
function matCompOf(){ var d = (T && T.data) || {}; return d.composante || (d.matiere === 'domaine2' ? MAT_MOUVEMENT : ''); }
/* Domaine et/ou composante cités dans un texte : « domaine 3 », « pré-écriture », « conte »… → { key, comp } ou null. */
function matParse(text){
  var q = norm(text); if(!q) return null;
  var padded = ' ' + q + ' ';
  var m = /(?:^| )domaine\s*([1-5])(?: |$)/.exec(q) || /(?:^| )d\s*([1-5])(?: |$)/.exec(q);
  var key = m ? 'domaine' + m[1] : '', comp = '', all = [];
  MAT_DOMAINES.forEach(function(d){ matComposantes(d.key).forEach(function(c){ all.push({ d:d.key, c:c, n:norm(c) }); }); });
  all.sort(function(a, b){ return b.n.length - a.n.length; });
  for(var i = 0; i < all.length; i++){
    if(padded.indexOf(' ' + all[i].n + ' ') >= 0 && (!key || key === all[i].d)){ comp = all[i].c; key = all[i].d; break; }
  }
  if(!key){
    if(/mouvement|physique|moteur|corporel/.test(q)) key = 'domaine2';
    else if(/sante|environnement|hygiene/.test(q)) key = 'domaine1';
    else if(/cognitif|intellectuel|pre apprentissage/.test(q)) key = 'domaine3';
    else if(/emotion|sentiment/.test(q)) key = 'domaine4';
    else if(/relation|interaction|socio/.test(q)) key = 'domaine5';
  }
  if(key === 'domaine2' && !comp) comp = MAT_MOUVEMENT;
  return key ? { key:key, comp:comp } : null;
}
function matiereResolve(q){
  var cl = T && T.data && T.data.classe;
  if(!isMat(cl)) return findSubjectIn(q, cl);
  var mp = matParse(q); if(!mp) return null;
  if(T){
    if(mp.comp) T.data.composante = mp.comp;
    else if(T.data.composante && matComposantes(mp.key).indexOf(T.data.composante) < 0) delete T.data.composante;   // composante d'un autre domaine
  }
  return mp.key;
}
function composanteResolve(q){
  var key = T && T.data && T.data.matiere, nq = norm(q);
  var list = matComposantes(key).slice().sort(function(a, b){ return norm(b).length - norm(a).length; }), i;
  for(i = 0; i < list.length; i++) if((' ' + nq + ' ').indexOf(' ' + norm(list[i]) + ' ') >= 0) return list[i];
  if(nq.length >= 4){ var part = list.filter(function(c){ return (' ' + norm(c) + ' ').indexOf(' ' + nq + ' ') >= 0; }); if(part.length === 1) return part[0]; }
  return null;
}
function sectionOf(q){
  var t = norm(q);
  if(/\bpetit|\bps\b/.test(t)) return 'Petits';
  if(/\bmoyen|\bms\b/.test(t)) return 'Moyens';
  if(/\bgrand|\bgs\b/.test(t)) return 'Grands';
  return '';
}
function notMat(){ return !(T && T.data && isMat(T.data.classe)); }
function matRecap(){
  var d = T.data, out = '';
  if(matCompOf()) out += '\n• Composante : **' + matCompOf() + '**';
  return out;
}
function matRecapEnd(){
  var d = T.data, out = '';
  if(d.section) out += '\n• Section : **' + d.section + '**';
  if(d.theme) out += '\n• Thème : **' + d.theme + '**';
  if(d.duree) out += '\n• Durée : **' + d.duree + '**';
  return out;
}
/* Prépare l'en-tête d'une fiche de Maternelle comme l'écran de création (composante, compétence proposée, Activité N°3 retirée si besoin). */
function matPrepare(f, d){
  var comp = d.composante || (d.matiere === 'domaine2' ? MAT_MOUVEMENT : '');
  if(comp){
    f.header.composante = comp;
    try{ if(typeof COMPOSANTES_D3_COMPETENCE !== 'undefined' && COMPOSANTES_D3_COMPETENCE[comp]) f.header.competences = COMPOSANTES_D3_COMPETENCE[comp]; }catch(e){}
    try{ if(typeof sansActivite3 === 'function' && sansActivite3(d.matiere, comp)) f.phases.forEach(function(p){ p.items = p.items.filter(function(it){ return it.label !== 'Activité N°3'; }); }); }catch(e){}
  }
  if(d.section) f.header.section = d.section;
  if(d.theme) f.header.theme = d.theme;
  if(d.duree) f.header.duree = d.duree;
}
function norm(x){ return String(x == null ? '' : x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function ficheSubjects(classe){
  var out = [];
  try{
    if(isMat(classe)){
      MAT_DOMAINES.forEach(function(d){ out.push({ key:d.key, label:d.label, n:norm(d.label), chip:d.chip }); });
      return out;
    }
    if(isCicp(classe)){
      /* CI-CP : mêmes matières assistées que l'écran de création (CI : immersion + systématique ; CP : systématique + ES du CP). */
      Object.keys(CICP_ASSISTED).forEach(function(k){
        if(FICHE_EXCLUDE.indexOf(k) >= 0) return;
        var d = classe === 'CP' ? (CP_ES_MATIERES[k] || CI_CP_SYSTEMATIQUE[k] || CI_CP_ASSISTE_ONLY[k]) : (CI_CP_IMMERSION[k] || CI_CP_SYSTEMATIQUE[k] || CI_CP_ASSISTE_ONLY[k]);
        if(!d || !d.label) return;
        var label = d.label;
        if(classe === 'CI' && k === 'cicpMathImmersion') label += ' (immersion)';
        if(classe === 'CI' && k === 'cicpMathSystematique') label += ' (systématique)';
        out.push({ key:k, label:label, n:norm(label) });
      });
    } else {
      Object.keys(SUBJECTS).forEach(function(k){ if(ASSISTED_GENERATORS[k] && FICHE_EXCLUDE.indexOf(k) < 0 && SUBJECTS[k].label) out.push({ key:k, label:SUBJECTS[k].label, n:norm(SUBJECTS[k].label) }); });
    }
  }catch(e){}
  return out;
}
function shortSubject(label){ try{ return matiereShortLabel(label); }catch(e){ return label; } }
/* Retrouve une matière dans un texte : le libellé complet y figure (le plus long d'abord), ou le texte est un morceau du libellé et désigne une seule matière. */
function findSubjectIn(text, classe){
  var q = norm(text); if(!q) return null;
  if(isMat(classe)){ var mp = matParse(text); return mp ? mp.key : null; }
  var list = ficheSubjects(classe).sort(function(a, b){ return b.n.length - a.n.length; }), i;
  for(i = 0; i < list.length; i++){
    if(list[i].n.length <= 3 && q !== list[i].n) continue;   // « est » (EST) : seulement si c'est exactement ce qui est écrit
    if((' ' + q + ' ').indexOf(' ' + list[i].n + ' ') >= 0) return list[i].key;
  }
  /* libellé sans parenthèse (« expression écrite (1er jet) » → « expression ecrite ») : seulement s'il désigne une matière unique */
  var hits = list.filter(function(m){ var base = norm(m.label.replace(/\(.*\)/, '')); return base.length > 3 && (' ' + q + ' ').indexOf(' ' + base + ' ') >= 0; });
  var bases = {}; hits.forEach(function(m){ bases[norm(m.label.replace(/\(.*\)/, ''))] = 1; });
  if(hits.length === 1) return hits[0].key;
  if(q.length >= 4){
    var part = list.filter(function(m){ return (' ' + m.n + ' ').indexOf(' ' + q + ' ') >= 0; });
    if(part.length === 1) return part[0].key;
  }
  return null;
}
function subjectLabel(key){
  var l = ficheSubjects(T && T.data && T.data.classe).filter(function(m){ return m.key === key; })[0];
  if(l) return l.label;
  try{ return SUBJECTS[key].label; }catch(e){ return key; }
}
function subjectChips(){ return ficheSubjects(T && T.data && T.data.classe).map(function(m){ return { l: m.chip || shortSubject(m.label), v: m.label }; }); }
AUTO.fiches = {
  kind: 'fiche', label: 'fiche pédagogique (Mode Assisté)',
  steps: [
    { k:'classe',  q:'Pour quelle classe est la fiche ?', choices: FICHE_CLASSES, skip: function(){ return useProfileClasse(FICHE_CLASSES); } },
    { k:'matiere', q:'Dans quelle matière ? Choisis ci-dessous ou écris son nom.',
      qFn: function(){ return notMat() ? 'Dans quelle matière ? Choisis ci-dessous ou écris son nom.' : 'Dans quel **domaine** ? Choisis ci-dessous, ou écris par exemple « domaine 3 » ou le nom de la composante (pré-écriture, conte…).'; },
      noMatch: 'Je n’ai pas reconnu cette matière (ou ce domaine). Choisis-en une ci-dessous, ou écris son nom.',
      resolve: function(q){ return matiereResolve(q); } },
    /* Maternelle : composante du domaine (Domaine 2 = Éducation du mouvement, sans question). */
    { k:'composante', q:'Quelle **composante** ? Choisis ci-dessous.', noMatch:'Je n’ai pas reconnu cette composante. Choisis-en une ci-dessous.',
      resolve: function(q){ return composanteResolve(q); },
      chipsFn: function(){ return matComposantes(T && T.data && T.data.matiere).map(function(c){ return { l:c, v:c }; }); },
      skip: function(){ return notMat() || (T && T.data && T.data.matiere === 'domaine2'); } },
    { k:'titre',   q:'Quel est le **titre de la séance** ? (exemple : Le nom propre et le nom commun)\nTu peux aussi m’envoyer **plusieurs titres de la même matière** (jusqu’à ' + MAX_FICHES + ', un par ligne) : je rédige toutes les fiches ensemble.' },
    /* Maternelle : section, puis thème et durée (facultatifs, comme dans l'en-tête de la fiche). */
    { k:'section', q:'Pour quelle **section** ?', quick:['Petits','Moyens','Grands'], parse: sectionOf, err: function(){ return 'Je n’ai pas compris. Choisis la section : Petits, Moyens ou Grands.'; }, skip: notMat },
    { k:'theme',   q:'Quel est le **thème** ? (exemple : Mon cadre scolaire) Tu peux passer.', optional:true, skip: notMat },
    { k:'duree',   q:'Quelle est la **durée** de la séance ?', quick:['20 min','25 min','30 min'], optional:true, skip: notMat },
    /* Chant, poésie, conte : le texte vient de l'enseignant, jamais de l'IA. */
    { k:'texte', q:'', skip: function(){ return !(T && T.data && TEXTE_MAT[T.data.matiere]) || !!(T && T.data && T.data.mode === 'manual'); } },
    /* Forme de la fiche (comme l'écran « Quelle forme de fiche ? ») : Maternelle et CE1 à CM2 — le format manuscrit n'existe pas pour CI et CP. */
    { k:'sortie',  q:'Tu veux ta fiche en **Dactylographie** (fiche tapée, prête à imprimer) ou **Manuscrite** (fiche à écrire à la main, sur papier à carreaux) ?',
      choices: ['Dactylographie','Manuscrite'], skip: function(){ var c = T && T.data && T.data.classe; return isCicp(c) || !!(T && T.data && T.data.mode === 'manual'); } }
    /* Le nom (« Par : » + filigrane) est celui du compte : il n'est plus demandé. */
  ]
};
function sortieOf(q){
  var t = String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if(/manuscri|a la main|ecrit(e)? a la main/.test(t)) return 'Manuscrite';
  if(/dactylo|\btapee?s?\b|ordinateur/.test(t)) return 'Dactylographie';
  return '';
}
/* Nom du compte : c'est lui qui est écrit sur tous les PDF de Mr KINVOS (« Par : », signature, filigrane). Il n'est jamais redemandé dans le chat. */
/* Nom choisi par le PROPRIÉTAIRE pour ses documents (autre que celui de son compte). null = nom du compte. Gardé en mémoire le temps de la page, jamais enregistré. */
var OWNER_NAME = null, OWNER_NONAME = false, NAME_ASK = false;   // OWNER_NONAME : aucun nom écrit (ni « Par : » ni filigrane)
var NAME_SET_RE = /(?:^|\s)(?:au\s+nom\s+(?:de\s+|d['’]\s*)|avec\s+le\s+nom\s+(?:de\s+|d['’]\s*)?|sous\s+le\s+nom\s+(?:de\s+|d['’]\s*)?|(?:mets?|utilise[rz]?|inscris|[ée]cris)\s+(?:le\s+)?nom\s+(?:de\s+|d['’]\s*)?|nom\s*:\s*)\s*[«"]?\s*([^.;!?\n"»]{2,60}?)\s*[»"]?\s*[.!]?\s*$/i;
var NAME_NONE_RE = /\bsans\s+(?:aucun\s+|mettre\s+(?:de\s+)?)?(?:mon\s+|le\s+)?nom\b|\bpas\s+de\s+nom\b|n['’]?\s*[ée]cris\s+(?:pas|aucun)\s+(?:de\s+|mon\s+)?nom|\baucun\s+nom\b/i;
var NAME_RESET_RE = /(?:reprends?|remets?|reviens?|retour)[^.!?]{0,25}(?:mon\s+nom|nom\s+du\s+compte|nom\s+habituel)|mon\s+nom\s+(?:habituel|normal)|nom\s+par\s+d[ée]faut/i;
function ownerNameFrom(raw){
  var t = String(raw || '');
  if(NAME_RESET_RE.test(t)) return { reset:true, rest: t.replace(NAME_RESET_RE, ' ').replace(/\s+/g, ' ').trim() };
  if(NAME_NONE_RE.test(t)) return { noname:true, rest: t.replace(NAME_NONE_RE, ' ').replace(/\s+/g, ' ').trim() };
  var m = NAME_SET_RE.exec(t);
  if(!m) return null;
  var nm = clean(m[1]).replace(/^[:\-–\s]+/, ''); if(nm.length < 2) return null;
  return { name: nm.slice(0, 60), rest: t.slice(0, m.index).replace(/\s+/g, ' ').trim() };
}
var NO_NAME_FEATS = ['paiement','regroup','papier','impression','suggestion','profil','ambassadeur','ambSuivi','papSuivi','connexion'];
function accountName(){
  if(isOwnerNow()){ if(OWNER_NONAME) return ''; if(OWNER_NAME !== null) return OWNER_NAME; }
  try{ var se = getSession(); var nm = se ? clean((se.prenom || '') + ' ' + (se.nom || '')) : ''; if(nm.length >= 2) return nm; }catch(e){}
  try{ var k = typeof knownTeacherName === 'function' ? clean(knownTeacherName()) : ''; if(k.length >= 2) return k; }catch(e){}
  return '';
}
function knownNameOk(){ return (OWNER_NONAME && isOwnerNow()) || accountName().length >= 2; }
function nameLabel(){ return accountName() || (OWNER_NONAME && isOwnerNow() ? 'aucun nom' : ''); }
/* Compte sans nom (cas rare) : on renvoie vers le profil au lieu de poser la question dans le chat. */
function needName(){
  if(knownNameOk()) return false;
  say('Ton compte n’a pas encore de nom, or je l’écris sur tes PDF. Complète ton profil, puis redemande-moi.\n[[go:profile]]');
  T = null; syncInput(); return true;
}
/* Profil de l'enseignant : école, circonscription, classe et Directeur déjà renseignés → jamais redemandés dans le chat (valeurs recopiées dans la tâche). */
var PI_STEPKEYS = { ecole:1, circ:1, classe:1, directeur:1 };
var PI_FEATS = ['listeAlpha','pointExecution','statistiques','planification','epreuve'];
function profStep(st){
  try{
    if(!T || !st || !PI_STEPKEYS[st.k] || PI_FEATS.indexOf(T.feat) < 0 || typeof fpbPI !== 'function') return false;
    var v = clean(fpbPI(st.k)); if(!v) return false;
    if(st.k === 'classe' && st.choices && st.choices.indexOf(v) < 0) return false;   // classe du profil non proposée pour cette tâche (ex. Maternelle) : on la demande
    if(T.feat === 'listeAlpha'){ var s0 = S(); if(s0 && clean(s0[st.k] || '') !== v) window.LC.set(st.k, v); return true; }
    if(!T.data) return false;
    if(st.k === 'classe' && T.data.classe && T.data.classe !== v) return true;   // classe citée dans la demande (« point d'exécution du CM1 ») : elle l'emporte
    T.data[st.k] = v; return true;
  }catch(e){ return false; }
}
function stepSkipped(st){
  try{
    if(profStep(st)) return true;
    if(st && st.skip && st.skip()) return true;
    return !!(T && T.pre && st && T.pre[st.k] && T.data && T.data[st.k]);   // déjà dit dans la demande (« point d'exécution du CM1 »)
  }catch(e){ return false; }
}
function classOf(q){
  if(/maternelle/i.test(q || '') || /(?:^|[^A-Za-z0-9])domaine\s*[1-5](?![0-9])/i.test(q || '')) return 'Maternelle';
  var m = /(?:^|[^A-Za-z0-9])(CE1|CE2|CM1|CM2)(?![A-Za-z0-9])/i.exec(q || '') || /(?:^|[^A-Za-z0-9])(CI|CP)(?![A-Za-z0-9-])/.exec(q || '');
  return m ? m[1].toUpperCase() : '';
}
function prefillFiche(t, q){
  var cl = classOf(q);
  if(cl) t.data.classe = cl;
  var k = findSubjectIn(q, t.data.classe); if(k) t.data.matiere = k;
  if(isMat(t.data.classe)){ var mp0 = matParse(q); if(mp0 && mp0.comp && mp0.key === t.data.matiere) t.data.composante = mp0.comp; var sc = sectionOf(q); if(sc) t.data.section = sc; }
  var so = sortieOf(q); if(so) t.data.sortie = so;
  var steps = AUTO.fiches.steps; t.i = 0;
  while(t.i < steps.length && (t.data[steps[t.i].k] || stepSkipped(steps[t.i]))) t.i++;
}
function curStep(){ return AUTO[T.feat].steps[T.i]; }
function isTextStep(){ return !!(T && T.phase === 'ask' && curStep().k === 'texte'); }
function isListStep(){ return !!(T && T.phase === 'ask' && curStep().k === 'eleves'); }

/* Liste déjà connue (envoyée plus tôt, enregistrée par l'outil « Liste de la classe » ou par le cahier). */
function availableList(){
  if(PL && PL.length) return PL;
  var s = S();
  if(s && s.eleves.length) return s.eleves.map(function(e){ return { n:e.n, f:!!e.f }; });
  if(window.EE && T && T.data && T.data.classe){ var l = EE.getList(T.data.classe); if(l.length) return l.map(function(n){ return { n:n, f:false }; }); }
  return [];
}
function dataOf(k){
  if(T.feat === 'listeAlpha'){ var s = S(); return s ? clean(s[k] || '') : ''; }
  return T.data && typeof T.data[k] === 'string' && T.data[k] ? clean(T.data[k]) : '';
}
function storeVal(k, v){
  if(T.feat === 'listeAlpha') window.LC.set(k, v);
  else T.data[k] = v;
}
async function askStep(){
  var task = T, st = curStep();
  if(st.pre){   // chargement préalable (données du projet, résumés…) avant de poser la question
    busy(true); try{ await st.pre(); }catch(e){ console.error(e); } busy(false);
    if(T !== task || !T || T.phase !== 'ask' || curStep() !== st) return;
  }
  var chips = [], sug = st.k !== 'eleves' ? dataOf(st.k) : '';
  if(st.k === 'matiere' && T.feat === 'fiches') chips = subjectChips();
  else if(st.chipsFn) chips = st.chipsFn('');
  else if(st.quick) st.quick.forEach(function(c){ chips.push({ l:c, v:c }); });
  else if(st.choices) st.choices.forEach(function(c){ chips.push({ l:c, v:c }); });
  else if(sug) chips.push({ l:'Garder : ' + sug, v:sug });
  if(st.k === 'eleves'){
    var al = availableList();
    if(al.length) chips.push({ l:'Garder la liste de ma classe (' + al.length + ' élèves)', a:'keep' });
    if(T.feat === 'expression') chips.push({ l:'Sans liste (page vierge, gratuit)', a:'blank' });
  }
  if(T.fromProfile && st.k === 'matiere') chips.push({ l:'Changer de classe', a:'chclasse' });
  if(st.optional) chips.push({ l:'Passer', a:'skip' });
  chips.push({ l:'Annuler', a:'cancel' });
  var qq = st.k === 'texte' ? 'Envoie-moi ' + TEXTE_MAT[T.data.matiere] + ' : écris ou colle le texte ici, ou importe un fichier (photo, PDF, Word, .txt).' : (st.qFn ? st.qFn() : st.q);
  if(T.fromProfile && st.k === 'matiere' && T.data.classe) qq = 'Classe : **' + T.data.classe + '** (celle de ton profil). ' + qq;
  say(qq, { chips: chips, fileBtn: st.k === 'eleves' || st.k === 'texte' });
}
function advance(){
  if(T.feat === 'paiement' && T.data.quoi === 'compte' && !logged()){ startSignup(); return; }
  if(T.feat === 'paiement' && (['regroup','papier','impression'].indexOf(T.data.quoi) >= 0)){ startPay(T.data.quoi, ''); return; }
  T.i++;
  var steps = AUTO[T.feat].steps;
  while(T.i < steps.length && stepSkipped(steps[T.i])) T.i++;
  if(T.i >= steps.length){ T.phase = 'recap'; recap(); return; }
  if(steps[T.i].k === 'eleves' && T.preList && T.preList.length){ var l = T.preList; T.preList = null; useList(l); return; }   // liste déjà envoyée : on ne la redemande pas
  askStep();
}
function useList(arr){
  PL = arr.map(function(e){ return { n: clean(e.n), f: !!e.f }; });
  if(T.feat === 'listeAlpha'){
    var s = S();
    var an = accountName(); if(an || OWNER_NONAME) window.LC.set('enseignant', an);   // signature = nom du compte, jamais redemandé
    s.eleves = PL.map(function(e, i){ return { id: uidBase + i, n: e.n, f: e.f }; });
    window.LC.set('classe', s.classe);   // enregistre aussi la liste sur l'appareil, comme l'outil
  } else {
    T.data.names = PL.map(function(e){ return e.n; });
  }
  advance();
}
function counts(){
  var list = T.feat === 'listeAlpha' ? S().eleves : (T.data.names || []).map(function(n){ return { n:n, f:false }; });
  return { n: list.length, f: list.filter(function(e){ return e.f; }).length };
}
function recap(){
  if(AUTO[T.feat] && AUTO[T.feat].recap){ AUTO[T.feat].recap(); return; }
  if(T.feat === 'fiches' && T.data.mode === 'manual'){
    say('Voici ce que j’ai reçu :\n• Classe : **' + T.data.classe + '**\n• ' + (isMat(T.data.classe) ? 'Domaine' : 'Matière') + ' : **' + subjectLabel(T.data.matiere) + '**' + (isMat(T.data.classe) ? matRecap() : '') + (T.data.titres ? '\n• Titres (' + T.data.titres.length + ' fiches) :\n' + T.data.titres.map(function(x, i){ return '   ' + (i + 1) + '. **' + x + '**'; }).join('\n') : '\n• Titre : **' + T.data.titre + '**') + (isMat(T.data.classe) ? matRecapEnd() : '') + '\n• Nom sur la fiche : **' + nameLabel() + '**\n\nSi tout est bon, je crée ta fiche **vierge** en **Mode Manuel** (en-tête rempli, contenu à écrire par toi) : **' + (T.data.titres ? T.data.titres.length + ' accès « Fiches » seront décomptés (un par fiche)' : '1 accès « Fiches » sera décompté') + '**, sans accès « Mode Assisté ».',
      { chips:[ { l:'Créer ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  if(T.feat === 'fiches'){
    say('Voici ce que j’ai reçu :\n• Classe : **' + T.data.classe + '**\n• ' + (isMat(T.data.classe) ? 'Domaine' : 'Matière') + ' : **' + subjectLabel(T.data.matiere) + '**' + (isMat(T.data.classe) ? matRecap() : '') + (T.data.titres ? '\n• Titres (' + T.data.titres.length + ' fiches) :\n' + T.data.titres.map(function(x, i){ return '   ' + (i + 1) + '. **' + x + '**'; }).join('\n') : '\n• Titre : **' + T.data.titre + '**') + (isMat(T.data.classe) ? matRecapEnd() : '') + (TEXTE_MAT[T.data.matiere] && T.data.texte ? '\n• Texte : **reçu** (' + T.data.texte.split('\n').length + ' ligne(s))' : '') + '\n• Nom sur la fiche : **' + nameLabel() + '**' + (isCicp(T.data.classe) ? '' : '\n• Forme : **' + (T.data.sortie || 'Dactylographie') + '**') + '\n\nSi tout est bon, je rédige ta fiche en **Mode Assisté** (cela peut prendre un moment) : **' + (T.data.titres ? T.data.titres.length + ' accès « Fiches » et ' + T.data.titres.length + ' accès « Mode Assisté » seront décomptés (un par fiche)' : '1 accès « Fiches » et 1 accès « Mode Assisté » seront décomptés') + '**.',
      { chips:[ { l:'Rédiger ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  var c = counts();
  if(T.feat === 'listeAlpha'){
    var s = S();
    say('Voici ce que j’ai reçu :\n• École : **' + s.ecole + '**\n• Circonscription : **' + s.circ + '**\n• Groupe pédagogique : **' + s.groupe + '**\n• Classe : **' + s.classe + '**\n• Directeur : **' + (s.directeur || '—') + '**\n• Enseignant : **' + (accountName() || s.enseignant || '—') + '**\n• Élèves : **' + c.n + '** (' + c.f + ' fille' + (c.f > 1 ? 's' : '') + ', ' + (c.n - c.f) + ' garçon' + (c.n - c.f > 1 ? 's' : '') + ')\n\nSi une fille est comptée parmi les garçons, corrige la liste en ajoutant F à la fin de son nom. Si tout est bon, je prépare le PDF : **1 accès sera décompté**.',
      { chips:[ { l:'Créer mon PDF', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  } else {
    say('Voici ce que j’ai reçu :\n• Classe : **' + T.data.classe + '**\n• Élèves : **' + c.n + '**' + (c.n ? ' (le cahier aura ' + (c.n + 1) + ' pages : la couverture puis une page par élève)' : ' (sans liste : couverture + une page vierge)') + '\n\n' + (c.n > 1 ? 'Une liste complète de plusieurs élèves coûte **500 FCFA par classe, une seule fois** (rien à payer si tu l’as déjà fait pour cette classe). ' : '') + 'Si tout est bon, je prépare le PDF : **1 accès sera décompté**.',
      { chips:[ { l:'Créer mon cahier', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Sans liste (page vierge)', a:'blank' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  }
}
function submitList(text){
  var arr = window.LC._parse(text || '');
  if(!arr.length){ say('Je n’ai trouvé aucun nom dans ce que tu as envoyé. Colle la liste avec **un élève par ligne**, ou importe un fichier.', { chips:[{ l:'Annuler', a:'cancel' }], fileBtn:true }); return; }
  useList(arr);
}
async function handleStepText(q, raw){
  if(!T || T.phase !== 'ask') return false;
  var st = curStep();
  if(st.k === 'eleves'){ submitList(raw != null ? raw : q); return true; }
  if(st.k === 'texte'){
    var tx = String(raw != null ? raw : q).replace(/\r/g, '').trim();
    if(tx.length < 10){ say('Le texte est trop court. Envoie-le en entier.', { chips:[{ l:'Annuler', a:'cancel' }], fileBtn:true }); return true; }
    storeVal('texte', tx); advance(); return true;
  }
  if(st.k === 'sortie'){
    var sv = sortieOf(q);
    if(!sv){ say('Je n’ai pas compris. Choisis la forme de ta fiche :', { chips:[ { l:'Dactylographie', v:'Dactylographie' }, { l:'Manuscrite', v:'Manuscrite' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    storeVal('sortie', sv); advance(); return true;
  }
  if(st.parse){
    var pv = st.parse(q);
    if(pv === null || pv === undefined || pv === ''){
      say(st.err ? st.err() : 'Je n’ai pas compris. ' + (st.qFn ? st.qFn() : st.q), { chips: (st.chipsFn ? st.chipsFn('') : (st.quick || []).map(function(c){ return { l:c, v:c }; })).concat([{ l:'Annuler', a:'cancel' }]) });
      return true;
    }
    storeVal(st.k, pv); advance(); return true;
  }
  if(st.resolve){
    var rk = st.resolve(q);
    if(!rk){ say(st.noMatch || 'Je n’ai pas reconnu cette matière. Choisis-en une ci-dessous, ou écris son nom complet.', { chips: (st.chipsFn ? st.chipsFn(q) : subjectChips()).concat([{ l:'Annuler', a:'cancel' }]) }); return true; }
    storeVal(st.k, rk); advance(); return true;
  }
  if(st.k === 'titre' && T.feat === 'fiches'){
    /* Un titre par ligne (ou séparés par « ; ») : jusqu'à MAX_FICHES fiches de la même matière rédigées ensemble. */
    var tl = String(raw != null ? raw : q).split(/\r?\n|;/).map(function(x){ return clean(x.replace(/^\s*(?:\d+\s*[.)\-:]|[-•*])\s*/, '')).slice(0, 200); }).filter(function(x){ return x.length >= 3; });
    var seenT = {}; tl = tl.filter(function(x){ var k = norm(x); if(seenT[k]) return false; seenT[k] = 1; return true; });
    if(!tl.length){ say('Le titre est trop court. ' + st.q); return true; }
    var extra = '';
    if(tl.length > 1 && TEXTE_MAT[T.data.matiere]){ tl = tl.slice(0, 1); extra = 'Pour cette matière, le texte vient de toi : je fais **une fiche à la fois**. Je garde le premier titre.'; }
    else if(tl.length > MAX_FICHES){ tl = tl.slice(0, MAX_FICHES); extra = 'Je fais **' + MAX_FICHES + ' fiches au maximum** par demande : je garde les ' + MAX_FICHES + ' premiers titres. Tu pourras me donner les autres ensuite.'; }
    T.data.titre = tl[0]; T.data.titres = tl.length > 1 ? tl : null; T.done = [];
    if(extra) say(extra);
    advance(); return true;
  }
  if(st.choices && st.choices.indexOf(q.toUpperCase().replace(/\s+/g, '')) < 0 && st.choices.indexOf(q) < 0){
    var m = st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0];
    if(!m){ say('Choisis une classe parmi : ' + st.choices.join(', ') + '.', { chips: st.choices.map(function(c){ return { l:c, v:c }; }).concat([{ l:'Annuler', a:'cancel' }]) }); return true; }
    q = m;
  }
  if(!q && !st.optional){ say('Cette information est nécessaire pour préparer le PDF. ' + st.q); return true; }
  storeVal(st.k, st.choices ? (st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0] || q) : q);
  if(T.feat === 'fiches' && st.k === 'classe' && T.data.matiere && !ficheSubjects(T.data.classe).some(function(m){ return m.key === T.data.matiere; })){
    delete T.data.matiere; delete T.data.composante; T.i = 0;   // (advance() passera ensuite à la matière)
  }
  advance(); return true;
}

/* ------------------------------------------------------------------ */
/* Autres fonctionnalités (décembre 2026) : planification, point d'exécution, statistiques, démarches, résumés, ressources.   */
/* Même principe que la liste de classe : Mr KINVOS pose les questions, applique le code de l'outil habituel (le PDF est          */
/* « capturé » au lieu d'être téléchargé), décompte l'accès, envoie le PDF et l'inscrit à l'historique des téléchargements.     */
/* Le NOM est celui du compte : il n'est jamais redemandé (askTeacherName est remplacé le temps de la tâche).                  */
/* ------------------------------------------------------------------ */
async function gate(featKey){   // décompte l'accès sur le serveur ; sinon notifie l'enseignant
  var accs; try{ accs = await consumeAccess(featKey); }catch(e){ accs = { ok:true }; }
  if(accs.ok) return true;
  busy(false); T = null; syncInput();
  var a = { state: (accs.info && (accs.info.reason === 'not_in_tier' || accs.info.limit === 0)) ? 'none' : 'out', lim: accs.info && accs.info.limit || 0, perDay:false };
  say(notifyText(featByKey(featKey), a)); return false;
}
/* Exécute fn() (fonction de l'outil habituel) en captant le PDF au lieu de le télécharger, et sans demander le nom. */
async function capture(fn){
  var got = null, prevCap = window.__fpbCapture, prevAsk = window.askTeacherName, nm = accountName();
  window.__fpbCapture = function(blob, fname){ got = { blob: blob, filename: fname }; };
  window.askTeacherName = function(){ return Promise.resolve(nm); };
  try{ await fn(); }catch(e){ console.error(e); try{ dlProgressDone(); }catch(_){} }
  window.__fpbCapture = prevCap; window.askTeacherName = prevAsk;
  return got;
}
/* capture() renforcé : les alert() de l'application sont lus (et affichés dans le chat au lieu d'une fenêtre), l'écran de l'application n'est pas modifié,
   et le propriétaire « sans nom » est respecté. Renvoie { got, alerts }. */
async function captureFull(fn){
  var prevState = null, alerts = [], prevAlert = window.alert, prevAdm = null, noName = OWNER_NONAME && isOwnerNow();
  try{ prevState = state; prevAdm = adminDownloadName; }catch(e){}
  window.alert = function(m){ alerts.push(clean(String(m == null ? '' : m).replace(/\[Diagnostic\][\s\S]*$/, ''))); };
  if(noName){ try{ adminDownloadName = ''; window.__fpbOwnerNoName = true; }catch(e){} }
  var got = null;
  try{ got = await capture(fn); }
  finally{
    window.alert = prevAlert;
    try{ adminDownloadName = prevAdm; window.__fpbOwnerNoName = false; }catch(e){}
  }
  try{ if(prevState && state !== prevState){ state = prevState; render(); } }catch(e){}
  return { got:got, alerts:alerts.filter(Boolean) };
}
async function deliver(got, o){
  busy(false);
  if(!got){
    if(T) T.phase = 'recap';
    say(o.fail || ('Je n’ai pas réussi à créer le PDF. ' + (o.gated ? 'Ton accès est déjà décompté pour les 30 prochaines minutes : tu peux réessayer sans être décompté une seconde fois.' : 'Réessaie dans un instant.')), { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  var id = 'p' + Date.now(); PDFS[id] = got;
  if(!o.nolog){ try{ fpbLogDownload(o.kind, o.label, o.ref, o.classe || ''); }catch(e){} }   // « Historique des téléchargements »
  try{ await tierRefreshStatus(); }catch(e){}
  var left = '';
  if(o.gated){ try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf(o.feat); left = x.lim < 0 ? ' Tes accès sont illimités.' : (x.left === 0 ? ' Tu as maintenant **épuisé** tous tes accès à cette fonctionnalité.' : ' Il te reste **' + x.left + ' accès** à cette fonctionnalité.'); } }catch(e){} }
  T = null; syncInput();
  say('Voilà' + hi() + ', ' + (/\.docx$/i.test(got.filename) ? 'ton document Word' : 'ton PDF') + ' est prêt : **' + got.filename + '**. Appuie sur le bouton pour le télécharger.' + (o.nolog ? '' : ' Il est aussi dans ton **historique des téléchargements**' + (o.gated ? ', et l’accès a bien été décompté.' : '.')) + left + (o.nolog ? '' : '\n[[go:dlhistory]]\n[[go:access]]'),
    { pdfId: id, chips:(o.chips || []).concat([ { l:'Faire un autre PDF du même type', a:'again:' + o.feat } ]) });
}
function recapChips(){
  var c = [ { l:'Créer mon PDF', a:'go' } ];
  if(isOwnerNow() && T && NO_NAME_FEATS.indexOf(T.feat) < 0) c.push({ l:'✏️ Autre nom', a:'name' }, { l:'🚫 Sans nom', a:'name-none' });   // propriétaire : n'importe quel nom sur le document
  return c.concat([ { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ]);
}
function recapSay(lines, tail){ say('Voici ce que j’ai reçu :\n' + lines.join('\n') + '\n\n' + tail, { chips: recapChips() }); }
function pair(q){ var m = String(q || '').match(/\d+/g); return (m && m.length >= 2) ? [ m[0], m[1] ] : null; }
async function runGeneric(){
  var A = AUTO[T.feat]; T.phase = 'work';
  try{ await A.run(); }
  catch(e){ console.error(e); busy(false); if(T){ T.phase = 'recap'; say('Je n’ai pas réussi à créer le PDF. Réessaie dans un instant.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); } }
}
function ranked(list, q, get){   // candidats dont le texte contient tous les mots de q
  var toks = norm(q).split(' ').filter(function(t){ return t.length > 1; });
  return list.filter(function(x){ var t = ' ' + norm(get(x)) + ' '; return toks.every(function(w){ return t.indexOf(w) >= 0; }); });
}

/* ---------------- Point d'exécution du programme ---------------- */
/* Choix matière par matière (comme les cases de l'écran) : un bouton par unité / dossier / SA ; toucher le bouton = « jusqu'ici » (tout ce qui précède est fait).
   Pour cocher autrement : écrire les numéros (« 1, 3, 5 » ou « 2-6 »). Le résultat est la liste exacte des groupes cochés, par matière (T.data['av_' + k]). */
var EX_MATS = ['fr','math','est','morale','civisme','histoire','geographie','lm_cult','eps','ea'];
function exMat(k){ try{ return EXEC._api.MATS.filter(function(m){ return m.k === k; })[0] || null; }catch(e){ return null; } }
function exGroups(k){ try{ var m = exMat(k); return (m && T && T.data && T.data.classe) ? EXEC._api.groups(T.data.classe, m) : []; }catch(e){ return []; } }
function exUpTo(gs, i){ return gs.slice(0, i + 1).map(function(g){ return g.key; }); }
function exParse(k, q){
  var gs = exGroups(k), t = norm(q), i, raw = String(q || '');
  if(!gs.length) return null;
  if(/^(rien|aucun|aucune|zero|pas encore)( |$)/.test(t) || /^0$/.test(t.trim())) return [];
  if(/^(tout|toute|toutes|tous|fini|finie|termine|complet)( |$)/.test(t)) return gs.map(function(g){ return g.key; });
  for(i = 0; i < gs.length; i++){ if(norm(gs[i].label) === t) return exUpTo(gs, i); }   // bouton touché : jusqu'ici
  var r = /(\d+)\s*(?:-|–|à|a|au|jusqu\S*)\s*(\d+)/i.exec(raw);
  if(r){
    var a = parseInt(r[1], 10), b = parseInt(r[2], 10); if(a > b){ var x = a; a = b; b = x; }
    var out = gs.filter(function(g, j){ return j + 1 >= a && j + 1 <= b; }).map(function(g){ return g.key; });
    return out.length ? out : null;
  }
  var nums = (raw.match(/\d+/g) || []).map(function(n){ return parseInt(n, 10); });
  if(!nums.length) return null;
  if(nums.length === 1){ var n = nums[0]; if(n < 1) return []; return exUpTo(gs, Math.min(n, gs.length) - 1); }
  var seen = {}, keys = [];
  nums.forEach(function(n){ if(n >= 1 && n <= gs.length && !seen[n]){ seen[n] = 1; } });
  gs.forEach(function(g, j){ if(seen[j + 1]) keys.push(g.key); });
  return keys.length ? keys : null;
}
function exSubjStep(k){
  var first = (k === 'fr');
  return {
    k: 'av_' + k,
    pre: first ? function(){ return EXEC._api.ensure(T.data.classe); } : null,
    skip: function(){ return first ? false : !exGroups(k).length; },
    qFn: function(){
      var m = exMat(k), gs = exGroups(k);
      if(!gs.length) return 'Je n’arrive pas à charger le projet de planification du ' + T.data.classe + ' (réseau ?). Annule et réessaie dans un instant.';
      var list = gs.map(function(g, i){ return (i + 1) + '. ' + g.label; }).join('\n');
      return (first ? 'Maintenant, **matière par matière**, dis-moi ce que tu as déjà fait au **' + T.data.classe + '**, comme les cases à cocher de l’écran du point d’exécution.\n\n' : '') +
        'En **' + m.nom + '**, le projet compte **' + gs.length + ' ' + (gs.length > 1 ? m.units : m.unit) + '**. Touche **la dernière que tu as terminée** : je coche tout ce qui la précède (comme « jusqu’ici »).\n\n' + list +
        '\n\nPour cocher autrement, écris les numéros : « 1, 3, 5 » ou « 2-6 ». Ou touche « Rien fait » / « Tout fait ».';
    },
    chipsFn: function(){
      var gs = exGroups(k);
      return [ { l:'Rien fait', v:'rien' }, { l:'Tout fait', v:'tout' } ].concat(gs.slice(0, 40).map(function(g){ return { l:g.label, v:g.label }; }));
    },
    parse: function(q){ return exParse(k, q); },
    err: function(){ return exGroups(k).length ? 'Touche une ' + (exMat(k).unit) + ' ci-dessous, ou écris des numéros (exemple : « 1, 3, 5 » ou « 2-6 »), « rien » ou « tout ».' : 'Je n’arrive pas à charger le projet de planification (réseau ?). Annule et réessaie dans un instant.'; }
  };
}
function exAvLine(d, m, gs){
  var keys = d['av_' + m.k] || [], idx = [];
  gs.forEach(function(g, j){ if(keys.indexOf(g.key) >= 0) idx.push(j); });
  var contiguous = idx.length > 0 && idx.every(function(v, j){ return v === j; });
  return '   – ' + m.nom + ' : **' + idx.length + '** sur ' + gs.length + ' ' + (gs.length > 1 ? m.units : m.unit) + (idx.length && contiguous && idx.length < gs.length ? ' (jusqu’à **' + gs[idx.length - 1].label + '**)' : (idx.length && !contiguous ? ' (' + idx.map(function(v){ return v + 1; }).join(', ') + ')' : ''));
}
AUTO.pointExecution = {
  kind:'execution', label:'ton point d’exécution du programme', generic:true,
  ready: function(){ return !!(window.EXEC && EXEC._api); },
  intro: ' Je te demande ta classe, ton école, ta circonscription, puis **matière par matière** les unités, dossiers ou SA déjà faits (un bouton par élément, comme les cases de l’écran), puis je t’envoie le PDF (l’accès sera décompté et le PDF ira dans ton historique).',
  init: function(t, q){
    var X = EXEC._api; X.load();
    t.data.ecole = clean(X.state.id.ecole); t.data.circ = clean(X.state.id.circ);
    var c = classOf(q); if(c && X.CLASSES.indexOf(c) >= 0){ t.data.classe = c; t.pre = { classe:true }; }
  },
  steps: [
    { k:'classe', q:'Pour quelle classe est le point d’exécution ?', choices:CLASSES },
    { k:'ecole',  q:'Quel est le nom de ton école ?' },
    { k:'circ',   q:'Quelle est ta circonscription scolaire ?' }
  ].concat(EX_MATS.map(exSubjStep)),
  recap: function(){
    var d = T.data, X = EXEC._api, lines = [];
    X.MATS.forEach(function(m){ var gs = X.groups(d.classe, m); if(!gs.length) return; lines.push(exAvLine(d, m, gs)); });
    recapSay(['• Classe : **' + d.classe + '**', '• École : **' + d.ecole + '**', '• Circonscription : **' + d.circ + '**', '• Enseignant : **' + nameLabel() + '**', '• Programme exécuté :'].concat(lines), 'Si tout est bon, je prépare le PDF : **1 accès sera décompté**.');
  },
  run: async function(){
    var d = T.data, X = EXEC._api; X.load(); var snap = X.snap();
    busy(true);
    if(!(await gate('pointExecution'))) return;
    X.state.id.nom = accountName(); X.state.id.ecole = d.ecole; X.state.id.circ = d.circ; X.state.classe = d.classe;
    X.MATS.forEach(function(m){ X.setKeys(d.classe, m.k, d['av_' + m.k] || []); });
    var got = await capture(function(){ return EXEC.pdf(); });
    X.restore(snap);   // les cases cochées de l'enseignant dans l'écran habituel ne sont pas touchées
    await deliver(got, { feat:'pointExecution', kind:'execution', label:'Point d’exécution du programme — ' + d.classe, ref:'execution', classe:d.classe, gated:true });
  }
};

/* ---------------- Statistiques de classe (évaluation / fin du mois) ---------------- */
var EV_TYPES = ['Évaluation diagnostique','Évaluation formative','Évaluation sommative','Évaluation de séquence','Composition trimestrielle','Évaluation de fin de période'];
var SC_MOIS = ['Septembre','Octobre','Novembre','Décembre','Janvier','Février','Mars','Avril','Mai','Juin','Juillet'];
function isEv(){ return !!(T && T.data && T.data.kind === 'ev'); }
function pairErr(what){ return function(){ return 'Il me faut deux nombres : d’abord les **garçons**, puis les **filles** (exemple : 25 20). ' + what; }; }
function applyStats(){
  var d = T.data, S0 = SC._state, ev = d.kind === 'ev';
  SC.info('ecole', d.ecole); SC.info('circ', d.circ); SC.info('classe', d.classe); SC.info('directeur', d.directeur || ''); SC.info('enseignant', accountName());
  if(ev){
    S0.ev.type = d.type; S0.ev.seuil = String(d.seuil[0]); S0.ev.sur = String(d.seuil[1]);
    S0.ev.ins = [ String(d.ins[0]), String(d.ins[1]) ]; S0.ev.comp = [ String(d.comp[0]), String(d.comp[1]) ]; S0.ev.att = [ String(d.att[0]), String(d.att[1]) ];
  } else {
    S0.mo.mois = d.mois; S0.mo.dj = String(d.dj);
    S0.mo.ins = [ String(d.ins[0]), String(d.ins[1]) ]; S0.mo.abs = [ String(d.abs[0]), String(d.abs[1]) ];
  }
}
AUTO.statistiques = {
  kind:'stats', label:'tes statistiques de classe', generic:true,
  ready: function(){ return !!(window.SC && SC._snap); },
  intro: ' Je te demande les informations de la fiche (évaluation ou fin du mois), puis je t’envoie le PDF (l’accès sera décompté et le PDF ira dans ton historique).',
  init: function(t, q){
    SC._load(); var i = SC._state.info;
    t.data.ecole = clean(i.ecole); t.data.circ = clean(i.circ); t.data.directeur = clean(i.directeur);
    var c = classOf(q); if(c){ t.data.classe = c; t.pre = { classe:true }; } else t.data.classe = clean(i.classe);
    var low = norm(q); if(/mois|absen|presen/.test(low)){ t.data.kind = 'mo'; t.pre = t.pre || {}; t.pre.kind = true; } else if(/evalu|compo|seuil/.test(low)){ t.data.kind = 'ev'; t.pre = t.pre || {}; t.pre.kind = true; }
  },
  steps: [
    { k:'kind', q:'Quelle statistique veux-tu ? Celle de l’**évaluation** (inscrits, ont composé, ont atteint le seuil) ou celle de **fin du mois** (inscrits, absences, présence) ?', quick:['Évaluation','Fin du mois'],
      parse: function(q){ var t = norm(q); if(/evalu|compo|seuil/.test(t)) return 'ev'; if(/mois|absen|presen/.test(t)) return 'mo'; return null; },
      err: function(){ return 'Choisis **Évaluation** ou **Fin du mois**.'; } },
    { k:'ecole', q:'Quel est le nom de ton école ?' },
    { k:'circ',  q:'Quelle est ta circonscription scolaire ?' },
    { k:'classe', q:'Quelle est ta classe ?', choices:CLASSES },
    { k:'directeur', q:'Quel est le nom du directeur (ou de la directrice) ? Il s’écrit en bas à gauche de la fiche.', optional:true },
    { k:'type', q:'Quel type d’évaluation ?', quick:EV_TYPES, skip:function(){ return !isEv(); },
      parse: function(q){ var t = norm(q); var hit = EV_TYPES.filter(function(x){ return norm(x) === t; })[0]; if(hit) return hit;
        if(/diagnostic/.test(t)) return EV_TYPES[0]; if(/formativ/.test(t)) return EV_TYPES[1]; if(/sommativ/.test(t)) return EV_TYPES[2]; if(/sequence/.test(t)) return EV_TYPES[3]; if(/trimest|composition/.test(t)) return EV_TYPES[4]; if(/periode/.test(t)) return EV_TYPES[5]; return null; },
      err: function(){ return 'Choisis un type d’évaluation dans la liste ci-dessous.'; } },
    { k:'seuil', q:'Quel est le **seuil de réussite** ? Écris-le ainsi : « 10 sur 20 » (note minimale sur le total).', skip:function(){ return !isEv(); },
      parse: function(q){ var m = /(\d+)\D+(\d+)/.exec(String(q || '')); return (m && parseInt(m[2], 10) > 0) ? [ m[1], m[2] ] : null; },
      err: function(){ return 'Écris le seuil sous la forme « 10 sur 20 ».'; } },
    { k:'mois', q:'Pour quel mois ?', quick:SC_MOIS, skip:function(){ return isEv(); },
      parse: function(q){ var t = norm(q); return SC_MOIS.filter(function(m){ return t.indexOf(norm(m)) >= 0; })[0] || null; },
      err: function(){ return 'Choisis un mois dans la liste (de septembre à juillet).'; } },
    { k:'dj', q:'Combien de **demi-journées** de classe ce mois-ci ? (exemple : 36)', skip:function(){ return isEv(); },
      parse: function(q){ var m = /\d+/.exec(String(q || '')); return (m && parseInt(m[0], 10) > 0) ? parseInt(m[0], 10) : null; },
      err: function(){ return 'Écris un nombre de demi-journées (exemple : 36).'; } },
    { k:'ins', qFn: function(){ return 'Combien d’élèves **inscrits** ? Écris d’abord les **garçons**, puis les **filles** (exemple : 25 20).'; }, parse: pair, err: pairErr('Les inscrits :') },
    { k:'comp', q:'Combien ont **composé** ? Garçons puis filles (exemple : 24 19).', skip:function(){ return !isEv(); }, parse: pair, err: pairErr('Ceux qui ont composé :') },
    { k:'att',  q:'Combien ont **atteint le seuil** ? Garçons puis filles (exemple : 15 12).', skip:function(){ return !isEv(); }, parse: pair, err: pairErr('Ceux qui ont atteint le seuil :') },
    { k:'abs',  q:'Combien d’**absences** (en demi-journées) ? Garçons puis filles (exemple : 40 35).', skip:function(){ return isEv(); }, parse: pair, err: pairErr('Les absences :') }
  ],
  recap: function(){
    var d = T.data, ev = d.kind === 'ev', snap = (SC._load(), SC._snap()), err = '';
    try{ applyStats(); err = SC._validate(d.kind); }catch(e){ console.error(e); }
    try{ SC._restore(snap); }catch(e){}
    var lines = ['• Fiche : **' + (ev ? 'statistiques d’évaluation' : 'statistiques de fin du mois') + '**', '• École : **' + d.ecole + '**', '• Circonscription : **' + d.circ + '**', '• Classe : **' + d.classe + '**', '• Directeur : **' + (d.directeur || '—') + '**', '• Enseignant : **' + nameLabel() + '**'];
    if(ev) lines.push('• ' + d.type + ' — seuil **' + d.seuil[0] + ' sur ' + d.seuil[1] + '**', '• Inscrits : **' + d.ins[0] + ' G / ' + d.ins[1] + ' F**', '• Ont composé : **' + d.comp[0] + ' G / ' + d.comp[1] + ' F**', '• Ont atteint le seuil : **' + d.att[0] + ' G / ' + d.att[1] + ' F**');
    else lines.push('• Mois : **' + d.mois + '** — **' + d.dj + '** demi-journées', '• Inscrits : **' + d.ins[0] + ' G / ' + d.ins[1] + ' F**', '• Absences : **' + d.abs[0] + ' G / ' + d.abs[1] + ' F**');
    if(err){ say(lines.join('\n') + '\n\n⚠️ ' + err + '\nCorrige en recommençant.', { chips:[ { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return; }
    recapSay(lines, 'Les pourcentages sont calculés par l’application. Si tout est bon, je prépare le PDF : **1 accès sera décompté**.');
  },
  run: async function(){
    var d = T.data; SC._load(); var snap = SC._snap();
    busy(true);
    if(!(await gate('statistiques'))) return;
    applyStats();
    var got = await capture(function(){ return SC.pdf(d.kind); });
    try{ SC._restore(snap); }catch(e){}
    await deliver(got, { feat:'statistiques', kind:'stats', label:(d.kind === 'ev' ? 'Statistiques d’évaluation' : 'Statistiques mensuelles') + ' — ' + d.classe, ref:'stats-' + d.kind, classe:d.classe, gated:true });
  }
};

/* ---------------- Planification mensuelle ---------------- */
function loadPlanData(c){
  return new Promise(function(res){
    var ok = function(){ return !!(window.PLANIF_DATA && window.PLANIF_DATA[c]); };
    if(ok()) return res(true);
    if(typeof MP_FILES === 'undefined' || !MP_FILES[c]) return res(false);
    var old = document.getElementById('planif-data-' + c), n = 0;
    if(old){ var t = setInterval(function(){ n++; if(ok()){ clearInterval(t); res(true); } else if(n > 60){ clearInterval(t); res(false); } }, 200); return; }
    var sc = document.createElement('script'); sc.id = 'planif-data-' + c; sc.src = MP_FILES[c];
    sc.onload = function(){ res(ok()); }; sc.onerror = function(){ sc.remove(); res(false); };
    document.head.appendChild(sc);
  });
}
function planMonthIndex(q){ var t = norm(q); for(var j = 0; j < MP_MONTH_ORDER.length; j++){ var i = MP_MONTH_ORDER[j]; if(t.indexOf(norm(MP_MONTHS[i])) >= 0) return i; } return null; }
/* Matières de la planification : où en est l'enseignant dans chacune (comme le menu « Dossier / SA » de l'écran de planification). */
function planSubjApplies(sj, c){
  try{
    if(!sj || sj.k === 'fr') return false;
    if(sj.only && [].concat(sj.only).indexOf(c) < 0) return false;
    return mpGroups(sj.k, c).length > 0;
  }catch(e){ return false; }
}
function planSubjOf(k){ try{ return MP_SUBJ.filter(function(x){ return x.k === k; })[0] || null; }catch(e){ return null; } }   // lu au moment de la question (MP_SUBJ vient de index.html)
function planGroupChips(k){   // un bouton par Dossier / SA, comme la liste déroulante de l'écran de planification
  var gs = []; try{ gs = mpGroups(k, T.data.classe); }catch(e){}
  return gs.slice(0, 40).map(function(g){ return { l: mpGroupLabel(k, g), v: mpGroupLabel(k, g) }; });
}
function planSubjStep(k){
  var key = 'g_' + k, unit = function(){ var sj = planSubjOf(k); return sj && sj.grp === 'D' ? 'Dossier' : 'SA'; };
  var base = function(){ return [ { l:'Comme le projet', v:'projet' }, { l:'Comme le projet pour les matières restantes', v:'reste' } ]; };
  return {
    k: key,
    skip: function(){ return !!(T && T.data && (T.data.rest || !planSubjApplies(planSubjOf(k), T.data.classe))); },
    qFn: function(){
      var sj = planSubjOf(k);
      return 'En **' + sj.name + '**, à quel **' + unit() + '** commences-tu ce mois-ci ? Touche-le ci-dessous. Je prends ensuite les séquences à la suite, semaine après semaine (' + (sj.limit || 1) + ' par semaine).';
    },
    chipsFn: function(){ return planGroupChips(k).concat(base()); },
    parse: function(q){
      var t = norm(q);
      if(/^(reste|toutes|tout|les autres)\b|restantes?|autres/.test(t) && /projet|comme|pareil|reste/.test(t)){ T.data.rest = true; return 'projet'; }
      if(/^(projet|comme le projet|pareil|automatique|auto|idem|passer)/.test(t)) return 'projet';
      var gs = mpGroups(k, T.data.classe), i;
      for(i = 0; i < gs.length; i++){ if(norm(mpGroupLabel(k, gs[i])) === t || norm(gs[i]) === t) return gs[i]; }   // bouton touché
      var hit = gs.filter(function(g){ return norm(mpGroupLabel(k, g)).indexOf(t) >= 0; });
      if(t && hit.length === 1) return hit[0];
      var m = /^\s*(?:dossier|sa|d)?\s*(\d+)\s*$/i.exec(String(q || ''));
      if(m){ var n = parseInt(m[1], 10); var byNum = gs.filter(function(g){ return g === 'D' + n || g === 'SA' + n || g.indexOf('SA' + n + ' ') === 0; }); if(byNum.length === 1) return byNum[0]; if(n >= 1 && n <= gs.length) return gs[n - 1]; }
      return null;
    },
    err: function(){ return 'Touche le **' + unit() + '** voulu ci-dessous (ou « Comme le projet »).'; }
  };
}
AUTO.planification = {
  kind:'planification', label:'ta planification mensuelle', generic:true,
  ready: function(){ return typeof mpLoad === 'function' && typeof mpDoDownloadPdf === 'function' && typeof MP_FILES !== 'undefined'; },
  intro: ' Je te propose des **boutons** : ta classe, le mois, le nombre de semaines, l’unité du projet où tu commences en Français, puis **matière par matière** le Dossier ou la SA où tu en es (comme dans l’écran de planification). Je remplis chaque semaine du mois à partir du **projet de planification** et je t’envoie le PDF (l’accès sera décompté et le PDF ira dans ton historique). Ta planification enregistrée dans l’écran habituel n’est pas modifiée.',
  init: function(t, q){
    t.data.ecole = clean(mpLoad().ecole || '');
    var c = classOf(q); if(c && MP_FILES[c]){ t.data.classe = c; t.pre = { classe:true }; }
  },
  steps: [
    { k:'classe', q:'Pour quelle classe est la planification ? (CE1 à CM2)', choices:['CE1','CE2','CM1','CM2'] },
    { k:'ecole',  q:'Quel est le nom de ton école ?' },
    { k:'mois',   q:'Pour quel **mois** ?', chipsFn: function(){ return MP_MONTH_ORDER.map(function(i){ return { l:MP_MONTHS[i], v:MP_MONTHS[i] }; }); },
      parse: planMonthIndex, err: function(){ return 'Je n’ai pas reconnu le mois. Choisis-en un ci-dessous.'; } },
    { k:'nbsem',
      qFn: function(){ var k = mpWeeksOf(mpMonthYear(T.data.mois), T.data.mois).length; return '**' + MP_MONTHS[T.data.mois] + '** compte **' + k + ' semaine' + (k > 1 ? 's' : '') + '** de classe (du lundi au vendredi). Pour combien de semaines veux-tu la planification ?'; },
      chipsFn: function(){ var k = mpWeeksOf(mpMonthYear(T.data.mois), T.data.mois).length, out = []; for(var n = k; n >= 1; n--) out.push({ l: n + ' semaine' + (n > 1 ? 's' : '') + (n === k ? ' (tout le mois)' : ''), v:String(n) }); return out; },
      parse: function(q){ var k = mpWeeksOf(mpMonthYear(T.data.mois), T.data.mois).length, m = /\d+/.exec(String(q || '')); if(!m) return null; var n = parseInt(m[0], 10); return (n >= 1 && n <= k) ? n : null; },
      err: function(){ return 'Choisis le nombre de semaines ci-dessous.'; } },
    { k:'debut',
      pre: function(){ return loadPlanData(T.data.classe); },
      qFn: function(){
        var c = T.data.classe, d = window.PLANIF_DATA && window.PLANIF_DATA[c];
        if(!d) return 'Je n’arrive pas à charger le projet de planification du ' + c + ' (réseau ?). Annule et réessaie dans un instant.';
        return 'Le projet de planification du **' + c + '** compte **' + d.length + ' semaines**. Touche l’**unité du projet** où tu commences ce mois-ci en **Français**. Les semaines suivantes du mois reprennent les unités suivantes. Ensuite, je te demanderai où tu en es dans **chaque autre matière**.';
      },
      chipsFn: function(){ var d = window.PLANIF_DATA && window.PLANIF_DATA[T.data.classe] || []; return d.map(function(o, i){ return { l: o.t || String(i + 1), v: o.t || String(i + 1) }; }); },
      parse: function(q){
        var d = window.PLANIF_DATA && window.PLANIF_DATA[T.data.classe]; if(!d) return null;
        var t = norm(q), i;
        for(i = 0; i < d.length; i++){ if(norm(d[i].t || '') === t) return i; }   // bouton touché (ex. « U1·S2 »)
        var m = /^\s*\d+\s*$/.exec(String(q || '')); if(!m) return null;
        var n = parseInt(m[0], 10); return (n >= 1 && n <= d.length) ? n - 1 : null;
      },
      err: function(){ return 'Touche une unité du projet ci-dessous.'; } }
  ].concat(['math','est','morale','civisme','histoire','geographie','lm_cult','eps','ea'].map(planSubjStep)),
  recap: function(){
    var d = T.data, data = window.PLANIF_DATA && window.PLANIF_DATA[d.classe] || [], yr = mpMonthYear(d.mois), k = d.nbsem || mpWeeksOf(yr, d.mois).length, lines = [];
    for(var w = 0; w < k; w++){ var o = data[d.debut + w]; lines.push('   – Semaine ' + (w + 1) + ' du mois ← semaine **' + (d.debut + w + 1) + '** du projet' + (o ? (o.m ? ' (' + o.m + ')' : '') : ' (fin du projet : case vide)')); }
    var subj = [];
    MP_SUBJ.forEach(function(sj){
      if(sj.k === 'fr' || !planSubjApplies(sj, d.classe)) return;
      var g = d['g_' + sj.k];
      subj.push('   – ' + sj.name + ' : ' + (g && g !== 'projet' ? '**' + mpGroupLabel(sj.k, g) + '** (puis les séquences suivantes, semaine après semaine)' : 'comme le projet (semaine **' + (d.debut + 1) + '**)'));
    });
    recapSay(['• Classe : **' + d.classe + '**', '• École : **' + d.ecole + '**', '• Mois : **' + MP_MONTHS[d.mois] + ' ' + yr + '** (' + k + ' semaine' + (k > 1 ? 's' : '') + ')', '• Titulaire : **' + nameLabel() + '**', '• Français, semaine par semaine :'].concat(lines, ['• Où tu en es dans les autres matières :'], subj), 'Si tout est bon, je prépare le PDF : **1 accès sera décompté**.');
  },
  run: async function(){
    var d = T.data, c = d.classe, nm = accountName();
    var snap = JSON.stringify(mpLoad());   // la planification de l'enseignant est sauvegardée puis remise telle quelle
    busy(true);
    if(!(await loadPlanData(c))){ busy(false); T.phase = 'recap'; say('Je n’arrive pas à charger le projet de planification (réseau ?). Aucun accès n’a été décompté.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); return; }
    if(!(await gate('planification'))) return;
    var p = mpLoad();
    p.cours = c; p.ecole = d.ecole; p.titulaire = nm; p.mi = d.mois; p.yr = mpMonthYear(d.mois); p.mois = mpMonthLabel(p.mi, p.yr);
    p.cells = {}; p.src = {}; p.sel = {};
    var data = mpData(c), weeks = Math.min(d.nbsem || 99, mpWeeksOf(p.yr, p.mi).length);
    for(var w = 0; w < weeks; w++){
      var pi = d.debut + w; if(pi >= data.length) break;
      MP_SUBJ.forEach(function(sj){
        if(sj.only && [].concat(sj.only).indexOf(c) < 0) return;
        if(sj.k === 'fr'){ mpSrc(w, 'fr').push(pi); mpApply(w, 'fr'); return; }
        var lim = mpLimit(sj), ents, g0 = d['g_' + sj.k];
        if(g0 && g0 !== 'projet'){   // l'enseignant a choisi son Dossier / SA de départ pour cette matière : séquences à la suite, semaine après semaine
          var allE = mpEntries(sj.k), ge = mpGroupEntries(sj.k, g0), at = ge[0] ? allE.map(function(e){ return e.id; }).indexOf(ge[0].id) : -1;
          ents = at >= 0 ? allE.slice(at + w * (lim || 1), at + (w + 1) * (lim || 1)) : [];
        } else {
          ents = mpEntries(sj.k).filter(function(e){ return e.id.indexOf(pi + ':') === 0; });
          if(lim) ents = ents.slice(0, lim);
        }
        var s = mpSel(w, sj.k); s.ids = ents.map(function(e){ return e.id; }); s.g = ents[0] ? (mpEntGroups(sj, ents[0])[0] || '') : '';
        mpApplySeq(w, sj.k);
      });
    }
    var got = await capture(function(){ return mpDoDownloadPdf(); });
    try{ var o = JSON.parse(snap); o.ecole = d.ecole; o.titulaire = nm; mpPlan = Object.assign(mpFresh(), o); mpSave(); }catch(e){ console.error(e); }
    await deliver(got, { feat:'planification', kind:'planification', label:'Planification mensuelle — ' + MP_MONTHS[d.mois] + ' ' + mpMonthYear(d.mois) + ' · ' + c, ref:'planification', classe:c, gated:true });
  }
};

/* ---------------- Démarches pédagogiques (téléchargement) ---------------- */
function demKeys(){ var out = []; try{ demAvailableGroups().forEach(function(g){ g.keys.forEach(function(k){ out.push(k); }); }); }catch(e){} return out; }
AUTO.demarchesDl = {
  gated:false, kind:'demarche', label:'ta démarche pédagogique en PDF', generic:true,
  ready: function(){ return typeof downloadDemarches === 'function' && typeof demAvailableGroups === 'function'; },
  intro: ' Je te demande quelle démarche tu veux, puis je t’envoie le PDF avec ton nom. Les règles d’accès aux démarches de ton compte s’appliquent (le décompte se fait au téléchargement).',
  init: function(t, q){ var w = AUTO.demarchesDl.steps[0].resolve(q); if(w && w !== 'all'){ t.data.which = w; t.pre = { which:true }; } },
  steps: [
    { k:'which', q:'Quelle **démarche** veux-tu ? Écris la matière (exemple : Grammaire, EPS, Mathématiques) ou touche **Toutes les démarches**.',
      noMatch:'Je n’ai pas trouvé cette démarche. Choisis-en une ci-dessous, ou écris le nom de la matière.',
      chipsFn: function(q){ var keys = demKeys(); if(q) keys = ranked(keys, q, demLabel); return [ { l:'Toutes les démarches', v:'Toutes les démarches' } ].concat(keys.slice(0, 22).map(function(k){ return { l:demLabel(k), v:demLabel(k) }; })); },
      resolve: function(q){
        var t = norm(q); if(!t) return null;
        if(/\b(toutes?|tous|ensemble|recueil)\b/.test(t)) return 'all';
        var keys = demKeys(), ex = keys.filter(function(k){ return norm(demLabel(k)) === t; })[0]; if(ex) return ex;
        var c = ranked(keys, q, demLabel); return c.length === 1 ? c[0] : null;
      } }
  ],
  recap: function(){
    var w = T.data.which;
    recapSay(['• Démarche : **' + (w === 'all' ? 'toutes les démarches (recueil avec page de garde)' : demLabel(w)) + '**', '• Nom sur le PDF : **' + nameLabel() + '**'], 'Si tout est bon, je prépare le PDF.');
  },
  run: async function(){
    var w = T.data.which; busy(true);
    var got = await capture(function(){ return downloadDemarches(w); });
    await deliver(got, { feat:'demarchesDl', kind:'demarche', label: w === 'all' ? 'Toutes les démarches pédagogiques' : 'Démarche — ' + ((ALL_MATIERES[w] && ALL_MATIERES[w].label) || demLabel(w) || w), ref:w, gated:false,
      fail:'Je n’ai pas pu créer ce PDF. Si une fenêtre de paiement ou d’abonnement s’est ouverte, termine-la puis redemande-moi la démarche ; sinon, réessaie.' });
  }
};

/* ---------------- Résumés de cours (téléchargement à l'unité) ---------------- */
function resumesOf(classe, matiere){
  var hid = (typeof resumesHiddenMatieres !== 'undefined' && resumesHiddenMatieres) || [];
  var l = (Array.isArray(resumesCache) ? resumesCache : []).filter(function(r){ return r.classe === classe && hid.indexOf(classe + '::' + r.matiere) < 0 && (!matiere || r.matiere === matiere); });
  try{ return sortResumes(l); }catch(e){ return l; }
}
AUTO.resumesDl = {
  gated:false, kind:'resume', label:'ton résumé de cours en PDF', generic:true,
  ready: function(){ return typeof exportResumePdfCore === 'function' && typeof ensureResumesLoaded === 'function' && typeof consumeResumeDownloadQuota === 'function'; },
  intro: ' Je te demande la classe, la matière et la leçon, puis je t’envoie le résumé en PDF avec ton nom. Les règles de téléchargement des résumés de ton compte s’appliquent (le décompte se fait au téléchargement).',
  init: function(t, q){ var c = classOf(q); if(c){ t.data.classe = c; t.pre = { classe:true }; } },
  steps: [
    { k:'classe', q:'Pour quelle classe est le résumé ?', choices:CLASSES },
    { k:'matiere', q:'Dans quelle **matière** ? Choisis ci-dessous ou écris son nom.',
      noMatch:'Je n’ai pas trouvé cette matière dans les résumés de cette classe. Choisis-en une ci-dessous.',
      pre: function(){ return ensureResumesLoaded(); },
      chipsFn: function(q){ var l = resumesOf(T.data.classe), seen = {}, ms = []; l.forEach(function(r){ if(!seen[r.matiere]){ seen[r.matiere] = 1; ms.push(r.matiere); } }); if(q) ms = ranked(ms, q, function(x){ return x; }); return ms.slice(0, 20).map(function(m){ return { l:m, v:m }; }); },
      resolve: function(q){ var l = resumesOf(T.data.classe), seen = {}, ms = []; l.forEach(function(r){ if(!seen[r.matiere]){ seen[r.matiere] = 1; ms.push(r.matiere); } });
        var t = norm(q), ex = ms.filter(function(m){ return norm(m) === t; })[0]; if(ex) return ex; var c = ranked(ms, q, function(x){ return x; }); return c.length === 1 ? c[0] : null; } },
    { k:'rid', q:'Quelle **leçon** ? Touche un résumé ci-dessous, ou écris quelques mots de son titre.',
      noMatch:'Je n’ai pas trouvé de résumé avec ces mots. Touche un titre ci-dessous ou essaie d’autres mots.',
      chipsFn: function(q){ var l = resumesOf(T.data.classe, T.data.matiere); if(q) l = ranked(l, q, function(r){ return r.titre; }); return l.slice(0, 14).map(function(r){ return { l:r.titre, v:'id:' + r.id }; }); },
      resolve: function(q){
        var l = resumesOf(T.data.classe, T.data.matiere), m = /^id:(.+)$/.exec(String(q || '').trim());
        if(m){ var h = l.filter(function(r){ return r.id === m[1]; })[0]; return h ? h.id : null; }
        var t = norm(q), ex = l.filter(function(r){ return norm(r.titre) === t; })[0]; if(ex) return ex.id;
        var c = ranked(l, q, function(r){ return r.titre; }); return c.length === 1 ? c[0].id : null; } }
  ],
  recap: function(){
    var d = T.data, r = (resumesCache || []).filter(function(x){ return x.id === d.rid; })[0];
    recapSay(['• Classe : **' + d.classe + '**', '• Matière : **' + d.matiere + '**', '• Résumé : **' + (r ? r.titre : '') + '**', '• Nom sur le PDF : **' + nameLabel() + '**'], 'Si tout est bon, je prépare le PDF.');
  },
  run: async function(){
    var d = T.data, id = d.rid, r = (resumesCache || []).filter(function(x){ return x.id === id; })[0]; busy(true);
    if(!r || typeof html2pdf === 'undefined'){ busy(false); T.phase = 'recap'; say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucun accès n’a été décompté : réessaie dans un instant.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); return; }
    var q = null; try{ q = await consumeResumeDownloadQuota(id); }catch(e){ q = { ok:false, reason:'network' }; }
    if(!q || !q.ok){
      busy(false);
      if(q && q.reason === 'paid_only'){
        T = null; syncInput();
        say('Ce résumé fait partie d’une matière à acheter (tes téléchargements gratuits sont épuisés). Je t’ouvre l’achat de la matière **' + (q.matiere || d.matiere) + '** (' + (q.classe || d.classe) + ').');
        try{ startResumeBundlePurchase(q.classe || d.classe, q.matiere || d.matiere, 'matiere'); }catch(e){ console.error(e); }
        return;
      }
      T.phase = 'recap';
      say(q && q.reason === 'limit' ? 'Tu as atteint la limite de téléchargements gratuits de résumés pour cette semaine. Réessaie plus tard ou achète la matière.' : 'Je n’arrive pas à vérifier ton quota de téléchargement (réseau ?). Aucun téléchargement n’a été décompté.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
      return;
    }
    var got = await capture(async function(){
      var okName = await ensureResumeTeacherName(); if(!okName) return;
      try{ dlProgressStart('Création du résumé en PDF', 'Mise en page du résumé…'); }catch(e){}
      await exportResumePdfCore(id);
    });
    await deliver(got, { feat:'resumesDl', kind:'resume', label:'Résumé — ' + (r.titre || 'leçon') + (r.classe ? ' (' + r.classe + ')' : ''), ref:'resume:' + id, classe:r.classe || d.classe, gated:false,
      fail:'Je n’ai pas réussi à créer le PDF de ce résumé. Le téléchargement a peut-être déjà été compté : réessaie dans un instant.' });
  }
};

/* ---------------- Ressources didactiques (téléchargement) ---------------- */
function resGroups(){ var g = window.RESOURCE_GROUPS || {}; return Object.keys(g).map(function(k){ return { key:k, label:g[k].label || k }; }); }
function resItems(group){ return getResourcesCatalog().filter(function(r){ return !group || r.group === group; }); }
function resLabel(r){ return r.title + (r.niveau ? ' — ' + r.niveau : ''); }
/* « Je veux le calcul mental CE2 » : le type et le niveau cités dans la phrase sont repris, Mr KINVOS ne les redemande pas. */
function resParse(q){
  var out = {}, t = ' ' + norm(q) + ' ';
  if(!t.trim()) return out;
  var gs = resGroups().filter(function(g){ var gl = norm(g.label), gk = norm(g.key); return t.indexOf(' ' + gl + ' ') >= 0 || t.indexOf(' ' + gk + ' ') >= 0; });
  if(gs.length !== 1) return out;
  out.group = gs[0].key;
  var cl = classOf(q), items = resItems(out.group), pick = null;
  if(cl){
    var ex = items.filter(function(r){ return norm(r.niveau) === norm(cl); });
    if(ex.length === 1) pick = ex[0];
    else if(!ex.length){ var inc = items.filter(function(r){ return (r.classes || []).indexOf(cl) >= 0; }); if(inc.length === 1) pick = inc[0]; }
  }
  if(pick) out.res = pick.id;
  return out;
}
function startResSame(group){
  var A = AUTO.ressourcesDl;
  if(!A.ready()){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  T = { feat:'ressourcesDl', i:0, phase:'ask', data:{ group:group }, pre:{ group:true }, preList:null };
  say('D’accord' + hi() + ', un autre niveau du même type de ressource.');
  var st = A.steps; while(T.i < st.length && stepSkipped(st[T.i])) T.i++;
  if(T.i >= st.length){ T.phase = 'recap'; recap(); } else askStep();
}
/* Téléchargement offert déjà utilisé : le paiement se fait ici même (même fonction que l'écran), au lieu de renvoyer vers les formules. */
function resPayOffer(id){
  var r = getResourcesCatalog().filter(function(x){ return x.id === id; })[0];
  T = null; syncInput(); RES_PAY = id;
  say('Ton téléchargement offert est déjà utilisé : **' + (r ? resLabel(r) : 'cette ressource') + '** est **payante** (un document : ' + RESOURCE_PRICE_LABEL_ONE + ' · tous les niveaux du même type : ' + RESOURCE_PRICE_LABEL_GROUP + '). Je peux lancer le paiement sécurisé ici même.',
    { chips:[ { l:'💳 Ce document — ' + RESOURCE_PRICE_LABEL_ONE, a:'rp:one' }, { l:'💳 Tous les niveaux — ' + RESOURCE_PRICE_LABEL_GROUP, a:'rp:group' }, { l:'Annuler', a:'cancel' } ] });
}
var RES_PAY = null;
function startResPay(scope){
  var id = RES_PAY, r = id && getResourcesCatalog().filter(function(x){ return x.id === id; })[0];
  if(!r){ say('Je ne retrouve plus cette ressource. Redemande-la moi.', { chips:[ { l:'📚 Télécharger une ressource', a:'again:ressourcesDl' } ] }); return; }
  var A = AUTO.paiement;
  if(!A.ready()){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  T = { feat:'paiement', i:0, phase:'ask', data:{}, pre:{}, preList:null };
  try{ A.init(T, ''); }catch(e){ console.error(e); }
  T.data.quoi = 'ressources'; T.data.group = r.group; T.data.rscope = scope === 'group' ? 'group' : 'resource'; T.data.res = id;
  T.pre.quoi = T.pre.group = T.pre.rscope = T.pre.res = true;
  say('D’accord' + hi() + ', je m’occupe **de l’achat de la ressource**. Je te montre le prix, puis j’ouvre le paiement sécurisé (FedaPay, Mobile Money).');
  var st = A.steps; while(T.i < st.length && stepSkipped(st[T.i])) T.i++;
  if(T.i >= st.length){ T.phase = 'recap'; recap(); } else askStep();
}
AUTO.ressourcesDl = {
  gated:false, kind:'ressource', label:'ta ressource didactique en PDF', generic:true,
  ready: function(){ return typeof getResourcesCatalog === 'function' && typeof claimResourceDownload === 'function' && typeof stampResourcePdf === 'function'; },
  intro: ' Je te demande le type de ressource puis le niveau, et je t’envoie le PDF avec ton nom. Les règles de téléchargement des ressources de ton compte s’appliquent (le décompte se fait au téléchargement).',
  init: function(t, q){ try{ var p = resParse(q); if(p.group){ t.data.group = p.group; t.pre.group = true; } if(p.res){ t.data.res = p.res; t.pre.res = true; } }catch(e){ console.error(e); } },
  steps: [
    { k:'group', q:'Quel **type de ressource** ? Choisis ci-dessous ou écris son nom.',
      noMatch:'Je n’ai pas trouvé ce type de ressource. Choisis-en un ci-dessous.',
      pre: function(){ return (typeof loadCustomResources === 'function') ? loadCustomResources() : true; },
      chipsFn: function(){ return resGroups().map(function(g){ return { l:g.label, v:g.label }; }); },
      resolve: function(q){ var gs = resGroups(), t = norm(q), ex = gs.filter(function(g){ return norm(g.label) === t || g.key === t; })[0]; if(ex) return ex.key; var c = ranked(gs, q, function(g){ return g.label; }); return c.length === 1 ? c[0].key : null; } },
    { k:'res', q:'Quel **niveau** ? Touche un document ci-dessous ou écris quelques mots.',
      noMatch:'Je n’ai pas trouvé ce document. Touche un titre ci-dessous.',
      chipsFn: function(q){ var l = resItems(T.data.group); if(q) l = ranked(l, q, resLabel); return l.slice(0, 16).map(function(r){ return { l:resLabel(r), v:'id:' + r.id }; }); },
      resolve: function(q){ var l = resItems(T.data.group), m = /^id:(.+)$/.exec(String(q || '').trim());
        if(m){ var h = l.filter(function(r){ return r.id === m[1]; })[0]; return h ? h.id : null; }
        var t = norm(q), ex = l.filter(function(r){ return norm(resLabel(r)) === t; })[0]; if(ex) return ex.id; var c = ranked(l, q, resLabel); return c.length === 1 ? c[0].id : null; } }
  ],
  recap: function(){
    var r = getResourcesCatalog().filter(function(x){ return x.id === T.data.res; })[0];
    recapSay(['• Ressource : **' + (r ? resLabel(r) : T.data.res) + '**', '• Nom sur le PDF : **' + nameLabel() + '**'], 'Si tout est bon, je prépare le PDF.');
  },
  run: async function(){
    var id = T.data.res, nm = accountName(), cr = getResourcesCatalog().filter(function(x){ return x.id === id; })[0]; busy(true);
    var claim; try{ claim = await claimResourceDownload(id); }catch(e){ claim = { ok:false }; }
    if(!claim || !claim.ok){
      busy(false);
      if(claim && claim.reason === 'payment_required'){ T = null; syncInput(); resPayOffer(id); return; }
      T.phase = 'recap'; say('Je n’arrive pas à vérifier ton téléchargement (réseau ?). Rien n’a été décompté.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); return;
    }
    var got = null;
    try{
      var idn = dlIdentity();
      var pr = await fetch('/api/get-resource-pdf?id=' + encodeURIComponent(id) + '&phone=' + encodeURIComponent(idn.phone) + '&code=' + encodeURIComponent(idn.code) + '&deviceId=' + encodeURIComponent(idn.deviceId));
      if(pr.status === 402){ busy(false); resPayOffer(id); return; }
      if(!pr.ok) throw new Error('indisponible');
      var base = await pr.arrayBuffer(), out = base, rmeta = null;
      try{ var mr = await fetch('/api/get-resource-meta?id=' + encodeURIComponent(id)); if(mr.ok) rmeta = await mr.json(); }catch(e){}
      out = await stampResourcePdf(base, rmeta || {}, nm, { watermark: !(isOwnerAccount() && !downloadNameToStamp()) });
      var fname = ((cr && cr.custom ? cr.title.replace(/[\\/:*?"<>|]+/g, ' ').trim() : '') || id) + '.pdf';
      got = { blob: new Blob([out], { type:'application/pdf' }), filename: fname };
    }catch(e){ console.error(e); }
    await deliver(got, { feat:'ressourcesDl', kind:'ressource', label:(cr && cr.title) || id, ref:id, classe:'', gated:false, chips:(cr && cr.group && !cr.custom) ? [ { l:'📚 Un autre niveau', a:'res-same:' + cr.group } ] : [],
      fail:'Je n’ai pas réussi à récupérer ce document (il n’est peut-être pas encore disponible). Réessaie dans un instant.' });
  }
};

/* ---------------- Fiches prêtes dans Mr KINVOS : COMPTE PROPRIÉTAIRE UNIQUEMENT (11/12/2026) ---------------- */
/* Même téléchargement que l'écran « Fiches prêtes » (downloadReadyFiche) : gratuit pour le propriétaire, aucun décompte, filigrane selon son profil. */
function isOwnerNow(){ try{ return (typeof isOwnerAccount === 'function') && isOwnerAccount(); }catch(e){ return false; } }
function pretesWordForced(classe){ try{ return READY_WORD_ONLY_CLASSES.indexOf(classe) >= 0; }catch(e){ return false; } }
function startPretesSame(classe){
  var A = AUTO.pretes;
  if(!isOwnerNow() || !A.ready()){ say('Cette tâche n’est pas disponible.'); return; }
  T = { feat:'pretes', i:0, phase:'ask', data:{ pclasse:classe }, pre:{ pclasse:true }, preList:null };
  say('D’accord' + hi() + ', une autre matière de la classe **' + classe + '**.');
  var st = A.steps; while(T.i < st.length && stepSkipped(st[T.i])) T.i++;
  if(T.i >= st.length){ T.phase = 'recap'; recap(); } else askStep();
}
AUTO.pretes = {
  gated:false, kind:'fiche-prete', label:'tes fiches prêtes', generic:true, owner:true,
  ready: function(){ return isOwnerNow() && typeof downloadReadyFiche === 'function' && typeof loadReadyFichesData === 'function' && typeof READY_CLASSES !== 'undefined'; },
  intro: ' Je te demande la classe, la matière et le format, puis je t’envoie le document. C’est gratuit et sans décompte pour le compte propriétaire.',
  init: function(){},
  steps: [
    { k:'pclasse', q:'Pour quelle **classe** ?',
      pre: function(){ return Promise.all([ loadReadyFichesData(), loadReadyDocxList() ].map(function(p){ return Promise.resolve(p).catch(function(){}); })); },
      noMatch:'Choisis la classe ci-dessous.',
      chipsFn: function(){ return READY_CLASSES.filter(function(c){ return readyKeys(c.key).length; }).map(function(c){ return { l:c.label, v:c.key }; }); },
      resolve: function(q){ var t = norm(q), ex = READY_CLASSES.filter(function(c){ return norm(c.key) === t || norm(c.label) === t; })[0]; return (ex && readyKeys(ex.key).length) ? ex.key : null; } },
    { k:'pmat', q:'Quelle **matière** ?',
      noMatch:'Je n’ai pas trouvé cette matière. Choisis ci-dessous.',
      chipsFn: function(q){ var c = T.data.pclasse, ks = readyKeys(c); if(q) ks = ranked(ks, q, function(k){ return readyMatLabel(c, k); }); return ks.slice(0, 18).map(function(k){ return { l:readyMatLabel(c, k), v:'k:' + k }; }); },
      resolve: function(q){
        var c = T.data.pclasse, ks = readyKeys(c), s = String(q || '').trim(), t = norm(q), m = /^k:(.+)$/.exec(s);
        if(m) return ks.indexOf(m[1]) >= 0 ? m[1] : null;
        var ex = ks.filter(function(k){ return norm(readyMatLabel(c, k)) === t; })[0]; if(ex) return ex;
        var r = ranked(ks, q, function(k){ return readyMatLabel(c, k); }); return r.length === 1 ? r[0] : null; } },
    { k:'pformat', skip: function(){ return pretesWordForced(T.data.pclasse) || !readyWordOk(T.data.pclasse, T.data.pmat); }, q:'Dans quel **format** ?',
      noMatch:'Choisis PDF ou Word.',
      chipsFn: function(){ return [ { l:'PDF', v:'pdf' }, { l:'Word (.docx)', v:'word' } ]; },
      resolve: function(q){ var t = norm(q); return /word|docx/.test(t) ? 'word' : /pdf/.test(t) ? 'pdf' : null; } }
  ],
  recap: function(){
    var d = T.data, wf = pretesWordForced(d.pclasse) ? 'word' : (d.pformat || 'pdf');
    recapSay(['• Classe : **' + d.pclasse + '**', '• Matière : **' + readyMatLabel(d.pclasse, d.pmat) + '**', '• Format : **' + (wf === 'word' ? 'Word (.docx)' : 'PDF') + '**', '• Nom sur le document : **' + (nameLabel() || 'ton nom de profil') + '**' + (OWNER_NAME !== null ? ' (nom choisi)' : '')], 'Si tout est bon, je prépare le document (gratuit, compte propriétaire). Touche « Autre nom » pour mettre un autre nom.');
  },
  run: async function(){
    var d = T.data, classe = d.pclasse, key = d.pmat;
    if(!isOwnerNow()){ T = null; syncInput(); busy(false); say('Cette tâche est réservée au compte propriétaire.'); return; }
    busy(true);
    var prevFmt = null, prevName = '';
    try{ prevFmt = readyFormat; prevName = readyTeacherName; readyTeacherName = (OWNER_NAME !== null) ? OWNER_NAME : ''; if(d.pformat) readyFormat = d.pformat; }catch(e){}
    var cf = await captureFull(function(){ return downloadReadyFiche(classe, key, { batch:true }); }), got = cf.got;
    try{ if(prevFmt) readyFormat = prevFmt; readyTeacherName = prevName; }catch(e){}
    await deliver(got, { feat:'pretes', kind:'fiche-prete', label:readyMatLabel(classe, key) + ' ' + classe, ref:classe + '/' + key, classe:classe, gated:false, nolog:true,
      chips:[ { l:'📦 Une autre matière', a:'pretes-same:' + classe } ],
      fail: cf.alerts.length ? '⚠️ ' + cf.alerts.join(' ') : 'Je n’ai pas réussi à récupérer ce document (fichier absent ou réseau). Rien n’a été décompté. Réessaie dans un instant.' });
  }
};

/* ---------------- Épreuves et Fiche d'intégration (décembre 2026) ---------------- */
/* Même parcours que les écrans « Épreuves » et « Fiche d'intégration » : Mr KINVOS demande la classe, la matière et OÙ EN EST l'enseignant  */
/* dans le programme (SA déjà étudiées), puis appelle le même code (EPH.auto / INTEG.auto) sans ouvrir l'écran, et envoie le(s) PDF.          */
function loadResumesFirst(){
  return Promise.race([ (typeof ensureResumesLoaded === 'function' ? Promise.resolve(ensureResumesLoaded()) : Promise.resolve()).catch(function(){}), new Promise(function(r){ setTimeout(r, 8000); }) ]);
}
function avanceGroups(classe, type){ try{ return (window.EPH && EPH.integGroups && EPH.integGroups(classe, type)) || []; }catch(e){ return []; } }
/* Question « Où en es-tu dans le programme ? » : la liste numérotée des SA de la classe et de la matière (mêmes groupes que l'écran Épreuves). */
function avanceQ(classe, type){
  var gs = avanceGroups(classe, type);
  if(!gs.length) return 'Je n’ai trouvé aucune SA enregistrée pour cette matière en **' + classe + '**. Écris les **leçons à couvrir** (exemple : « Les fractions décimales »), une par ligne.';
  var lines = gs.slice(0, 30).map(function(g, i){ return (i + 1) + '. ' + g.key; });
  return 'Où en es-tu dans le programme ? Voici les SA de la matière en **' + classe + '** :\n' + lines.join('\n') + (gs.length > 30 ? '\n… (et ' + (gs.length - 30) + ' autres)' : '') +
    '\n\nÉcris le **numéro de la dernière SA étudiée** (exemple : « 5 » = les 5 premières), ou une liste (« 1, 3, 4 »), ou **tout**. Tu peux aussi écrire une leçon à couvrir (sans chiffres).';
}
/* Réponse → { keys:[SA cochées], notions:'leçons libres' } ; null si le numéro n'existe pas. */
function parseAvance(classe, type, q){
  var gs = avanceGroups(classe, type), t = norm(q);
  if(!t) return null;
  if(!gs.length) return { keys:[], notions: clean(q).slice(0, 400) };
  var nums = (t.match(/\d+/g) || []).map(Number);
  if(!nums.length){
    if(/\b(tout|toutes|tous|ensemble|termine|fini)\b/.test(t)) return { keys: gs.map(function(g){ return g.key; }), notions:'' };
    return { keys:[], notions: clean(q).slice(0, 400) };   // leçon écrite à la main
  }
  var ok = nums.filter(function(n){ return n >= 1 && n <= gs.length; });
  if(!ok.length) return null;
  var idx = [], i;
  if((ok.length === 1 && !/\b(seul\w*|uniquement)\b/.test(t)) || /\bjusqu/.test(t)){ var mx = Math.max.apply(null, ok); for(i = 1; i <= mx; i++) idx.push(i); }
  else ok.forEach(function(n){ if(idx.indexOf(n) < 0) idx.push(n); });
  return { keys: idx.map(function(n){ return gs[n - 1].key; }), notions:'' };
}
function avanceText(av){
  if(!av) return '—';
  var p = []; if(av.keys && av.keys.length) p.push('**' + av.keys.length + '** SA cochée' + (av.keys.length > 1 ? 's' : '') + ' (' + (av.keys.length > 3 ? av.keys.slice(0, 3).join(' ; ') + ' …' : av.keys.join(' ; ')) + ')');
  if(av.notions) p.push('leçons : ' + av.notions);
  return p.join(' + ') || '—';
}
function pdfLibsOk(){ return typeof html2pdf !== 'undefined' && typeof PDFLib !== 'undefined'; }
var retryChips = function(){ return { chips:[ { l:'Réessayer', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }; };
function isLimitMsg(m){ return /limite d.épreuves|limite de \d+ épreuve|pas incluse/i.test(m || ''); }

/* ---- Épreuves (évaluations du mois) : l'épreuve ET son corrigé, en deux PDF ---- */
function epTypes(){ try{ return EPH.types() || []; }catch(e){ return []; } }
function epTypeOf(q, loose){
  var raw = String(q || ''), t = ' ' + norm(q) + ' ';
  if(/ (maths?|mathematiques?) /.test(t)) return 'maths';
  if(/(^| )expressions?( |$)/.test(t) || / redaction /.test(t)) return 'ee';
  if(/ (lecture|francais|grammaire|conjugaison|orthographe|vocabulaire) /.test(t)) return 'lecture';
  if(/ (dessin|graphisme) /.test(t)) return 'dessin';
  if(/ (education sociale|histoire|geographie|morale|civisme) /.test(t) || (loose ? / es /.test(t) : /(^|[^A-Za-z])ES([^A-Za-z]|$)/.test(raw))) return 'es';
  if(/ (scientifique|sciences?) /.test(t) || (loose ? / est /.test(t) : /(^|[^A-Za-z])EST([^A-Za-z]|$)/.test(raw))) return 'est';
  return '';
}
function epMois(q){
  var t = ' ' + norm(q) + ' ', ms = (window.EPH && EPH.mois) || [], i;
  for(i = 0; i < ms.length; i++) if(t.indexOf(' ' + norm(ms[i]) + ' ') >= 0) return ms[i];
  return '';
}
function moisLabel(m){ m = String(m || ''); return m.charAt(0) + m.slice(1).toLowerCase(); }
function epTypeLabel(k){ var x = epTypes().filter(function(t){ return t.key === k; })[0]; return x ? x.label : k; }
AUTO.epreuve = {
  kind:'epreuve', label:'ton épreuve et son corrigé', generic:true,
  ready: function(){ return !!(window.EPH && EPH.auto && EPH.pdf && EPH.entete); },
  intro: ' Je te demande la classe, la matière, où tu en es dans le programme, le mois et l’en-tête, puis je t’envoie **l’épreuve et son corrigé** en deux PDF (la génération compte dans ta limite d’épreuves du jour).',
  init: function(t, q){
    var e = EPH.entete(); t.data.ecole = clean(e.ecole); t.data.circ = clean(e.circ); t.data.annee = clean(e.annee);
    t.pre = {};
    var c = classOf(q); if(c){ t.data.classe = c; t.pre.classe = true; }
    var ty = epTypeOf(q, false); if(ty){ t.data.type = ty; t.pre.type = true; }
    var mo = epMois(q); if(mo){ t.data.mois = mo; t.pre.mois = true; }
  },
  steps: [
    { k:'classe', q:'Pour quelle classe est l’épreuve ?', choices:CLASSES },
    { k:'type', q:'Dans quelle matière ? Choisis ci-dessous ou écris son nom.',
      noMatch:'Je n’ai pas reconnu cette matière. Choisis-en une ci-dessous.',
      chipsFn: function(){ return epTypes().map(function(t){ return { l:t.label, v:t.label }; }); },
      resolve: function(q){ var k = epTypeOf(q, true); if(k) return k; var t = norm(q), ex = epTypes().filter(function(x){ return norm(x.label) === t; })[0]; return ex ? ex.key : null; } },
    { k:'avance',
      pre: function(){ return loadResumesFirst(); },
      qFn: function(){ return avanceQ(T.data.classe, T.data.type); },
      err: function(){ return 'Je n’ai pas compris. Écris un **numéro de SA** de la liste (exemple : 5), une liste (1, 3, 4), « tout », ou une leçon à couvrir.'; },
      chipsFn: function(){ return avanceGroups(T.data.classe, T.data.type).length ? [ { l:'Toutes les SA', v:'tout' } ] : []; },
      parse: function(q){ return parseAvance(T.data.classe, T.data.type, q); } },
    { k:'ttype', q:'Quel **type de texte** veux-tu pour l’expression écrite ? Choisis ci-dessous (« Automatique » le déduit de tes SA).',
      skip: function(){ return !(T && T.data && T.data.type === 'ee'); },
      noMatch:'Je n’ai pas reconnu ce type de texte. Choisis-en un ci-dessous.',
      chipsFn: function(){ return [ { l:'Automatique', v:'Automatique' } ].concat((EPH.textes() || []).map(function(x){ return { l:x.label, v:x.label }; })); },
      resolve: function(q){ var t = norm(q); if(/auto|peu importe|pas de preference/.test(t)) return 'auto'; var l = EPH.textes() || [], ex = l.filter(function(x){ return norm(x.label) === t; })[0]; if(ex) return ex.key; var c = ranked(l, q, function(x){ return x.label; }); return c.length === 1 ? c[0].key : null; } },
    { k:'mois', q:'Pour quel **mois** est l’évaluation ?',
      noMatch:'Je n’ai pas reconnu ce mois. Choisis-en un ci-dessous.',
      chipsFn: function(){ var ms = ['SEPTEMBRE','OCTOBRE','NOVEMBRE','DÉCEMBRE','JANVIER','FÉVRIER','MARS','AVRIL','MAI','JUIN','JUILLET'].filter(function(m){ return (EPH.mois || []).indexOf(m) >= 0; }); return ms.map(function(m){ return { l:moisLabel(m), v:m }; }); },
      resolve: function(q){ return epMois(q) || null; } },
    { k:'ecole', optional:true, q:'Quel est le nom de ton **école** ? (il s’affiche dans l’en-tête de l’épreuve ; touche « Passer » pour le laisser vide)' },
    { k:'circ',  optional:true, q:'Quelle est ta **circonscription scolaire** ? (touche « Passer » pour la laisser vide)' }
  ],
  recap: function(){
    var d = T.data;
    var lines = ['• Classe : **' + d.classe + '**', '• Matière : **' + epTypeLabel(d.type) + '**', '• Programme : ' + avanceText(d.avance)];
    if(d.type === 'ee') lines.push('• Type de texte : **' + (d.ttype && d.ttype !== 'auto' ? (((EPH.textes() || []).filter(function(x){ return x.key === d.ttype; })[0] || {}).label || d.ttype) : 'Automatique') + '**');
    lines.push('• Mois : **' + moisLabel(d.mois) + '**', '• École : **' + (d.ecole || '—') + '**', '• Circonscription : **' + (d.circ || '—') + '**');
    recapSay(lines, 'Si tout est bon, je rédige l’épreuve et son corrigé (cela peut prendre une minute). Chaque épreuve compte dans ta limite du jour.');
  },
  run: async function(){
    var d = T.data, av = d.avance || { keys:[], notions:'' };
    busy(true);
    if(!pdfLibsOk()){ busy(false); T.phase = 'recap'; say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucune épreuve n’a été décomptée : réessaie dans un instant.', retryChips()); return; }
    if(!d._done){   // 1. rédaction (le serveur décompte l'épreuve) ; si seul le PDF a échoué, on ne redécompte pas
      try{
        await EPH.auto({ classe:d.classe, type:d.type, keys:av.keys, notions:av.notions, mois:d.mois, ecole:d.ecole || '', circ:d.circ || '', annee:d.annee, texte:d.ttype });
        d._done = true;
      }catch(e){
        busy(false);
        var msg = clean(e && e.message) || 'Je n’ai pas réussi à rédiger l’épreuve. Réessaie dans un instant.';
        if(isLimitMsg(msg)){ T = null; syncInput(); say(msg + '\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); return; }
        T.phase = 'recap'; say(msg, retryChips()); return;
      }
    }
    /* 2. PDF de l'épreuve puis du corrigé (même mise en page que l'écran Épreuves) */
    var g1 = await capture(function(){ return EPH.pdf(false); });
    var g2 = g1 ? await capture(function(){ return EPH.pdf(true); }) : null;
    busy(false);
    if(!g1){ T.phase = 'recap'; say('L’épreuve est rédigée (et déjà comptée), mais je n’ai pas pu créer le PDF. Touche « Réessayer » : je ne la redécompterai pas.', retryChips()); return; }
    try{ await tierRefreshStatus(); }catch(e){}
    var left = '';
    try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf('epreuve'); left = x.lim < 0 ? ' Tes épreuves sont illimitées.' : (x.left === 0 ? ' Tu as maintenant **épuisé** tes épreuves du jour.' : ' Il te reste **' + x.left + ' épreuve' + (x.left > 1 ? 's' : '') + ' aujourd’hui**.'); } }catch(e){}
    var lab = epTypeLabel(d.type) + ' · ' + d.classe + ' (' + moisLabel(d.mois) + ')';
    var id1 = 'p' + Date.now(), id2 = 'q' + Date.now();
    PDFS[id1] = g1; try{ fpbLogDownload('epreuve', 'Épreuve — ' + lab, 'epreuve', d.classe); }catch(e){}
    if(g2){ PDFS[id2] = g2; try{ fpbLogDownload('epreuve', 'Corrigé — ' + lab, 'corrige', d.classe); }catch(e){} }
    T = null; syncInput();
    say('Voilà' + hi() + ', ton **épreuve** de ' + lab + ' est prête : **' + g1.filename + '**. Appuie sur le bouton pour la télécharger.' + (g2 ? '' : left + '\n[[go:dlhistory]]\n[[go:access]]'), g2 ? { pdfId: id1 } : { pdfId: id1, chips:[ { l:'Faire une autre épreuve', a:'again:epreuve' } ] });
    if(g2) say('Et son **corrigé** : **' + g2.filename + '**. Les deux sont dans ton **historique des téléchargements**.' + left + '\n[[go:dlhistory]]\n[[go:access]]', { pdfId: id2, chips:[ { l:'Faire une autre épreuve', a:'again:epreuve' } ] });
  }
};

/* ---- Fiche d'intégration (CE1 à CM2) : une fiche complète (épreuve d'intégration dans « Activités de construction de nouveaux savoirs ») ---- */
function intMats(){ try{ return INTEG.mats() || []; }catch(e){ return []; } }
function intMat(k){ return intMats().filter(function(m){ return m.key === k; })[0] || null; }
function intMatOf(q, loose){
  var raw = String(q || ''), t = ' ' + norm(q) + ' ';
  if(/ (maths?|mathematiques?) /.test(t)) return 'integrationMaths';
  if(/(^| )expressions?( |$)/.test(t)) return 'integrationEE';
  if(/ (lecture|francais) /.test(t)) return 'integrationLecture';
  if(/ (dessin|graphisme) /.test(t)) return 'integrationDessin';
  if(/ (eps|sport|physique) /.test(t)) return 'integrationEPS';
  if(/ (education sociale|histoire|geographie|morale|civisme) /.test(t) || (loose ? / es /.test(t) : /(^|[^A-Za-z])ES([^A-Za-z]|$)/.test(raw))) return 'integrationES';
  if(/ (scientifique|sciences?) /.test(t) || (loose ? / est /.test(t) : /(^|[^A-Za-z])EST([^A-Za-z]|$)/.test(raw))) return 'integrationEST';
  return '';
}
function intIsEps(){ var m = intMat(T && T.data && T.data.matiere); return !!(m && m.type === 'eps'); }
AUTO.integration = {
  kind:'integration', label:'ta fiche d’intégration', generic:true,
  ready: function(){ return !!(window.INTEG && INTEG.auto && INTEG.mats && window.EPH && typeof buildFichesMergedPdf === 'function' && typeof blankFiche === 'function'); },
  intro: ' Je te demande la classe, la matière et où tu en es dans le programme, puis je rédige la fiche (épreuve d’intégration comprise) et je te l’envoie en PDF. Elle compte dans tes fiches et reste modifiable dans ton historique.',
  init: function(t, q){
    t.pre = {};
    var c = classOf(q); if(c && CLASSES_EE.indexOf(c) >= 0){ t.data.classe = c; t.pre.classe = true; }
    var k = intMatOf(q, false); if(k){ t.data.matiere = k; t.pre.matiere = true; }
    var so = sortieOf(q); if(so){ t.data.sortie = so; t.pre.sortie = true; }
  },
  steps: [
    { k:'classe', q:'Pour quelle classe est la fiche d’intégration ?', choices:CLASSES_EE, skip: function(){ return useProfileClasse(CLASSES_EE); } },
    { k:'matiere', q:'Dans quelle matière ? Choisis ci-dessous ou écris son nom.',
      noMatch:'Je n’ai pas reconnu cette matière. Choisis-en une ci-dessous.',
      chipsFn: function(){ return intMats().map(function(m){ return { l:m.nom, v:m.nom }; }); },
      resolve: function(q){ var k = intMatOf(q, true); if(k) return k; var t = norm(q), ex = intMats().filter(function(m){ return norm(m.nom) === t; })[0]; return ex ? ex.key : null; } },
    { k:'avance', skip: function(){ return intIsEps(); },
      pre: function(){ return loadResumesFirst(); },
      qFn: function(){ var m = intMat(T.data.matiere); return avanceQ(T.data.classe, m ? m.type : ''); },
      err: function(){ return 'Je n’ai pas compris. Écris un **numéro de SA** de la liste (exemple : 5), une liste (1, 3, 4), « tout », ou une leçon à couvrir.'; },
      chipsFn: function(){ var m = intMat(T.data.matiere); return avanceGroups(T.data.classe, m ? m.type : '').length ? [ { l:'Toutes les SA', v:'tout' } ] : []; },
      parse: function(q){ var m = intMat(T.data.matiere); return parseAvance(T.data.classe, m ? m.type : '', q); } },
    { k:'niveau', skip: function(){ return !intIsEps(); },
      q:'En EPS, il n’y a pas de SA : où en es-tu dans le programme ? Choisis ci-dessous.',
      noMatch:'Je n’ai pas compris. Choisis un niveau ci-dessous.',
      chipsFn: function(){ return [ { l:'Début de programme', v:'Début de programme' }, { l:'En cours de programme', v:'En cours de programme' }, { l:'Fin de programme', v:'Fin de programme' } ]; },
      resolve: function(q){ var t = norm(q), n = /\b([1-3])\b/.exec(t); if(n) return parseInt(n[1], 10); if(/debut|premier|commenc/.test(t)) return 1; if(/cours|milieu|moiti/.test(t)) return 2; if(/fin|dernier|termin/.test(t)) return 3; return null; } },
    /* Forme de la fiche : comme l'écran de la fiche d'intégration (Dactylographie ou Manuscrite). */
    { k:'sortie', q:'Tu veux ta fiche en **Dactylographie** (fiche tapée, prête à imprimer) ou **Manuscrite** (fiche à écrire à la main, sur papier à carreaux) ?',
      choices: ['Dactylographie','Manuscrite'] }
  ],
  recap: function(){
    var d = T.data, m = intMat(d.matiere), lines = ['• Classe : **' + d.classe + '**', '• Matière : **' + (m ? m.nom : d.matiere) + '**'];
    if(intIsEps()) lines.push('• Niveau : **' + ((window.INTEG && INTEG.levels && INTEG.levels[d.niveau]) || d.niveau) + '**'); else lines.push('• Programme : ' + avanceText(d.avance));
    lines.push('• Forme : **' + (d.sortie || 'Dactylographie') + '**');
    lines.push('• Enseignant (« Par : » + filigrane) : **' + nameLabel() + '**');
    recapSay(lines, 'Si tout est bon, je rédige la fiche d’intégration (cela peut prendre une minute) : elle sera décomptée de tes fiches.');
  },
  run: async function(){
    var d = T.data, av = d.avance || { keys:[], notions:'' }, m = intMat(d.matiere);
    busy(true);
    if(!pdfLibsOk()){ busy(false); T.phase = 'recap'; say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucun accès n’a été décompté : réessaie dans un instant.', retryChips()); return; }
    try{ if(!d._gated && typeof canCreateFiche === 'function' && !canCreateFiche()){ busy(false); T = null; syncInput(); say('Tu n’as plus de fiches disponibles pour le moment. Aucun accès n’a été décompté.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); return; } }catch(e){}
    /* 1. Accès : « Fiches » (+ plafond d'intégration du niveau), décomptés comme à la création habituelle ; jamais deux fois pour la même demande. */
    if(!d._gated){
      var okGate = true;
      try{ okGate = await fpbTierFicheGate('manual', true, true); }catch(e){ console.error(e); }
      if(!okGate){
        busy(false);
        var gi = (typeof fpbLastGateInfo !== 'undefined') ? fpbLastGateInfo : null;
        if(!gi || !gi.feature){ T.phase = 'recap'; say('Une autre création de fiche est déjà en cours. Réessaie dans un instant.', retryChips()); return; }
        T = null; syncInput();
        var ri = gi.info || {}, a = { state: (ri.reason === 'not_in_tier' || ri.limit === 0) ? 'none' : 'out', lim: ri.limit || 0, perDay: (typeof tierFeatureMeta === 'function' && tierFeatureMeta(gi.feature).unit === 'jour') };
        say(notifyText(featByKey(gi.feature) || featByKey('integration'), a)); return;
      }
      d._gated = true;
    }
    /* 2. Rédaction : même code que l'écran (fiche, rubriques pré-remplies, épreuve d'intégration) puis nom du compte et date. */
    var f = null;
    try{
      f = await INTEG.auto({ key:d.matiere, classe:d.classe, keys:av.keys, notions:av.notions, lv:d.niveau || 0 });
      var nm0 = accountName(); if(nm0 && String(f.header.enseignant || '').trim().length < 2) f.header.enseignant = nm0;
      f.sortie = (d.sortie === 'Manuscrite') ? 'manuscrite' : 'dactylo';   // forme choisie auprès de Mr KINVOS
      f._withDate = true; f.updatedAt = Date.now(); saveFiches(fiches);
      try{ await recordFicheCreated(); }catch(e){}
    }catch(e){
      console.error(e); busy(false); T.phase = 'recap';
      say((clean(e && e.message) || 'Je n’ai pas réussi à rédiger la fiche.') + '\n\nTes accès sont déjà décomptés pour cette création : « Réessayer » ne les décomptera pas une seconde fois.', retryChips()); return;
    }
    /* 3. PDF envoyé dans la conversation. */
    var blob = null;
    try{ blob = await buildFichesMergedPdf([f.id]); }catch(e){ console.error(e); }
    busy(false);
    try{ await tierRefreshStatus(); }catch(e){}
    var left = '';
    try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf('fiches'); left = x.lim < 0 ? ' Tes accès aux fiches sont illimités.' : ' Il te reste **' + x.left + ' accès** aux fiches.'; } }catch(e){}
    T = null; syncInput();
    var again = { l:'Faire une autre fiche d’intégration', a:'again:integration' };
    if(!blob){ say('Ta fiche d’intégration est **rédigée et enregistrée** dans ton **historique des fiches**, mais je n’ai pas pu créer le PDF ici. Ouvre-la depuis l’historique pour la télécharger.' + left + '\n[[go:history]]', { chips:[ again ] }); return; }
    var fname = ('Integration_' + d.classe + '_' + (m ? m.nom : 'fiche')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\-]+/g, '_').replace(/_+/g, '_').slice(0, 80) + '.pdf';
    var id = 'p' + Date.now(); PDFS[id] = { blob: blob, filename: fname };
    say('Voilà' + hi() + ', ta **fiche d’intégration** de ' + (m ? m.nom : '') + ' (' + d.classe + ') est prête : **' + fname + '**. Appuie sur le bouton pour la télécharger. Elle est aussi dans ton **historique des fiches** : tu peux l’y ouvrir pour la modifier.' + left + '\n[[go:history]]\n[[go:access]]', { pdfId: id, chips:[ again ] });
  }
};

/* Génération : accès (et paiement éventuel du cahier) vérifiés AVANT de décompter. */
async function generateFiche(){
  if(T && T.data && T.data.mode === 'manual') return generateFicheManuelle();
  var d = T.data, key = d.matiere, classe = d.classe, label = subjectLabel(key);
  var titres = (d.titres && d.titres.length > 1) ? d.titres.slice(0, MAX_FICHES) : [d.titre];
  var multi = titres.length > 1;
  var subjShort = isMat(classe) ? (matCompOf() || shortSubject(label)) : shortSubject(label);   // nom court dans le message et le fichier
  var retry = { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] };
  if(typeof blankFiche !== 'function' || typeof buildFichesMergedPdf !== 'function' || !ficheSubjects(classe).some(function(m){ return m.key === key; })){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.', retry); return; }
  if(typeof html2pdf === 'undefined' || typeof PDFLib === 'undefined'){ say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucun accès n’a été décompté : réessaie dans un instant.', retry); return; }
  if(!T.done) T.done = [];   // fiches déjà rédigées (un « Réessayer » reprend où on s'est arrêté, sans redécompter)
  /* Résumé : comme dans l'application, les résumés de cours sont chargés en entier AVANT la rédaction. Une seule fiche : si aucun résumé ne
     correspond au titre, l'enseignant choisit celui de sa leçon. Plusieurs fiches : seuls les résumés qui correspondent sont repris. */
  if(!isCicp(classe) && !isMat(classe) && !T.resumeDone){   // pas de résumé de cours en Maternelle
    try{
      busy(true); try{ await ensureResumesLoaded(); }catch(e){} busy(false);
      if(!multi){
        var tmp = blankFiche(key, classe); tmp.header.cours = classe; tmp.header.titre = titres[0];
        if(findResumeItem(tmp) && Array.isArray(resumesCache)){
          var mt = findResumeForFiche(tmp);
          if(mt && !mt.text){ T.resumeId = mt.r.id; }   // le titre est une partie d'un résumé sans partie identifiable : résumé complet
          else if(!mt){
            var cands = sortResumes(resumeCandidatesFor(tmp));
            if(cands.length){
              T.phase = 'recap';
              say('Aucun résumé ne correspond exactement à ce titre. **Choisis le résumé de ta leçon** (il sera repris dans le champ « Résumé » de ta fiche) :',
                { chips: cands.slice(0, 14).map(function(r){ return { l: r.titre, a: 'resume:' + r.id }; }).concat([ { l:'Sans résumé (je le saisirai moi-même)', a:'resume:none' }, { l:'Annuler', a:'cancel' } ]) });
              return;
            }
          }
        }
      }
    }catch(e){ busy(false); console.error(e); }
  }
  try{
    if(typeof canCreateFiche === 'function' && !canCreateFiche()){ say('Tu n’as plus de fiches disponibles pour le moment. Aucun accès n’a été décompté.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); T = null; syncInput(); return; }
    if(isPremium() && !sessionHasAssisted()){ say('Le **Mode Assisté** n’est pas inclus dans ton abonnement actuel.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); T = null; syncInput(); return; }
  }catch(e){}
  /* Plusieurs fiches : on n'en rédige pas plus que les accès restants (une fiche = 1 accès « Fiches » + 1 accès « Mode Assisté »). */
  if(multi && !T.done.length){
    try{
      var se0 = getSession();
      if(se0 && !(se0.unlimited && !se0.ambassador)){
        var lf = [ statusOf('fiches').left, statusOf('assiste').left ].filter(function(x){ return isFinite(x); });
        var lmin = lf.length ? Math.min.apply(null, lf) : Infinity;
        if(lmin >= 1 && lmin < titres.length){
          titres = titres.slice(0, lmin);
          say('Il ne te reste que **' + lmin + ' accès** : je rédige seulement les **' + lmin + ' premières fiches**.');
          multi = titres.length > 1;
        }
      }
    }catch(e){}
  }
  T.phase = 'work'; busy(true);
  var aiFailedAny = false, stopMsg = '';
  for(var n = T.done.length; n < titres.length; n++){
    var titre = titres[n], tag = multi ? ' (fiche ' + (n + 1) + '/' + titres.length + ')' : '';
    if(multi) say('✍️ Je rédige la fiche ' + (n + 1) + ' sur ' + titres.length + ' : « ' + titre + ' »…');
    /* 1. Accès : « Fiches » + « Mode Assisté », vérifiés puis décomptés comme à la création habituelle (un par fiche). */
    var okGate = true;
    try{ okGate = await fpbTierFicheGate('assisted', false, true); }catch(e){ console.error(e); }
    if(!okGate){
      busy(false);
      var gi = (typeof fpbLastGateInfo !== 'undefined') ? fpbLastGateInfo : null;
      if(!gi || !gi.feature){
        if(!T.done.length){ T.phase = 'recap'; say('Une autre création de fiche est déjà en cours. Réessaie dans un instant.', retry); return; }
        stopMsg = 'Je me suis arrêté après ' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + ' : une autre création de fiche était en cours.'; break;
      }
      var ri = gi.info || {}, a = { state: (ri.reason === 'not_in_tier' || ri.limit === 0) ? 'none' : 'out', lim: ri.limit || 0, perDay: (typeof tierFeatureMeta === 'function' && tierFeatureMeta(gi.feature).unit === 'jour') };
      var nt = notifyText(FEATS.filter(function(f){ return f.key === gi.feature; })[0] || FEATS.filter(function(f){ return f.key === 'fiches'; })[0], a);
      if(!T.done.length){ T = null; syncInput(); say(nt); return; }
      stopMsg = 'Je me suis arrêté après **' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + '** (accès épuisés).\n' + nt.replace(/^Je ne peux pas faire cette tâche : /, ''); break;
    }
    busy(true);
    /* 2. Rédaction : même code que l'écran de création (générateur de la matière, puis IA pour les champs rédigés). */
    var f = null, aiFailed = false;   // (CI-CP : le tableau « Je fais / Nous faisons / Tu fais » est rédigé étape par étape par l'IA)
    try{
      f = blankFiche(key, classe);
      if(!isMat(classe)) f.header.cours = classe;
      if(f.format === 'freeTable' && !('titre' in f.header)) f.header.theme = titre; else f.header.titre = titre;   // CI-CP : certaines matières ont « thème » au lieu de « titre »
      f.mode = 'assisted'; f.sortie = (d.sortie === 'Manuscrite' && !isCicp(classe)) ? 'manuscrite' : 'dactylo';   // forme choisie auprès de Mr KINVOS (CI/CP : toujours dactylographiée)
      if(isCicp(classe)){ try{ if(typeof cicpPrepare === 'function') cicpPrepare(f); }catch(e){} }
      else { if(isMat(classe)) matPrepare(f, d); ASSISTED_GENERATORS[key](f); }
      if(String(f.header.enseignant || '').trim().length < 2){ var nm0 = accountName(); if(nm0) f.header.enseignant = nm0; }   // nom du compte (« Par : » + filigrane), jamais redemandé
      f._withDate = true;   // « Fiche élaborée le … » / cellule Date remplie, même sur le compte administrateur
      var rid = null;
      if(!isCicp(classe) && !isMat(classe)){
        if(!multi) rid = T.resumeId;
        else { try{ var tmp2 = blankFiche(key, classe); tmp2.header.cours = classe; tmp2.header.titre = titre; if(findResumeItem(tmp2) && Array.isArray(resumesCache)){ var mt2 = findResumeForFiche(tmp2); if(mt2 && !mt2.text) rid = mt2.r.id; } }catch(e){} }
      }
      if(rid){
        var rr = (resumesCache || []).filter(function(x){ return x.id === rid; })[0], ri2 = findResumeItem(f);
        if(rr && ri2){ ri2.consignes = stripResumeStars(rr.texte).trim(); ri2._resumeManual = rr.id; }
      }
      try{ if(typeof fixTitrePlaceholder === 'function') fixTitrePlaceholder(f); }catch(e){}
      var putTexte = function(){
        if(!TEXTE_MAT[key] || !d.texte) return;
        if(isCicp(classe)){   // CI-CP : tableau libre → le texte de l'enseignant est inscrit en tête de la Réalisation (une seule fois)
          var rows = f.rows || [], lab = TEXTE_LABEL[key] || 'Texte';
          if(rows.some(function(r){ return r && r.type === 'caption' && r.label === lab; })) return;
          for(var ri = 0; ri < rows.length; ri++){
            if(rows[ri] && rows[ri].type === 'section' && /^R[ÉE]ALISATION/i.test(rows[ri].text || '')){ rows.splice(ri + 1, 0, { type:'caption', label: lab, text: d.texte }); break; }
          }
          return;
        }
        (f.phases || []).forEach(function(p){ p.items.forEach(function(it){ if(/: texte du (poème|conte|chant)$/.test(it.label || '')) it.consignes = d.texte; }); }); };
      putTexte();
      await applyAiGeneratedFields(f);
      if(aiFieldStatus[f.id] === 'error') await applyAiGeneratedFields(f, { onlyMissing:true });   // un second essai pour les champs manquants
      aiFailed = aiFieldStatus[f.id] === 'error';
      putTexte();
      f.updatedAt = Date.now();
      fiches.push(f); saveFiches(fiches);
      try{ await recordFicheCreated(); }catch(e){}
    }catch(e){
      console.error(e);
      busy(false); T.phase = 'recap';
      if(!T.done.length){
        say('Je n’ai pas réussi à rédiger la fiche' + tag + '. Tes accès ont déjà été décomptés pour cette création : réessaie, ou crée-la depuis l’écran « Nouvelle fiche ».', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
      } else {
        say('J’ai rédigé **' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + ' sur ' + titres.length + '** et je n’ai pas réussi la suivante (« ' + titre + ' »). Touche **Réessayer** : je reprends à cette fiche, sans redécompter les précédentes.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
      }
      return;
    }
    if(aiFailed) aiFailedAny = true;
    T.done.push({ id: f.id, titre: titre, aiFailed: aiFailed });
  }
  /* 3. PDF envoyé dans la conversation (un seul PDF, les fiches à la suite). */
  var doneList = T.done.slice();
  var blob = null;
  try{ blob = await buildFichesMergedPdf(doneList.map(function(x){ return x.id; })); }catch(e){ console.error(e); }
  busy(false);
  try{ await tierRefreshStatus(); }catch(e){}
  var left = '';
  try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf('fiches'); left = x.lim < 0 ? ' Tes accès aux fiches sont illimités.' : ' Il te reste **' + x.left + ' accès** aux fiches.'; } }catch(e){}
  var warn = aiFailedAny ? '\n\n⚠️ Certains champs n’ont pas pu être rédigés complètement' + (doneList.length > 1 ? ' (' + doneList.filter(function(x){ return x.aiFailed; }).map(function(x){ return '« ' + x.titre + ' »'; }).join(', ') + ')' : '') + ' : ouvre la fiche dans ton historique pour les compléter ou les relancer.' : '';
  var nbDone = doneList.length, titresTxt = doneList.map(function(x, i){ return (i + 1) + '. ' + x.titre; }).join('\n');
  T = null; syncInput();
  var again = { l:'Faire d’autres fiches', a:'again-fiche' };
  var stopTxt = stopMsg ? '\n\n' + stopMsg : '';
  if(!blob){
    say((nbDone > 1 ? 'Tes **' + nbDone + ' fiches** sont **rédigées et enregistrées**' : 'Ta fiche est **rédigée et enregistrée**') + ' dans ton **historique des fiches**, mais je n’ai pas pu créer le PDF ici. Ouvre-les depuis l’historique pour les télécharger.' + left + warn + stopTxt + '\n[[go:history]]', { chips:[ again ] });
    return;
  }
  var fname = (nbDone > 1 ? ('Fiches_' + classe + '_' + subjShort + '_' + nbDone + '_fiches') : ('Fiche_' + classe + '_' + subjShort + '_' + doneList[0].titre)).replace(/[^\w\-]+/g, '_').replace(/_+/g, '_').slice(0, 80) + '.pdf';
  var id = 'p' + Date.now();
  PDFS[id] = { blob: blob, filename: fname };
  say((nbDone > 1
      ? 'Voilà' + hi() + ', tes **' + nbDone + ' fiches** de **' + subjShort + '** (' + classe + ') sont prêtes, dans un seul PDF :\n' + titresTxt + '\nAppuie sur le bouton pour télécharger le PDF. Elles sont aussi dans ton **historique des fiches** : tu peux les y ouvrir pour les modifier (n° de fiche, matériel, etc.). Les accès « Fiches » et « Mode Assisté » ont été décomptés (un par fiche).'
      : 'Voilà' + hi() + ', ta fiche de **' + subjShort + '** (' + classe + ') « ' + doneList[0].titre + ' » est prête. Appuie sur le bouton pour télécharger le PDF. Elle est aussi dans ton **historique des fiches** : tu peux l’y ouvrir pour la modifier (n° de fiche, matériel, etc.). Les accès « Fiches » et « Mode Assisté » ont été décomptés.')
    + left + warn + stopTxt + '\n[[go:history]]\n[[go:access]]', { pdfId: id, chips:[ again ] });
}
/* Fiche en MODE MANUEL : même création que l'écran « Nouvelle fiche » en Mode Manuel (fiche vierge, en-tête rempli, aucune rédaction automatique).
   1 accès « Fiches » par fiche (pas d'accès « Mode Assisté »). La fiche est enregistrée dans l'historique et s'ouvre dans l'éditeur. */
async function generateFicheManuelle(){
  var d = T.data, key = d.matiere, classe = d.classe, label = subjectLabel(key);
  var titres = (d.titres && d.titres.length > 1) ? d.titres.slice(0, MAX_FICHES) : [d.titre];
  var multi = titres.length > 1;
  var subjShort = isMat(classe) ? (matCompOf() || shortSubject(label)) : shortSubject(label);
  var retry = { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] };
  if(typeof blankFiche !== 'function' || typeof fpbTierFicheGate !== 'function' || !ficheSubjects(classe).some(function(m){ return m.key === key; })){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.', retry); return; }
  try{ if(typeof canCreateFiche === 'function' && !canCreateFiche()){ say('Tu n’as plus de fiches disponibles pour le moment. Aucun accès n’a été décompté.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); T = null; syncInput(); return; } }catch(e){}
  if(!T.done) T.done = [];   // fiches déjà créées (un « Réessayer » reprend où on s'est arrêté, sans redécompter)
  /* Plusieurs fiches : pas plus que les accès « Fiches » restants. */
  if(multi && !T.done.length){
    try{
      var se0 = getSession();
      if(se0 && !(se0.unlimited && !se0.ambassador)){
        var lm = statusOf('fiches').left;
        if(isFinite(lm) && lm >= 1 && lm < titres.length){ titres = titres.slice(0, lm); say('Il ne te reste que **' + lm + ' accès** : je crée seulement les **' + lm + ' premières fiches**.'); multi = titres.length > 1; }
      }
    }catch(e){}
  }
  T.phase = 'work'; busy(true);
  var stopMsg = '';
  for(var n = T.done.length; n < titres.length; n++){
    var titre = titres[n];
    var okGate = true;
    try{ okGate = await fpbTierFicheGate('manual', false, true); }catch(e){ console.error(e); }
    if(!okGate){
      busy(false);
      var gi = (typeof fpbLastGateInfo !== 'undefined') ? fpbLastGateInfo : null;
      if(!gi || !gi.feature){
        if(!T.done.length){ T.phase = 'recap'; say('Une autre création de fiche est déjà en cours. Réessaie dans un instant.', retry); return; }
        stopMsg = 'Je me suis arrêté après ' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + ' : une autre création de fiche était en cours.'; break;
      }
      var ri = gi.info || {}, ac = { state: (ri.reason === 'not_in_tier' || ri.limit === 0) ? 'none' : 'out', lim: ri.limit || 0, perDay: (typeof tierFeatureMeta === 'function' && tierFeatureMeta(gi.feature).unit === 'jour') };
      var nt = notifyText(FEATS.filter(function(f){ return f.key === gi.feature; })[0] || featByKey('fiches'), ac);
      if(!T.done.length){ T = null; syncInput(); say(nt); return; }
      stopMsg = 'Je me suis arrêté après **' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + '** (accès épuisés).\n' + nt.replace(/^Je ne peux pas faire cette tâche : /, ''); break;
    }
    busy(true);
    var f = null;
    try{
      f = blankFiche(key, classe);
      if(!isMat(classe)) f.header.cours = classe;
      if(f.format === 'freeTable' && !('titre' in f.header)) f.header.theme = titre; else f.header.titre = titre;
      f.mode = 'manual'; f.sortie = 'dactylo';
      if(isCicp(classe)){ try{ if(typeof cicpPrepare === 'function') cicpPrepare(f); }catch(e){} }
      else if(isMat(classe)) matPrepare(f, d);
      try{ if(key === 'conjugaison' && window.applyConjugaisonOrale) window.applyConjugaisonOrale(f); }catch(e){}   // démarche fixe de la « Conjugaison orale », comme à l'écran
      if(String(f.header.enseignant || '').trim().length < 2){ var nm0 = accountName(); if(nm0) f.header.enseignant = nm0; }   // nom du compte (« Par : » + filigrane)
      try{ if(typeof fixTitrePlaceholder === 'function') fixTitrePlaceholder(f); }catch(e){}
      f.updatedAt = Date.now();
      if(fiches.some(function(z){ return z.id === f.id; })) f.id += '_' + (n + 1);   // plusieurs fiches dans la même milliseconde : identifiants toujours distincts
      fiches.push(f); saveFiches(fiches);
      try{ await recordFicheCreated(); }catch(e){}
    }catch(e){
      console.error(e); busy(false); T.phase = 'recap';
      say(T.done.length ? 'J’ai créé **' + T.done.length + ' fiche' + (T.done.length > 1 ? 's' : '') + ' sur ' + titres.length + '** et je n’ai pas réussi la suivante (« ' + titre + ' »). Touche **Réessayer** : je reprends à cette fiche, sans redécompter les précédentes.' : 'Je n’ai pas réussi à créer la fiche. Ton accès a peut-être déjà été décompté : réessaie, ou crée-la depuis l’écran « Nouvelle fiche ».', retry);
      return;
    }
    T.done.push({ id: f.id, titre: titre });
  }
  var done = T.done.slice(), left = '';
  busy(false);
  try{ await tierRefreshStatus(); }catch(e){}
  try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf('fiches'); left = x.lim < 0 ? ' Tes accès aux fiches sont illimités.' : ' Il te reste **' + x.left + ' accès** aux fiches.'; } }catch(e){}
  T = null; syncInput();
  var chips = done.slice(0, 5).map(function(x){ return { l: done.length > 1 ? '✏️ ' + clean(x.titre).slice(0, 26) : '✏️ La remplir maintenant', a:'fm-open:' + x.id }; });
  chips.push({ l:'Faire une autre fiche manuelle', a:'again-fiche-m' });
  var stopTxt = stopMsg ? '\n\n' + stopMsg : '';
  say((done.length > 1
      ? 'Voilà' + hi() + ', tes **' + done.length + ' fiches vierges** de **' + subjShort + '** (' + classe + ') sont créées en **Mode Manuel** :\n' + done.map(function(x, i){ return (i + 1) + '. ' + x.titre; }).join('\n') + '\nL’en-tête est rempli ; touche une fiche pour l’ouvrir et écrire son contenu.'
      : 'Voilà' + hi() + ', ta fiche **vierge** de **' + subjShort + '** (' + classe + ') « ' + done[0].titre + ' » est créée en **Mode Manuel**. L’en-tête est rempli (classe, titre, nom) ; touche le bouton pour l’ouvrir et écrire le contenu, puis télécharger ton PDF.')
    + ' Elle est dans ton **historique des fiches**. Un accès « Fiches » a été décompté par fiche (aucun accès « Mode Assisté »).' + left + stopTxt + '\n[[go:history]]', { chips: chips });
}
/* Propriétaire « sans nom » : pendant la création du document, l'application n'écrit aucun nom (même mécanisme que le choix « Télécharger sans nom » de l'écran). */
async function generate(){
  var noName = OWNER_NONAME && isOwnerNow(), prev = null;
  if(noName){ try{ prev = adminDownloadName; adminDownloadName = ''; window.__fpbOwnerNoName = true; }catch(e){} }
  try{ return await generateCore(); }
  finally{ if(noName){ try{ adminDownloadName = prev; window.__fpbOwnerNoName = false; }catch(e){} } }
}
async function generateCore(){
  if(T && T.feat === 'fiches') return generateFiche();
  if(T && AUTO[T.feat] && AUTO[T.feat].run) return runGeneric();
  var feat = T.feat, kind = AUTO[feat].kind, s = S(), classe, label, filename;
  if(feat === 'expression'){
    classe = T.data.classe;
    var names = T.data.names || [];
    if(!window.EE){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
    EE.setData(classe, names);
    var owner = false; try{ owner = (typeof isOwnerAccount === 'function') && isOwnerAccount(); }catch(e){}
    if(!owner && names.length > 1){
      busy(true);
      var acc = null; try{ acc = await EE.access(classe); }catch(e){}
      busy(false);
      if(!acc){ say('Je n’arrive pas à vérifier ton accès au cahier pour le moment (réseau ?). Réessaie dans un instant.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); return; }
      if(!acc.paid && !acc.owner){
        T.phase = 'pay';
        say('La liste complète du cahier (**' + names.length + '** pages d’élèves) coûte **500 FCFA pour la classe de ' + classe + '**, une seule fois. Aucun accès n’a été décompté pour l’instant. Une page unique (page vierge) reste gratuite.',
          { chips:[ { l:'Payer 500 FCFA', a:'pay' }, { l:'Page vierge (gratuit)', a:'blank' }, { l:'Annuler', a:'cancel' } ] });
        return;
      }
    }
    label = 'Cahier d’expression écrite — ' + classe + ' (avec Mr KINVOS)'; filename = 'Cahier_expression_ecrite_' + classe + '.pdf';
  } else {
    classe = s.classe; label = 'Liste alphabétique de la classe — ' + classe + ' (avec Mr KINVOS)';
  }
  var featKey = feat;   // fonctionnalité décomptée : listeAlpha ou expression
  T.phase = 'work'; busy(true);
  var accs;
  try{ accs = await consumeAccess(featKey); }catch(e){ accs = { ok:true }; }
  if(!accs.ok){
    busy(false); T = null; syncInput();
    var a = { state: (accs.info && (accs.info.reason === 'not_in_tier' || accs.info.limit === 0)) ? 'none' : 'out', lim: accs.info && accs.info.limit || 0, perDay:false };
    say(notifyText(FEATS.filter(function(f){ return f.key === featKey; })[0], a)); return;
  }
  var got = null, prevCap = window.__fpbCapture;
  window.__fpbCapture = function(blob, fname){ got = { blob: blob, filename: fname }; };
  try{ await (feat === 'expression' ? window.EE.pdf() : window.LC.pdf()); }catch(e){ console.error(e); }
  window.__fpbCapture = prevCap;
  busy(false);
  if(!got){
    T.phase = 'recap';
    say('Je n’ai pas réussi à créer le PDF. Ton accès est déjà décompté pour les 30 prochaines minutes : tu peux réessayer sans être décompté une seconde fois.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  var id = 'p' + Date.now();
  PDFS[id] = got;
  /* « Historique des téléchargements » : le PDF envoyé par Mr KINVOS y figure tout de suite. */
  try{ fpbLogDownload(kind, label, feat === 'expression' ? got.filename : 'liste-alpha', classe); }catch(e){}
  try{ await tierRefreshStatus(); }catch(e){}
  var left = '';
  try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf(featKey); left = x.lim < 0 ? ' Tes accès sont illimités.' : (x.left === 0 ? ' Tu as maintenant **épuisé** tous tes accès à cette fonctionnalité.' : ' Il te reste **' + x.left + ' accès** à cette fonctionnalité.'); } }catch(e){}
  T = null;
  var other = feat === 'expression' ? { l:'Faire aussi la liste alphabétique avec la même liste', a:'other-liste' } : { l:'Faire aussi le cahier d’expression écrite avec la même liste', a:'other-ee' };
  say('Voilà' + hi() + ', ton PDF est prêt : **' + got.filename + '**. Appuie sur le bouton pour le télécharger. Il est aussi dans ton **historique des téléchargements**, et l’accès a bien été décompté.' + left + '\n[[go:dlhistory]]\n[[go:access]]',
      { pdfId: id, chips:[ other ] });
}

/* ------------------------------------------------------------------ */
/* PAIEMENTS PAR MR KINVOS (10/12/2026)                                 */
/* Création de compte, réabonnement / passage à Premium, fiches prêtes, résumés, ressources, démarches et cahier         */
/* d'expression écrite : Mr KINVOS demande dans le chat ce que l'enseignant veut payer, récapitule le prix, puis lance    */
/* EXACTEMENT le même paiement que l'écran habituel (même fonction, même serveur, même suivi « Achat en cours »).         */
/* Rien n'est payé dans le chat : FedaPay s'ouvre comme d'habitude, puis l'application reprend (code, téléchargement).    */
/* ------------------------------------------------------------------ */
var PAY_CLASSES = [ { k:'maternelle', l:'Maternelle' }, { k:'ci-cp', l:'CI – CP' }, { k:'ce1-cm2', l:'CE1 – CM2' } ];
function logged(){ try{ var s = getSession(); return !!(s && s.phone); }catch(e){ return false; } }
function fmtF(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA'; }
function payKindOf(q){
  var t = norm(q);
  if(/regroup/.test(t)) return 'regroup';
  if(/imprim|impression|cartonn|papier|livr/.test(t) && /resume|ressource/.test(t)) return 'impression';
  if(t === 'impression') return 'impression';
  if(/papier|imprim|livr/.test(t)) return 'papier';
  if(/fiches? pretes?/.test(t)) return 'ready';
  if(/resume/.test(t)) return 'resumes';
  if(/ressource/.test(t)) return 'ressources';
  if(/demarche/.test(t)) return 'demarches';
  if(/cahier|expression/.test(t)) return 'ee';
  if(/compte|abonn|renouvel|premium|niveau|inscri|code d acces/.test(t)) return 'compte';
  return '';
}
var PAY_LABELS = { compte:'de **ton compte**', ready:'de l’achat des **fiches prêtes**', resumes:'de l’achat des **résumés**', ressources:'de l’achat des **ressources**', demarches:'de l’achat des **démarches**', ee:'de l’achat du **cahier d’expression écrite**' };
function payQuoiChips(){
  var c = [];
  if(logged()){ if(tiersEnabled) c.push({ l:'🔄 Réabonnement / passer à Premium', v:'compte' }); }
  else c.push({ l:'👤 Créer mon compte', v:'compte' });
  try{ if(fichePreteVisible()) c.push({ l:'📦 Fiches prêtes', v:'ready' }); }catch(e){}
  c.push({ l:'📝 Résumés', v:'resumes' }, { l:'📚 Ressources', v:'ressources' }, { l:'📄 Toutes les démarches', v:'demarches' }, { l:'📓 Cahier d’expression écrite', v:'ee' });
  try{ if(fichePreteVisible()) c.push({ l:'🧩 Regrouper quelques fiches prêtes', v:'regroup' }); }catch(e){}
  c.push({ l:'🖨️ Fiches en version papier', v:'papier' }, { l:'📘 Imprimer résumés + ressources', v:'impression' });
  return c;
}
function payIs(k){ return !!(T && T.data && T.data.quoi === k); }
/* Types de compte proposés : Premium gratuit (nouveau compte seulement) + Premium payants (prix réglés par l'admin). */
function payTypes(){
  var out = [];
  if(!logged()) out.push({ v:'gratuit:0', l:accountTypeName('gratuit', 0) + ' — gratuit' });
  PLANS.forEach(function(p, i){
    if(p.tier !== 'premium') return;
    var offert = currentPromo && currentPromo.active && currentPromo.freePlanIndex === i;
    out.push({ v:'premium:' + p.days, l:accountTypeName('premium', p.days) + ' — ' + (offert ? 'offert' : p.price) });
  });
  return out;
}
function payPlanIndex(d){ var p = String(d.type || '').split(':'); return PLANS.findIndex(function(pl){ return pl.tier === p[0] && pl.days === Number(p[1]); }); }
function readyKeys(classe){ try{ return Object.keys(readyMatieresForClasse(classe) || {}); }catch(e){ return []; } }
function readyMatLabel(classe, k){ var m = (readyMatieresForClasse(classe) || {})[k]; return (m && m.matiereLabel) || k; }
function readyWordOk(classe, key){ try{ return !!readyWordForMatiere(classe, key); }catch(e){ return false; } }
function readyPriceOf(d){
  if(d.rquoi === '*') return readyClassePriceLabel(d.rformat === 'word' ? 'word' : 'pdf');
  try{ return readyFichePriceLabel(d.rclasse, d.rquoi); }catch(e){ return ''; }
}
function resumePriceOf(tier){ return tier === 'all' ? RESUME_ALL_BUNDLE_PRICE_LABEL : tier === 'classe' ? RESUME_CLASSE_BUNDLE_PRICE_LABEL : RESUME_BUNDLE_PRICE_LABEL; }
function digitsOk(q){ var d = String(q || '').replace(/\D/g, ''); return d.length >= 8 ? d : null; }
function textOk(q){ var t = clean(q); return t.length >= 2 ? t.slice(0, 60) : null; }

AUTO.paiement = {
  gated:false, kind:'paiement', label:'ton paiement', generic:true,
  ready: function(){ return typeof PLANS !== 'undefined' && typeof payAutomatically === 'function'; },
  intro: '',
  init: function(t, q){
    var k = payKindOf(q || '');
    if(k){ t.data.quoi = k; t.pre.quoi = true; }
    try{ var p = getProfile() || {}; if(p.nom) t.data.nom = p.nom; if(p.prenom) t.data.prenom = p.prenom; if(p.telephone) t.data.tel = p.telephone; }catch(e){}
    try{ var ph = localStorage.getItem('fpb_payer_phone'); if(ph) t.data.payeur = ph; }catch(e){}
    var nm = accountName(); if(!nm){ try{ nm = clean(readyTeacherName || ''); }catch(e){} } if(nm) t.data.rnom = nm;
  },
  steps: [
    { k:'quoi', q:'Que veux-tu payer ? Choisis ci-dessous.',
      noMatch:'Je n’ai pas compris ce que tu veux payer. Choisis ci-dessous.',
      chipsFn: function(){ return payQuoiChips(); },
      resolve: function(q){ var t = norm(q), ex = payQuoiChips().filter(function(c){ return c.v === t; })[0]; return ex ? ex.v : (payKindOf(q) || null); } },
    /* ---- Compte : création, réabonnement, passage à Premium ---- */
    { k:'type', skip: function(){ return !payIs('compte') || !tiersEnabled; },
      pre: function(){ return Promise.all([ fetchPlans(), fetchPromo() ].map(function(p){ return Promise.resolve(p).catch(function(){}); })); },
      qFn: function(){ return logged() ? 'Quel abonnement veux-tu ? (il prolonge ou remplace ton compte actuel)' : 'Quel **type de compte** veux-tu ?'; },
      noMatch:'Choisis un type de compte ci-dessous.',
      chipsFn: function(){ return payTypes().map(function(o){ return { l:o.l, v:o.v }; }); },
      resolve: function(q){
        var t = norm(q), ts = payTypes(), ex = ts.filter(function(o){ return o.v === String(q).trim(); })[0]; if(ex) return ex.v;
        if(/gratuit/.test(t) && !logged()) return 'gratuit:0';
        var m = /\b(1|3|9|un|trois|neuf)\b\s*mois/.exec(t); if(m){ var d = { '1':30, un:30, '3':90, trois:90, '9':270, neuf:270 }[m[1]]; var o = ts.filter(function(x){ return x.v === 'premium:' + d; })[0]; if(o) return o.v; }
        return null; } },
    { k:'cclasse', skip: function(){ return !payIs('compte') || logged(); }, q:'Pour quelle **classe** est ton compte ?',
      noMatch:'Choisis la classe ci-dessous.',
      chipsFn: function(){ return PAY_CLASSES.map(function(c){ return { l:c.l, v:c.k }; }); },
      resolve: function(q){ var t = norm(q); if(/mater/.test(t)) return 'maternelle'; if(/ci|cp/.test(t) && !/ce|cm/.test(t)) return 'ci-cp'; if(/ce|cm/.test(t)) return 'ce1-cm2'; return null; } },
    { k:'nom', skip: function(){ return !payIs('compte') || logged(); }, q:'Ton **nom** de famille ?', err: function(){ return 'Écris ton nom de famille.'; }, parse: textOk },
    { k:'prenom', skip: function(){ return !payIs('compte') || logged(); }, q:'Ton **prénom** ?', err: function(){ return 'Écris ton prénom.'; }, parse: textOk },
    { k:'tel', skip: function(){ return !payIs('compte') || logged(); }, q:'Ton **numéro de téléphone, WhatsApp en priorité** (il servira à te connecter et à recevoir tes notifications, exemple : 0166181906) ?', err: function(){ return 'Numéro invalide : écris au moins 8 chiffres.'; }, parse: digitsOk },
    /* ---- Fiches prêtes ---- */
    { k:'rclasse', skip: function(){ return !payIs('ready'); }, q:'Pour quelle **classe** sont les fiches prêtes ?',
      pre: function(){ return Promise.all([ loadReadyFichesData(), loadReadyPrices(), loadReadyDocxList() ].map(function(p){ return Promise.resolve(p).catch(function(){}); })); },
      noMatch:'Choisis la classe ci-dessous.',
      chipsFn: function(){ return READY_CLASSES.filter(function(c){ return readyKeys(c.key).length; }).map(function(c){ return { l:c.label, v:c.key }; }); },
      resolve: function(q){ var t = norm(q), ex = READY_CLASSES.filter(function(c){ return norm(c.key) === t || norm(c.label) === t; })[0]; return (ex && readyKeys(ex.key).length) ? ex.key : null; } },
    { k:'rquoi', skip: function(){ return !payIs('ready'); }, q:'Toute la classe ou une seule matière ?',
      noMatch:'Je n’ai pas trouvé cette matière. Choisis ci-dessous.',
      chipsFn: function(q){
        var c = T.data.rclasse, ks = readyKeys(c);
        if(q) ks = ranked(ks, q, function(k){ return readyMatLabel(c, k); });
        return (q ? [] : [ { l:'Toute la classe ' + c + ' — ' + readyClassePriceLabel('pdf'), v:'*' } ]).concat(ks.slice(0, 18).map(function(k){ return { l:readyMatLabel(c, k) + ' — ' + readyFichePriceLabel(c, k), v:'k:' + k }; })); },
      resolve: function(q){
        var c = T.data.rclasse, ks = readyKeys(c), s = String(q || '').trim(), t = norm(q);
        if(s === '*' || /^toute/.test(t)) return '*';
        var m = /^k:(.+)$/.exec(s); if(m) return ks.indexOf(m[1]) >= 0 ? m[1] : null;
        var ex = ks.filter(function(k){ return norm(readyMatLabel(c, k)) === t; })[0]; if(ex) return ex;
        var r = ranked(ks, q, function(k){ return readyMatLabel(c, k); }); return r.length === 1 ? r[0] : null; } },
    { k:'rformat', skip: function(){ return !payIs('ready') || !readyWordOk(T.data.rclasse, T.data.rquoi); }, q:'Dans quel **format** ?',
      noMatch:'Choisis PDF ou Word.',
      chipsFn: function(){ var all = T.data.rquoi === '*'; return [ { l:'PDF' + (all ? ' — ' + readyClassePriceLabel('pdf') : ''), v:'pdf' }, { l:'Word (.docx)' + (all ? ' — ' + readyClassePriceLabel('word') : ''), v:'word' } ]; },
      resolve: function(q){ var t = norm(q); return /word|docx/.test(t) ? 'word' : /pdf/.test(t) ? 'pdf' : null; } },
    { k:'rnom', skip: function(){ return !payIs('ready'); }, q:'Quel **nom** écrire sur les fiches (« Par : » et filigrane) ?', err: function(){ return 'Le nom est obligatoire : il est écrit sur chaque fiche.'; }, parse: function(q){ var t = clean(q); return t.length >= 3 ? t.slice(0, 80) : null; } },
    /* ---- Résumés ---- */
    { k:'ztier', skip: function(){ return !payIs('resumes'); }, q:'Quel achat de résumés ?',
      pre: function(){ return ensureResumesLoaded(); },
      noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ return [ { l:'Une matière — ' + RESUME_BUNDLE_PRICE_LABEL, v:'matiere' }, { l:'Toute une classe — ' + RESUME_CLASSE_BUNDLE_PRICE_LABEL, v:'classe' }, { l:'Toutes les classes (CI → CM2) — ' + RESUME_ALL_BUNDLE_PRICE_LABEL, v:'all' } ]; },
      resolve: function(q){ var t = norm(q); if(/^all$|toutes les classes|ci cm2/.test(t)) return 'all'; if(/classe/.test(t)) return 'classe'; if(/matiere/.test(t)) return 'matiere'; if(/tout/.test(t)) return 'all'; return null; } },
    { k:'zclasse', skip: function(){ return !payIs('resumes') || T.data.ztier === 'all'; }, q:'Pour quelle **classe** ?', choices:CLASSES },
    { k:'zmatiere', skip: function(){ return !payIs('resumes') || T.data.ztier !== 'matiere'; }, q:'Quelle **matière** ?',
      noMatch:'Je n’ai pas trouvé cette matière dans les résumés de cette classe. Choisis ci-dessous.',
      chipsFn: function(q){ var seen = {}, ms = []; resumesOf(T.data.zclasse).forEach(function(r){ if(!seen[r.matiere]){ seen[r.matiere] = 1; ms.push(r.matiere); } }); if(q) ms = ranked(ms, q, function(x){ return x; }); return ms.slice(0, 20).map(function(m){ return { l:m, v:m }; }); },
      resolve: function(q){ var seen = {}, ms = []; resumesOf(T.data.zclasse).forEach(function(r){ if(!seen[r.matiere]){ seen[r.matiere] = 1; ms.push(r.matiere); } });
        var t = norm(q), ex = ms.filter(function(m){ return norm(m) === t; })[0]; if(ex) return ex; var c = ranked(ms, q, function(x){ return x; }); return c.length === 1 ? c[0] : null; } },
    /* ---- Ressources ---- */
    { k:'group', skip: function(){ return !payIs('ressources'); }, q:'Quel **type de ressource** ?',
      noMatch:'Je n’ai pas trouvé ce type de ressource. Choisis-en un ci-dessous.',
      pre: function(){ return (typeof loadCustomResources === 'function') ? loadCustomResources() : true; },
      chipsFn: function(){ return resGroups().map(function(g){ return { l:g.label, v:g.label }; }); },
      resolve: function(q){ var gs = resGroups(), t = norm(q), ex = gs.filter(function(g){ return norm(g.label) === t || g.key === t; })[0]; if(ex) return ex.key; var c = ranked(gs, q, function(g){ return g.label; }); return c.length === 1 ? c[0].key : null; } },
    { k:'rscope', skip: function(){ return !payIs('ressources'); }, q:'Un seul document ou tous les niveaux ?',
      noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ var g = (window.RESOURCE_GROUPS || {})[T.data.group] || {}; return [ { l:'Un seul document — ' + RESOURCE_PRICE_LABEL_ONE, v:'resource' }, { l:'Tous les niveaux' + (g.label ? ' : ' + g.label : '') + ' — ' + RESOURCE_PRICE_LABEL_GROUP, v:'group' } ]; },
      resolve: function(q){ var t = norm(q); return /^group$|tous|niveaux/.test(t) ? 'group' : /^resource$|seul|un document|document/.test(t) ? 'resource' : null; } },
    { k:'res', skip: function(){ return !payIs('ressources'); },
      qFn: function(){ return T.data.rscope === 'group' ? 'Touche un des documents du groupe (le paiement couvrira tous les niveaux).' : 'Quel **document** ? Touche-le ci-dessous ou écris quelques mots.'; },
      noMatch:'Je n’ai pas trouvé ce document. Touche un titre ci-dessous.',
      chipsFn: function(q){ var l = resItems(T.data.group); if(q) l = ranked(l, q, resLabel); return l.slice(0, 16).map(function(r){ return { l:resLabel(r), v:'id:' + r.id }; }); },
      resolve: function(q){ var l = resItems(T.data.group), m = /^id:(.+)$/.exec(String(q || '').trim());
        if(m){ var h = l.filter(function(r){ return r.id === m[1]; })[0]; return h ? h.id : null; }
        var t = norm(q), ex = l.filter(function(r){ return norm(resLabel(r)) === t; })[0]; if(ex) return ex.id; var c = ranked(l, q, resLabel); return c.length === 1 ? c[0].id : null; } },
    /* ---- Cahier d'expression écrite ---- */
    { k:'eclasse', skip: function(){ return !payIs('ee'); }, q:'Pour quelle **classe** est le cahier ?', choices:CLASSES_EE },
    /* ---- Numéro Mobile Money (visiteur sans compte) ---- */
    { k:'payeur', skip: function(){ return logged() || !(payIs('resumes') || payIs('ressources') || payIs('demarches') || payIs('ee')); },
      q:'Ton **numéro Mobile Money** pour le paiement (exemple : 0166181906) ?', err: function(){ return 'Numéro invalide : écris au moins 8 chiffres.'; }, parse: digitsOk }
  ],
  recap: function(){
    var d = T.data, L = [], btn = '💳 Payer maintenant';
    if(d.quoi === 'compte'){
      var gr = !tiersEnabled || String(d.type).indexOf('gratuit') === 0, pi = payPlanIndex(d), pl = PLANS[pi];
      var offert = !gr && currentPromo && currentPromo.active && currentPromo.freePlanIndex === pi;
      L.push('• ' + (logged() ? 'Abonnement' : 'Compte') + ' : **' + (gr ? (tiersEnabled ? accountTypeName('gratuit', 0) : 'Mon compte') : accountTypeName('premium', pl ? pl.days : 0)) + '**');
      L.push('• Prix : **' + (gr ? 'gratuit' : offert ? 'offert (promotion)' : (pl ? pl.price : '')) + '**');
      if(!logged()){ var cl = PAY_CLASSES.filter(function(c){ return c.k === d.cclasse; })[0]; L.push('• Classe : **' + (cl ? cl.l : '') + '**', '• Nom : **' + d.nom + '**', '• Prénom : **' + d.prenom + '**', '• Téléphone : **' + d.tel + '**'); }
      if(gr || offert) btn = '✅ Créer mon compte';
    } else if(d.quoi === 'ready'){
      L.push('• Fiches prêtes : **' + (d.rquoi === '*' ? 'toute la classe ' + d.rclasse : readyMatLabel(d.rclasse, d.rquoi) + ' — ' + d.rclasse) + '**');
      if(d.rformat) L.push('• Format : **' + (d.rformat === 'word' ? 'Word (.docx)' : 'PDF') + '**');
      L.push('• Nom sur les fiches : **' + d.rnom + '**', '• Prix : **' + readyPriceOf(d) + '**');
    } else if(d.quoi === 'resumes'){
      L.push('• Résumés : **' + (d.ztier === 'all' ? 'toutes les classes (CI → CM2)' : d.ztier === 'classe' ? 'toute la classe ' + d.zclasse : d.zmatiere + ' — ' + d.zclasse) + '**', '• Prix : **' + resumePriceOf(d.ztier) + '**');
    } else if(d.quoi === 'ressources'){
      var r = getResourcesCatalog().filter(function(x){ return x.id === d.res; })[0], g = (window.RESOURCE_GROUPS || {})[d.group] || {};
      L.push('• Ressource : **' + (d.rscope === 'group' ? (g.label || 'ressources') + ' — tous les niveaux' : (r ? resLabel(r) : d.res)) + '**', '• Prix : **' + (d.rscope === 'group' ? RESOURCE_PRICE_LABEL_GROUP : RESOURCE_PRICE_LABEL_ONE) + '**');
    } else if(d.quoi === 'demarches'){
      L.push('• **Toutes les démarches** (page de garde et nom de l’enseignant)', '• Prix : **' + DEM_ALL_PRICE_LABEL + '**, une seule fois');
    } else if(d.quoi === 'ee'){
      L.push('• Cahier d’expression écrite : **liste complète de la classe ' + d.eclasse + '**', '• Prix : **' + EE_LIST_PRICE_LABEL + '**, une seule fois');
    }
    if(d.payeur && L.length && !logged() && d.quoi !== 'compte' && d.quoi !== 'ready') L.push('• Numéro Mobile Money : **' + d.payeur + '**');
    say('Voici ce que tu veux payer :\n' + L.join('\n') + '\n\n' + (btn === '💳 Payer maintenant' ? 'Je t’ouvre ensuite la page de paiement sécurisée **FedaPay** (Mobile Money). Après le paiement, tu reviens ici, dans notre conversation.' : 'Ton code d’accès sera créé tout de suite.'),
      { chips:[ { l:btn, a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var d = T.data;
    function launch(msg, fn){ return cpLaunch(msg, fn); }
    function done(msg, extra){ busy(false); T = null; syncInput(); say(msg, extra); }
    if(d.payeur && !logged()){ try{ localStorage.setItem('fpb_payer_phone', d.payeur); }catch(e){} window.__fpbPayerPhone = d.payeur; }

    if(d.quoi === 'compte'){
      var se = getSession(), p = getProfile() || {};
      if(se && se.phone){
        p.nom = p.nom || se.nom || ''; p.prenom = p.prenom || se.prenom || ''; p.telephone = se.phone;
        selectedClasse = PAY_CLASSES.some(function(c){ return c.k === se.classe; }) ? se.classe : (selectedClasse || getPendingClasse() || 'ce1-cm2');
      } else {
        p.nom = d.nom; p.prenom = d.prenom; p.telephone = d.tel; selectedClasse = d.cclasse;
      }
      saveProfile(p);
      var gr = !tiersEnabled || String(d.type).indexOf('gratuit') === 0;
      if(gr && se){ done('Ton compte est déjà créé : il n’y a rien à payer. Tu peux voir tes accès ici.\n[[go:access]]'); return; }
      var pi = gr ? -1 : payPlanIndex(d), pl = PLANS[pi];
      if(!gr && !pl){ done('Je ne retrouve pas cette formule. Recommence, ou ouvre l’écran des comptes.\n[[go:subscribe]]'); return; }
      selectedPlanTier = gr ? 'gratuit' : 'premium';
      if(pl) selectedPlanDays = pl.days;
      var offert = !gr && currentPromo && currentPromo.active && currentPromo.freePlanIndex === pi;
      if(!gr && !offert && !AUTO_PAY_ENABLED){ done('Le paiement automatique est momentanément fermé. Je t’ouvre l’écran des comptes pour payer autrement.\n[[go:subscribe]]\n[[go:whatsapp]]'); return; }
      if(gr || offert){   // rien à payer : même parcours de création que l'écran
        done('C’est parti' + hi() + ' : je crée ton compte. Une vérification par code peut t’être demandée. Ton **code d’accès** s’affichera ensuite : note-le bien.');
        setTimeout(function(){ try{ fpbHelpClose(); }catch(e){} state = { view:'subscribe' }; render(); if(gr) registerFree(); else claimFreePlan(); }, 250);
        return;
      }
      await launch('Je prépare le paiement de **' + accountTypeName('premium', pl.days) + '** (' + pl.price + ').', function(){ return payAutomatically(); });
      return;
    }
    if(d.quoi === 'ready'){
      if(d.rquoi !== '*'){ var fr = false; try{ fr = readyFicheIsFree(d.rclasse, d.rquoi); }catch(e){} if(fr){ done('Bonne nouvelle : cette matière est **gratuite** pour le moment, il n’y a rien à payer. Ouvre les fiches prêtes pour la télécharger.\n[[go:ready]]'); return; } }
      try{ readyTeacherName = d.rnom; }catch(e){}
      if(d.rformat){ try{ readyFormat = d.rformat; localStorage.setItem('fpb_ready_format', d.rformat); }catch(e){} }
      try{ readyClasseSel = d.rclasse; readyMatiereSel = d.rquoi; }catch(e){}
      await launch('Je prépare le paiement des fiches prêtes (' + readyPriceOf(d) + ').', function(){ return startReadyFichePurchase(d.rclasse, d.rquoi, d.rquoi === '*' ? 'classe' : 'matiere'); });
      return;
    }
    if(d.quoi === 'resumes'){
      var bought = false;
      try{ bought = d.ztier === 'all' ? hasAllPurchased() : d.ztier === 'classe' ? hasClassePurchased(d.zclasse) : hasMatierePurchased(d.zclasse, d.zmatiere); }catch(e){}
      if(bought){ done('Tu as déjà accès à ces résumés : il n’y a rien à payer. Veux-tu que je t’en télécharge un ?', { chips:[ { l:'📝 Télécharger un résumé', a:'again:resumesDl' } ] }); return; }
      await launch('Je prépare le paiement des résumés (' + resumePriceOf(d.ztier) + ').', function(){ return startResumeBundlePurchase(d.ztier === 'all' ? null : d.zclasse, d.ztier === 'matiere' ? d.zmatiere : null, d.ztier); });
      return;
    }
    if(d.quoi === 'ressources'){
      await launch('Je prépare le paiement de la ressource (' + (d.rscope === 'group' ? RESOURCE_PRICE_LABEL_GROUP : RESOURCE_PRICE_LABEL_ONE) + ').', function(){ return buyResource(d.res, d.rscope === 'group' ? 'group' : 'resource'); });
      return;
    }
    if(d.quoi === 'demarches'){
      var un = false; try{ un = (typeof demTierUnlimited === 'function' && demTierUnlimited()) || isOwnerAccount(); }catch(e){}
      if(un){ done('Ton compte permet déjà de télécharger toutes les démarches : il n’y a rien à payer.', { chips:[ { l:'📄 Télécharger une démarche', a:'again:demarchesDl' } ] }); return; }
      await launch('Je prépare le paiement de toutes les démarches (' + DEM_ALL_PRICE_LABEL + ').', function(){ return buyDemarches('all'); });
      return;
    }
    if(d.quoi === 'ee'){
      await launch('Je prépare le paiement du cahier d’expression écrite de **' + d.eclasse + '** (' + EE_LIST_PRICE_LABEL + ').', function(){ return buyCahierEE(d.eclasse); });
      return;
    }
    done('Je n’ai pas compris ce que tu veux payer. Recommence.');
  }
};
/* ---------------- Lancement d'un paiement depuis le chat ---------------- */
async function cpLaunch(msg, fn){
  var handled = false;
  say(msg); busy(true);
  window.__fpbChatPay = function(kind, txId, url, ctx){ handled = true; window.__fpbChatPay = null; cpStart(kind, txId, url, ctx); return true; };
  try{ await fn(); }catch(e){ console.error(e); }
  window.__fpbChatPay = null; busy(false);
  if(handled){ T = null; syncInput(); return; }
  if(T){ T.phase = 'recap'; say('Le paiement n’a pas démarré. Veux-tu réessayer ?', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); }
}
function startTask(feat, intro){
  var A = AUTO[feat];
  T = { feat:feat, i:0, phase:'ask', data:{}, pre:{}, preList:null };
  try{ if(A.init) A.init(T); }catch(e){ console.error(e); }
  say(intro);
  while(T.i < A.steps.length && stepSkipped(A.steps[T.i])) T.i++;
  askStep();
}
function nameDefault(){ var n = accountName(); if(!n){ try{ n = clean(readyTeacherName || ''); }catch(e){} } return n; }

/* ---------------- Regrouper quelques fiches prêtes, entièrement dans le chat ---------------- */
function rgCount(){ var s = T.data.sel || {}; return Object.keys(s).reduce(function(n, k){ return n + s[k].length; }, 0); }
function rgNumbers(q, max){   // « 1, 3, 5-8 » ou « tout »
  var s = String(q || '').toLowerCase().trim(), out = [], i;
  if(/^(tout|toutes?|tous)\b/.test(s)){ for(i = 0; i < max; i++) out.push(i); return out; }
  s = s.replace(/\s*(?:-|–|\bà\b)\s*/g, '-').replace(/\bet\b/g, ',');
  if(!/^[\d\s,;.\-]+$/.test(s)) return null;
  var parts = s.split(/[\s,;.]+/).filter(Boolean);
  for(var p = 0; p < parts.length; p++){
    var m = /^(\d+)(?:-(\d+))?$/.exec(parts[p]); if(!m) return null;
    var a = +m[1], b = +(m[2] || m[1]); if(a < 1 || b > max || a > b) return null;
    for(i = a; i <= b; i++) if(out.indexOf(i - 1) < 0) out.push(i - 1);
  }
  return out.length ? out.sort(function(x, y){ return x - y; }) : null;
}
function rgList(){
  var q = norm(T.data.find || ''), L = [];
  (T.data.titles || []).forEach(function(x, i){ if(!q || norm(x.t + ' ' + (x.th || '') + ' ' + (x.s || '')).indexOf(q) >= 0) L.push((i + 1) + '. ' + x.t); });
  return L;
}
AUTO.regroup = {
  gated:false, kind:'regroup', label:'ton regroupement de fiches', generic:true,
  ready: function(){ return typeof readyPickPay === 'function'; },
  init: function(t){ t.data.sel = {}; var n = nameDefault(); if(n) t.data.gnom = n; },
  steps: [
    { k:'gclasse', q:'Pour quelle **classe** ?',
      pre: function(){ return loadReadyFichesData(); },
      noMatch:'Choisis la classe ci-dessous.',
      chipsFn: function(){ return READY_CLASSES.filter(function(c){ return readyKeys(c.key).length; }).map(function(c){ return { l:c.label, v:c.key }; }); },
      resolve: function(q){ var t = norm(q), ex = READY_CLASSES.filter(function(c){ return norm(c.key) === t || norm(c.label) === t; })[0]; return ex ? ex.key : null; } },
    { k:'gmatiere', q:'Quelle **matière** ?',
      noMatch:'Choisis la matière ci-dessous.',
      chipsFn: function(){ return readyKeys(T.data.gclasse).map(function(k){ return { l:readyMatLabel(T.data.gclasse, k), v:'k:' + k }; }); },
      resolve: function(q){ var ks = readyKeys(T.data.gclasse), m = /^k:(.+)$/.exec(String(q || '').trim()), k = m ? m[1] : ks.filter(function(x){ return norm(readyMatLabel(T.data.gclasse, x)) === norm(q); })[0]; if(!k || ks.indexOf(k) < 0) return null; T.data.find = ''; T.data.titles = null; return k; } },
    { k:'gtitres', free:true,
      pre: async function(){
        try{ await loadRegroupLib(); var doc = await window.FPBRegroup.fetchTitles(PAYMENT_API_BASE, T.data.gclasse, T.data.gmatiere); T.data.titles = doc ? doc.titles : []; }
        catch(e){ T.data.titles = []; }
      },
      qFn: function(){
        if(!(T.data.titles || []).length) return 'Le regroupement n’est pas disponible pour cette matière (ou le réseau a coupé). Touche **Annuler** puis recommence.';
        return 'Voici les fiches :\n' + rgList().join('\n') + '\n\nÉcris les **numéros** voulus (exemple : 1, 3, 5-8), ou **tout**. Tu peux aussi écrire un mot pour chercher un titre.';
      },
      parse: function(q){
        var r = rgNumbers(q, (T.data.titles || []).length); if(r && r.length){ T.data.sel[T.data.gmatiere] = r; return r; }
        var old = T.data.find; T.data.find = clean(q); if(!rgList().length) T.data.find = old; return null; },
      err: function(){ return 'Fiches trouvées :\n' + rgList().join('\n') + '\n\nÉcris les **numéros** voulus (exemple : 1, 3, 5-8) ou **tout**.'; } },
    { k:'gnom', q:'Quel **nom** écrire sur les fiches (« Par : » et filigrane) ?', err: function(){ return 'Écris le nom à mettre sur les fiches.'; }, parse: function(q){ var t = clean(q); return t.length >= 3 ? t.slice(0, 80) : null; } }
  ],
  recap: function(){
    var d = T.data, n = rgCount(), owner = isOwnerAccount();
    var lines = Object.keys(d.sel).map(function(k){ return '• ' + readyMatLabel(d.gclasse, k) + ' : **' + d.sel[k].length + '** fiche(s)'; });
    say('Ton regroupement (' + d.gclasse + ') :\n' + lines.join('\n') + '\n• Nom : **' + d.gnom + '**\n• Total : **' + n + '** fiche(s)\n• Prix : **' + (owner ? 'gratuit (propriétaire)' : readySelPriceLabel(n)) + '**',
      { chips:[ { l: owner ? 'Créer mon PDF' : '💳 Payer maintenant', a:'go' }, { l:'➕ Une autre matière', a:'rg-more' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var d = T.data, sel = {};
    Object.keys(d.sel).forEach(function(k){ sel[d.gclasse + '::' + k] = d.sel[k]; });
    busy(true); try{ await fetchPlans(); }catch(e){} busy(false);
    if(!fichePreteVisible()){ T = null; syncInput(); say(RG_OFF); return; }
    readyPick.classe = d.gclasse; readyPick.sel = sel; readyPick.name = d.gnom; readyPick.busy = false;
    if(isOwnerAccount()){ busy(true); await readyPickPay(); busy(false); T = null; syncInput(); say('Ton PDF est prêt ✅'); return; }
    await cpLaunch('Je prépare le paiement de ton regroupement (' + readySelPriceLabel(rgCount()) + ').', readyPickPay);
  }
};
var RG_OFF = 'Les fiches prêtes sont désactivées pour le moment : le regroupement n’est pas disponible.';
async function startRegroup(){
  T = null; syncInput(); busy(true);
  try{ await fetchPlans(); }catch(e){}   // dernier réglage de l’admin
  busy(false);
  try{ if(!fichePreteVisible()){ say(RG_OFF); return; } }catch(e){}
  startTask('regroup', 'D’accord' + hi() + ', on regroupe tes fiches ici. Le prix est de ' + READY_SEL_PRICE + ' F par lot de ' + READY_SEL_LOT + ' fiches.');
}

/* ---------------- Commande des fiches en version papier, entièrement dans le chat ---------------- */
function ppForm(){
  var d = T.data, sel = {};
  (Array.isArray(d.pkeys) ? d.pkeys : []).forEach(function(k){ sel[k] = true; });
  paperForm = { classe:d.pclasse, papier:d.papier || '', toutes:d.pkeys === '*', sel:sel, nomFiche:d.pnom || '', adresse:d.adresse || '', whatsapp:d.whatsapp || '', pay:'' };
  return paperCompute();
}
async function ppPages(){
  try{ var d = await (await fetch(PAYMENT_API_BASE + '/api/paper-order-config')).json(); if(d && d.ok) paperCfg = d; }catch(e){}
  var miss = ppForm().chosen.filter(function(m){ return !m.pages; }).map(function(m){ return T.data.pclasse + '::' + m.key; });
  for(var i = 0; i < miss.length; i += 12){
    try{ var r = await (await fetch(PAYMENT_API_BASE + '/api/paper-count-pages', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ keys: miss.slice(i, i + 12) }) })).json();
      if(r && r.ok && r.pages){ paperCfg = paperCfg || { pages:{} }; paperCfg.pages = Object.assign({}, paperCfg.pages || {}, r.pages); } }catch(e){}
  }
}
AUTO.papier = {
  gated:false, kind:'papier', label:'ta commande papier', generic:true,
  ready: function(){ return typeof submitPaperOrder === 'function'; },
  init: function(t){ var n = nameDefault(); if(n) t.data.pnom = n; var s = getSession(); if(s && s.phone) t.data.whatsapp = String(s.phone).replace(/\D/g, ''); },
  steps: [
    { k:'pclasse', q:'Pour quelle **classe** sont les fiches à imprimer ?',
      pre: function(){ return loadReadyFichesData(); },
      noMatch:'Choisis la classe ci-dessous.',
      chipsFn: function(){ return READY_CLASSES.map(function(c){ return { l:c.label, v:c.key }; }); },
      resolve: function(q){ var t = norm(q), ex = READY_CLASSES.filter(function(c){ return norm(c.key) === t || norm(c.label) === t; })[0]; return ex ? ex.key : null; } },
    { k:'pkeys', free:true,
      qFn: function(){ return 'Quelles **matières** ?\n' + readyKeys(T.data.pclasse).map(function(k, i){ return (i + 1) + '. ' + readyMatLabel(T.data.pclasse, k); }).join('\n') + '\n\nTouche **Toutes les matières** ou écris les numéros (exemple : 1, 3).'; },
      chipsFn: function(){ return [ { l:'Toutes les matières', v:'tout' } ]; },
      parse: function(q){ var ks = readyKeys(T.data.pclasse), r = rgNumbers(q, ks.length); if(!r) return null; return r.length === ks.length ? '*' : r.map(function(i){ return ks[i]; }); },
      err: function(){ return 'Écris les numéros des matières (exemple : 1, 3) ou **tout**.'; } },
    { k:'papier', q:'**Ram blanc** ou **ram couleur** ?',
      noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ return [ { l:'Ram blanc', v:'blanc' }, { l:'Ram couleur', v:'couleur' } ]; },
      resolve: function(q){ var t = norm(q); return /blanc/.test(t) ? 'blanc' : /couleur/.test(t) ? 'couleur' : null; } },
    { k:'pnom', q:'Quel **nom** afficher sur les fiches ?', free:true, err: function(){ return 'Écris le nom à afficher.'; }, parse: textOk },
    { k:'whatsapp', q:'Ton **numéro WhatsApp** ?', err: function(){ return 'Numéro invalide : au moins 8 chiffres.'; }, parse: digitsOk },
    { k:'adresse', q:'**Adresse de livraison** (ville, quartier, repère ou nom de l’école) ?', free:true, err: function(){ return 'Écris l’adresse de livraison.'; }, parse: function(q){ var t = clean(q); return t.length >= 3 ? t.slice(0, 240) : null; } },
    { k:'ppay', q:'Comment veux-tu payer ?', pre: function(){ return ppPages(); },
      noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ var c = ppForm(); if(!c.total) return [ { l:'Enregistrer (montant à confirmer)', v:'none' } ];
        return [ { l:'FedaPay — tout (' + paperMoney(c.total) + ')', v:'total' }, { l:'FedaPay — un acompte', v:'partial' }, { l:'Dépôt MTN (capture d’écran)', v:'manuel' } ]; },
      resolve: function(q){ var t = norm(q); if(!ppForm().total) return /none|enregistrer/.test(t) ? 'none' : null; return /partial|acompte/.test(t) ? 'partial' : /manuel|depot|mtn/.test(t) ? 'manuel' : /total|tout|fedapay/.test(t) ? 'total' : null; } },
    { k:'pamount', skip: function(){ return T.data.ppay !== 'partial'; }, qFn: function(){ return 'Quel **montant** payer maintenant ? (minimum ' + paperMoney(paperMin()) + ')'; },
      err: function(){ return 'Écris un montant d’au moins ' + paperMoney(paperMin()) + '.'; }, parse: function(q){ var n = Number(String(q).replace(/\D/g, '')); return n >= paperMin() ? n : null; } }
  ],
  recap: function(){
    var d = T.data, c = ppForm();
    say('Ta commande :\n• Classe : **' + d.pclasse + '**\n• Matières : **' + (d.pkeys === '*' ? 'toutes' : d.pkeys.map(function(k){ return readyMatLabel(d.pclasse, k); }).join(', ')) + '**\n• Papier : **' + PAPER_LABEL[d.papier] + '**\n• Pages : **' + (c.exactPages || 'à confirmer') + '**\n• Total : **' + (c.total ? paperMoney(c.total) : 'à confirmer par l’équipe') + '**' + (d.ppay === 'partial' ? '\n• Acompte : **' + paperMoney(d.pamount) + '**' : '') + '\n• Nom : **' + d.pnom + '**\n• WhatsApp : **' + d.whatsapp + '**\n• Livraison : **' + d.adresse + '**'
      + (d.ppay === 'manuel' ? '\n\nFais ton dépôt MTN au **0166661846** (KINVOEDO FREJUS), puis ajoute la capture d’écran.' : ''),
      { chips:[ d.ppay === 'manuel' ? { l:'📎 Ajouter la capture et valider', a:'pp-proof' } : { l: d.ppay === 'none' ? 'Enregistrer ma commande' : '💳 Valider et payer', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var task = T, d = T.data, retry = { chips:[ { l:'Réessayer', a: d.ppay === 'manuel' ? 'pp-proof' : 'go' }, { l:'Annuler', a:'cancel' } ] };
    busy(true);
    try{
      if(!d.order){
        var c = ppForm();
        var res = await fetch(PAYMENT_API_BASE + '/api/create-paper-order', { method:'POST', headers:{ 'Content-Type':'application/json' },
          body: JSON.stringify({ classe:d.pclasse, papier:d.papier, toutes:d.pkeys === '*', matieres:c.chosen.map(function(m){ return m.key; }), nomFiche:d.pnom, adresse:d.adresse, whatsapp:d.whatsapp, payMode: d.ppay === 'manuel' ? 'manuel' : d.ppay === 'none' ? null : 'auto' }) });
        var j = await res.json();
        if(!res.ok || !j.ok) throw new Error(j.error || 'Impossible d’enregistrer la commande.');
        d.order = j.order;
        try{ localStorage.setItem(PAPER_KEY, JSON.stringify({ numero:j.order.numero, whatsapp:j.order.whatsapp })); }catch(e){}
      }
      paperOrder = d.order;
      if(d.ppay === 'total' || d.ppay === 'partial'){
        busy(false);
        await cpLaunch('Commande **' + d.order.numero + '** enregistrée. Je prépare le paiement.', function(){ return paperPay(d.ppay, d.pamount, false); });
        return;
      }
      if(d.ppay === 'manuel') await paperUploadProof(paperProofBlob);
      busy(false); if(T !== task) return;
      T = null; syncInput();
      say('Commande **' + d.order.numero + '** enregistrée ✅' + (d.ppay === 'manuel' ? ' Ta capture est envoyée, l’équipe va vérifier le dépôt.' : '') + ' Envoie-la maintenant à l’équipe sur WhatsApp.', { waLink: paperWhatsAppUrl(paperOrder) });
    }catch(e){ console.error(e); busy(false); if(T === task) say(e.message || 'La commande n’a pas abouti. Réessaie.', retry); }
  }
};
function ppProof(){
  var task = T, i = document.createElement('input');
  i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none';
  i.onchange = async function(){
    var f = i.files && i.files[0]; i.remove();
    if(!f || T !== task) return;
    try{ paperProofBlob = await paperCompressImage(f); }catch(e){ say('Image illisible. Choisis une autre capture.', { chips:[ { l:'📎 Ajouter la capture', a:'pp-proof' }, { l:'Annuler', a:'cancel' } ] }); return; }
    generate();
  };
  document.body.appendChild(i); i.click();
  say('Choisis la capture d’écran de ton dépôt.', { chips:[ { l:'📎 Choisir de nouveau', a:'pp-proof' }, { l:'Annuler', a:'cancel' } ] });
}
function startPaper(){ startTask('papier', 'D’accord' + hi() + ', on prépare ta commande papier ici même.'); }

/* ---------------- Suggestion / signalement, envoyé depuis le chat ---------------- */
var SUG_RE = /(envoy|faire|fais|j.?ai|laisser|transmettre|donner)[^.!?]{0,25}\b(suggestion|signalement|r[ée]clamation)|\bsignaler\b|proposer une (correction|am[ée]lioration|id[ée]e)|^suggestion/i;
var PRINT_RE = /(imprim|impression|cartonn|version papier)[^.!?]{0,40}(r[ée]sum|ressource)|(r[ée]sum|ressource)[^.!?]{0,40}(imprim|impression|cartonn|version papier)/i;
AUTO.suggestion = {
  gated:false, kind:'suggestion', label:'ton message à l’équipe', generic:true,
  ready: function(){ return true; },
  steps: [
    { k:'stype', q:'De quoi s’agit-il ?', noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ return SUGGESTION_TYPES.map(function(x){ return { l:x.label, v:x.key }; }); },
      resolve: function(q){ var n = norm(q), x = SUGGESTION_TYPES.filter(function(y){ return y.key === q || norm(y.label) === n; })[0]; if(x) return x.key; return /erreur|bug|faute/.test(n) ? 'erreur' : /correct/.test(n) ? 'correction' : /suggest|idee/.test(n) ? 'suggestion' : /autre/.test(n) ? 'autre' : null; } },
    { k:'smsg', free:true, raw:true, q:'Écris ton **message** (précise la classe, la matière ou le titre de la fiche si c’est utile).', err: function(){ return 'Ton message est trop court. Décris-le un peu plus.'; }, parse: function(q){ var m = clean(q); return m.length >= 5 ? m.slice(0, 3000) : null; } },
    { k:'sphone', skip: function(){ return logged(); }, free:true, q:'Un **numéro WhatsApp** pour te répondre ? (facultatif)', chipsFn: function(){ return [ { l:'Sans numéro', v:'non' } ]; },
      err: function(){ return 'Écris au moins 8 chiffres, ou touche « Sans numéro ».'; }, parse: function(q){ return /^(non|sans)/i.test(q) ? '-' : digitsOk(q); } }
  ],
  recap: function(){
    var d = T.data, x = SUGGESTION_TYPES.filter(function(y){ return y.key === d.stype; })[0];
    say('Voici ton message (**' + (x ? x.label : d.stype) + '**) :\n' + d.smsg, { chips:[ { l:'📨 Envoyer', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var task = T, d = T.data, s = getSession() || {};
    busy(true);
    try{
      var res = await fetch(PAYMENT_API_BASE + '/api/submit-suggestion', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ type:d.stype, concerne:'', classe:'', matiere:'', message:d.smsg, nom: clean((s.prenom || '') + ' ' + (s.nom || '')), phone: s.phone || (d.sphone && d.sphone !== '-' ? d.sphone : '') }) });
      var j = await res.json().catch(function(){ return {}; });
      if(!res.ok || !j.ok) throw new Error(j.error || 'Impossible d’envoyer le message.');
      busy(false); if(T !== task) return; T = null; syncInput();
      say('Ton message est envoyé à l’équipe ✅ Merci' + hi() + ' !' + (j.numero ? ' Référence : **' + j.numero + '**.' : ''));
    }catch(e){ console.error(e); busy(false); if(T !== task) return; T.phase = 'recap'; say((e.message || 'L’envoi n’a pas abouti.') + ' Ton message est conservé.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); }
  }
};

/* ---------------- Modifier son profil (sauf le nom), entièrement dans le chat (11/12/2026) ----------------
   Même enregistrement que le bouton « Mes informations » : POST /api/profile-update (un seul champ à la fois).
   Le nom et le prénom ne sont JAMAIS modifiables ici (ils figurent sur les fiches) : le serveur les refuse aussi. */
var PROFIL_FIELDS = [
  { key:'ecole',     label:'École',                    max:120, re:/\becole\b/,                            ask:'Quel est le nom de ton **école** ?' },
  { key:'circ',      label:'Circonscription scolaire', max:80,  re:/circonscription|\bcirc\b/,             ask:'Quelle est ta **circonscription scolaire** ?' },
  { key:'classe',    label:'Classe tenue',             max:20,  re:/\bclasse\b/,                           ask:'Quelle **classe** tiens-tu cette année ?' },
  { key:'directeur', label:'Nom du Directeur',         max:80,  re:/directeur|directrice/,                 ask:'Quel est le **nom du Directeur** (ou de la Directrice) ?' },
  { key:'fonction',  label:'Fonction',                 max:80,  re:/fonction|\bposte\b/,                   ask:'Quelle est ta **fonction** ? (exemple : Instituteur, Directeur)' },
  { key:'ville',     label:'Ville',                    max:80,  re:/\bville\b|commune|localite/,           ask:'Dans quelle **ville** travailles-tu ?' },
  { key:'bio',       label:'Présentation',             max:500, re:/presentation|\bbio\b|description/,     ask:'Écris ta **présentation** (500 caractères au maximum).' },
  { key:'email',     label:'E-mail',                   max:120, re:/e.?mail|courriel|\bmail\b/,            ask:'Quelle est ton **adresse e-mail** ?' },
  { key:'whatsapp',  label:'WhatsApp',                 max:30,  re:/whatsapp/,                             ask:'Quel est ton **numéro WhatsApp** ? (exemple : 0197001234 ou +33612345678)' }
];
var PROFIL_BY = {}; PROFIL_FIELDS.forEach(function(f){ PROFIL_BY[f.key] = f; });
var PROFIL_CLASSES = ['Maternelle','CI','CP','CE1','CE2','CM1','CM2'];
var PROFIL_RE = /(modifi|chang|mett|\bmets?\b|mise?\s+[àa]\s+jour|actualis|corrig|compl[ée]t|renseign|enregistr)[^.!?]{0,40}(\bprofil\b|[ée]cole|circonscription|\bma\s+classe\b|\bclasse\s+(?:tenue|que\s+je\s+tiens)|directeur|directrice|\bville\b|\bfonction\b|pr[ée]sentation|e-?mail|\bmail\b|whatsapp)/i;
var PROFIL_NOT = /fiche|planif|statistique|liste|[ée]preuve|cahier|r[ée]sum|d[ée]marche|ressource|int[ée]gration|point\s+d.?ex[ée]cution/i;
var PROFIL_NOM_RE = /(modifi|chang|corrig)[^.!?]{0,30}\b(mon\s+nom|mon\s+pr[ée]nom|mes\s+nom|nom\s+et\s+pr[ée]nom)/i;
function profilIntent(q){ q = String(q || ''); return q.length < 160 && !QUESTION_RE.test(q) && PROFIL_RE.test(q) && !PROFIL_NOT.test(q); }
function profilFieldOf(q){
  var t = norm(q); if(!t) return null;
  var ex = PROFIL_FIELDS.filter(function(f){ return f.key === t || norm(f.label) === t; })[0];
  if(ex) return ex;
  return PROFIL_FIELDS.filter(function(f){ return f.re.test(t); })[0] || null;
}
function profilErr(j){
  var r = j && (j.reason || j.error);
  if(r === 'invalid' || r === 'inactive') return 'Ta session n’est plus valide : déconnecte-toi puis reconnecte-toi.';
  return (j && j.error) || 'La mise à jour n’a pas abouti.';
}
function startProfil(rawQ){
  var se = null; try{ se = getSession(); }catch(e){}
  if(!se || !se.phone || !se.code){ say('Pour modifier ton profil, il faut être connecté.\n[[go:login]]'); return; }
  T = { feat:'profil', i:0, phase:'ask', data:{}, pre:{}, preList:null };
  var f = profilFieldOf(rawQ); if(f){ T.data.pchamp = f.key; T.pre.pchamp = true; }
  say('D’accord' + hi() + ', on met à jour ton profil ici même. Ton **nom** ne change pas : c’est celui de ton inscription.');
  var st = AUTO.profil.steps; while(T.i < st.length && stepSkipped(st[T.i])) T.i++;
  askStep();
}
AUTO.profil = {
  gated:false, kind:'profil', label:'la mise à jour de ton profil', generic:true,
  ready: function(){ return true; },
  steps: [
    { k:'pchamp', q:'Que veux-tu modifier dans ton profil ?', noMatch:'Je n’ai pas compris. Choisis ci-dessous (le nom ne peut pas être modifié ici).',
      chipsFn: function(){ return PROFIL_FIELDS.map(function(x){ return { l:x.label, v:x.key }; }); },
      resolve: function(q){ var x = profilFieldOf(q); return x ? x.key : null; } },
    { k:'pval', free:true, raw:true,
      qFn: function(){
        var f = PROFIL_BY[T.data.pchamp] || {}, cur = '';
        try{ if(typeof fpbPI === 'function' && ['ecole','circ','classe','directeur','fonction','ville'].indexOf(f.key) >= 0) cur = fpbPI(f.key); }catch(e){}
        return (f.ask || 'Écris la nouvelle valeur.') + (cur ? '\nActuellement : **' + cur + '**.' : '');
      },
      chipsFn: function(){
        var f = PROFIL_BY[T.data.pchamp] || {};
        if(f.key === 'classe') return PROFIL_CLASSES.map(function(c){ return { l:c, v:c }; });
        return [ { l:'Effacer ce champ', v:'effacer' } ];
      },
      err: function(){
        var k = T.data.pchamp;
        return k === 'classe' ? 'Choisis une classe : Maternelle, CI, CP, CE1, CE2, CM1 ou CM2.'
          : k === 'email' ? 'Cette adresse e-mail n’est pas valide. Exemple : nom@exemple.com'
          : k === 'whatsapp' ? 'Numéro WhatsApp invalide. Exemple : 0197001234 ou +33612345678'
          : 'C’est trop court. Écris au moins 2 caractères, ou touche « Effacer ce champ ».';
      },
      parse: function(q){
        var f = PROFIL_BY[T.data.pchamp]; if(!f) return null;
        var t = f.key === 'bio' ? String(q || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim() : clean(q);
        if(/^(effacer|effacer ce champ|vider|supprimer|retirer|aucun|aucune|vide)$/i.test(t)) return '-';
        if(f.key === 'classe') return classOf(t.toUpperCase()) || null;
        if(f.key === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? t.slice(0, f.max) : null;
        if(f.key === 'whatsapp') return (/^\+?[\d\s.\-()]{8,25}$/.test(t) && t.replace(/\D/g, '').length >= 8) ? t.slice(0, f.max) : null;
        return t.length >= 2 ? t.slice(0, f.max) : null;
      } }
  ],
  recap: function(){
    var d = T.data, f = PROFIL_BY[d.pchamp] || { label:'Champ' };
    say('Voici la modification :\n• ' + f.label + ' : **' + (d.pval === '-' ? '(vide)' : d.pval) + '**\n\nTon nom ne change pas. Si tout est bon, j’enregistre.',
      { chips:[ { l:'✅ Enregistrer', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var task = T, d = T.data, s = null, f = PROFIL_BY[d.pchamp];
    try{ s = getSession(); }catch(e){}
    if(!s || !s.phone || !s.code){ T = null; syncInput(); say('Ta session a expiré. Reconnecte-toi pour modifier ton profil.\n[[go:login]]'); return; }
    busy(true);
    try{
      var body = { phone: s.phone, code: s.code };
      body[f.key] = d.pval === '-' ? '' : d.pval;
      var res = await fetch(PAYMENT_API_BASE + '/api/profile-update', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) });
      var j = await res.json().catch(function(){ return {}; });
      if(!res.ok || !j.ok) throw new Error(profilErr(j));
      busy(false); if(T !== task) return; T = null; syncInput();
      /* Même mise à jour locale que le bouton « Mes informations » : l'école, la circonscription, la classe et le Directeur s'écrivent ensuite sur les PDF. */
      try{ if(typeof fpbProfInfoStore === 'function') fpbProfInfoStore(j.profile); }catch(e){}
      try{ if(typeof fpbProf !== 'undefined') fpbProf = j.profile; }catch(e){}
      say('Ton profil est à jour ✅ **' + f.label + '** : ' + (d.pval === '-' ? '(vide)' : '**' + d.pval + '**') + '.' + (['ecole','circ','classe','directeur'].indexOf(f.key) >= 0 ? ' Cette information s’écrira désormais toute seule sur tes documents.' : ''),
        { chips:[ { l:'✏️ Modifier autre chose', a:'prof-again' } ] });
    }catch(e){
      console.error(e); busy(false); if(T !== task) return; T.phase = 'recap';
      say((e.message || 'La mise à jour n’a pas abouti.') + ' Ta modification est conservée.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
    }
  }
};

/* ---------------- Devenir Ambassadeur, suivi de la demande et suivi de la commande papier, entièrement dans le chat (10/12/2026) ---------------- */
var AMB_RE = /(devenir|d[ée]poser|faire|envoyer|soumettre|candidat)[^.!?]{0,30}\bambassad|\bambassad\w*[^.!?]{0,25}(inscri|candidature|demande)|candidature[^.!?]{0,25}ambassad/i;
var AMB_TRACK_RE = /(suivi|suivre|statut|[ée]tat|avancement|o[uù]\s+en\s+est)[^.!?]{0,60}ambassad|ambassad[^.!?]{0,60}(suivi|suivre|statut|[ée]tat|avancement|o[uù]\s+en\s+est|accept[ée]|valid[ée]|r[ée]ponse)/i;
var PAP_TRACK_RE = /(suivi|suivre|statut|[ée]tat|avancement|o[uù]\s+en\s+est|livraison|re[çc]u)[^.!?]{0,60}(\bcommandes?\b|impression)|(\bcommandes?\b|impression)[^.!?]{0,60}(suivi|suivre|statut|[ée]tat|avancement|o[uù]\s+en\s+est|livr[ée]e?\b|re[çc]u\b|pr[êe]te)/i;
function trackIntent(q){
  q = String(q || ''); if(q.length > 160) return null;
  if(AMB_TRACK_RE.test(q)) return 'amb';
  if(PAP_TRACK_RE.test(q)) return 'paper';
  return null;
}
function parseAmbNum(q){ var m = /amb\D*(\d{4})\D*(\d{1,6})/i.exec(String(q || '')); return m ? 'AMB-' + m[1] + '-' + String(m[2]).padStart(4, '0') : ''; }
function parsePapNum(q){ var m = /(pap|imp)\D*(\d{4})\D*(\d{1,6})/i.exec(String(q || '')); return m ? m[1].toUpperCase() + '-' + m[2] + '-' + String(m[3]).padStart(4, '0') : ''; }
function dateFr(ts){ try{ return ts ? new Date(ts).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' }) : ''; }catch(e){ return ''; } }
function emailOk(q){ var t = clean(q); if(/^(non|sans|aucun|passer)/i.test(t)) return '-'; return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? t.slice(0, 120) : null; }
function textLong(q){ var t = clean(q); return t.length >= 2 ? t.slice(0, 120) : null; }

/* --- Devenir Ambassadeur : même enregistrement que l'écran (/api/submit-ambassador), numéro de traitement, PDF récapitulatif, message WhatsApp --- */
AUTO.ambassadeur = {
  gated:false, kind:'ambassadeur', label:'ta demande d’Ambassadeur', generic:true,
  init: function(t){
    var s = null, p = null;
    try{ s = getSession(); }catch(e){}
    try{ p = getProfile(); }catch(e){}
    s = s || {}; p = p || {};
    if(s.nom) t.data.nom = clean(s.nom).slice(0, 60);
    if(s.prenom) t.data.prenoms = clean(s.prenom).slice(0, 60);
    if(s.phone) t.data.phone = String(s.phone).replace(/\D/g, '');
    if(p.email) t.data.email = clean(p.email).slice(0, 120);
  },
  steps: [
    { k:'nom', free:true, q:'Quel est ton **nom** de famille ?', err: function(){ return 'Écris ton nom (au moins 2 lettres).'; }, parse: textOk },
    { k:'prenoms', free:true, q:'Quels sont tes **prénoms** ?', err: function(){ return 'Écris tes prénoms (au moins 2 lettres).'; }, parse: textOk },
    { k:'statut', q:'Quel est ton **statut** ?', noMatch:'Choisis ton statut ci-dessous.',
      chipsFn: function(){ return AMBASSADOR_STATUTS.map(function(x){ return { l:x, v:x }; }); },
      resolve: function(q){ var n = norm(q).replace(/ /g, ''); return AMBASSADOR_STATUTS.filter(function(x){ return norm(x) === n; })[0] || null; } },
    { k:'fonction', q:'Quelle est ta **fonction** ?', noMatch:'Choisis ta fonction ci-dessous.',
      chipsFn: function(){ return AMBASSADOR_FONCTIONS.map(function(x){ return { l: x === 'CP' ? 'CP (conseiller pédagogique)' : x, v:x }; }); },
      resolve: function(q){
        var n = norm(q), ex = AMBASSADOR_FONCTIONS.filter(function(x){ return norm(x) === n; })[0];
        if(ex) return ex;
        var pick = function(re){ return AMBASSADOR_FONCTIONS.filter(function(x){ return re.test(x); })[0] || null; };
        if(/enseignant|classe/.test(n)) return pick(/^enseignant/i);
        if(/directeur|directrice/.test(n)) return pick(/^directeur/i);
        if(/inspect/.test(n)) return pick(/^inspecteur/i);
        if(/conseiller|pedagog/.test(n)) return pick(/^cp$/i);
        return null;
      } },
    { k:'residence', free:true, q:'Où **habites-tu** (ta résidence) ?', err: function(){ return 'Écris ton lieu de résidence.'; }, parse: textLong },
    { k:'lieu', free:true, q:'Tu veux devenir Ambassadeur de **quel lieu** ? (commune, circonscription scolaire, école…)', err: function(){ return 'Précise le lieu (commune, circonscription, école…).'; }, parse: textLong },
    { k:'phone', q:'Ton **numéro WhatsApp** ? (c’est là que l’équipe t’enverra ton code si ta demande est acceptée)', err: function(){ return 'Numéro invalide : au moins 8 chiffres.'; }, parse: digitsOk },
    { k:'email', free:true, optional:true, q:'Ton **email** ? (facultatif)', err: function(){ return 'Adresse email invalide. Écris-la correctement, ou touche **Passer**.'; }, parse: emailOk }
  ],
  recap: function(){
    var d = T.data;
    say('Voici ta demande d’Ambassadeur :\n• Nom : **' + d.nom + '**\n• Prénoms : **' + d.prenoms + '**\n• Statut : **' + d.statut + '**\n• Fonction : **' + d.fonction + '**\n• Résidence : **' + d.residence + '**\n• Ambassadeur de : **' + d.lieu + '**\n• WhatsApp : **' + d.phone + '**' + (d.email && d.email !== '-' ? '\n• Email : **' + d.email + '**' : ''),
      { chips:[ { l:'📨 Envoyer ma demande', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var task = T, d = T.data, retry = { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] };
    busy(true);
    try{
      var res = await fetch(PAYMENT_API_BASE + '/api/submit-ambassador', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ nom:d.nom, prenoms:d.prenoms, statut:d.statut, fonction:d.fonction, residence:d.residence, lieu:d.lieu, phone:d.phone, email: d.email && d.email !== '-' ? d.email : '' }) });
      var j = await res.json().catch(function(){ return {}; });
      if(!res.ok || !j.ok) throw new Error(j.error || 'Impossible d’enregistrer la demande.');
      var a = j.ambassador || {};
      try{ localStorage.setItem(AMB_TRACK_KEY, JSON.stringify({ numero:a.numero, phone:a.phone || d.phone })); }catch(e){}
      var pdfId = null;
      try{
        var bytes = await buildAmbassadorPdf(a);
        pdfId = 'p' + Date.now();
        PDFS[pdfId] = { blob:new Blob([bytes], { type:'application/pdf' }), filename:'Ambassadeur-FicheProBot-' + a.numero + '.pdf' };
      }catch(e){ console.error(e); pdfId = null; }
      busy(false); if(T !== task) return;
      T = null; syncInput();
      var extra = { chips:[ { l:'🔎 Suivre ma demande', a:'amb-track' } ] };
      try{ extra.waLink = ambassadorWhatsAppUrl(a); }catch(e){}
      if(pdfId) extra.pdfId = pdfId;
      say((j.already ? 'Ta demande avait déjà été envoyée il y a un instant, je ne l’ai pas dupliquée. ' : 'Ta demande d’Ambassadeur est **enregistrée** ✅ ') + 'Merci' + hi() + ' ! Ton **numéro de traitement** : **' + a.numero + '**.\nTouche **Ouvrir WhatsApp** et envoie le message tel quel : ta demande arrive directement chez l’équipe. ' + (pdfId ? 'Ton récapitulatif PDF est téléchargeable ci-dessous. ' : '') + 'Tu peux me demander à tout moment « Où en est ma demande d’Ambassadeur ? ».', extra);
    }catch(e){ console.error(e); busy(false); if(T === task){ T.phase = 'recap'; say((e.message || 'L’envoi n’a pas abouti.') + ' Tes réponses sont conservées.', retry); } }
  }
};

/* --- Suivi de la demande d'Ambassadeur (/api/ambassador-status : statut seulement, jamais le code d'accès) --- */
function savedAmb(){ try{ return JSON.parse(localStorage.getItem(AMB_TRACK_KEY) || 'null') || {}; }catch(e){ return {}; } }
AUTO.ambSuivi = {
  gated:false, kind:'ambSuivi', label:'le suivi de ta demande d’Ambassadeur', generic:true,
  init: function(t){ var sv = savedAmb(); if(sv.numero || sv.phone){ t.data.ref = sv.numero || sv.phone; t.data.phone = sv.phone || ''; } },
  steps: [
    { k:'ref', free:true, q:'Donne-moi ton **numéro de traitement** (exemple : AMB-2026-0001) ou le **numéro WhatsApp** utilisé dans ta demande.',
      err: function(){ return 'Je n’ai pas reconnu ce numéro. Écris le numéro de traitement (AMB-AAAA-NNNN) ou ton numéro WhatsApp (8 chiffres au moins).'; },
      parse: function(q){ return parseAmbNum(q) || digitsOk(q); } }
  ],
  recap: function(){ if(T.data.failed){ say('Touche **Réessayer**, ou **Corriger** pour changer le numéro.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Corriger', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); } else generate(); },
  run: async function(){
    var task = T, d = T.data, ref = String(d.ref || ''), numero = /^AMB-/i.test(ref) ? ref : '', phone = numero ? String(d.phone || '') : ref;
    d.failed = false; busy(true);
    try{
      var res = await fetch(PAYMENT_API_BASE + '/api/ambassador-status', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ numero:numero, phone:phone }) });
      var j = await res.json().catch(function(){ return {}; });
      busy(false); if(T !== task) return;
      if(!res.ok || !j.ok){ d.failed = true; T.phase = 'recap'; say((j.error || 'Aucune demande trouvée avec ces informations.') + ' Vérifie le numéro de traitement (AMB-AAAA-NNNN) ou le numéro WhatsApp de ta demande.', { chips:[ { l:'Corriger le numéro', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return; }
      var r = j.ambassador || {}, pr = r.prenoms ? ' ' + r.prenoms : hi(), st = r.status, txt;
      try{ localStorage.setItem(AMB_TRACK_KEY, JSON.stringify({ numero: r.numero || numero, phone:phone })); }catch(e){}
      if(st === 'accepte') txt = '🎉 **Demande acceptée !** Félicitations' + pr + ' ! Ton code ambassadeur t’est envoyé par l’équipe sur le numéro WhatsApp de ta demande. Connecte-toi avec ce numéro et ce code.' + (r.expiryTs ? ' Accès ambassadeur valable jusqu’au **' + dateFr(r.expiryTs) + '** (renouvelable).' : '');
      else if(st === 'contacte') txt = '💬 **Demande en cours d’étude.** ' + (pr.trim() || 'Bonjour') + ', l’équipe FicheProBot est entrée en contact avec toi. Ta demande est en cours d’étude.';
      else if(st === 'refuse') txt = 'ℹ️ **Demande non retenue** pour le moment. Merci' + pr + ' pour l’intérêt porté à FicheProBot.';
      else txt = '🕐 **Demande reçue.** Merci' + pr + ' ! Ta demande est bien enregistrée et sera étudiée par l’équipe FicheProBot.';
      T = null; syncInput();
      var chips = [];
      if(st === 'accepte' && !logged()) chips.push({ l:'🔑 Me connecter ici', a:'login' });
      say('Demande **' + (r.numero || numero) + '**' + (r.lieu ? ' (Ambassadeur de ' + r.lieu + ')' : '') + (r.createdAt ? ', envoyée le ' + dateFr(r.createdAt) : '') + '.\n' + txt, chips.length ? { chips:chips } : undefined);
    }catch(e){ console.error(e); busy(false); if(T === task){ d.failed = true; T.phase = 'recap'; say('Connexion impossible. Vérifie ta connexion internet puis réessaie.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); } }
  }
};
function startAmbTrack(q){
  var m = parseAmbNum(q), sv = savedAmb(), data = {}, pre = {};
  if(m){ data.ref = m; pre.ref = true; if(sv.numero === m && sv.phone) data.phone = sv.phone; }
  else if(sv.numero || sv.phone){ data.ref = sv.numero || sv.phone; data.phone = sv.phone || ''; pre.ref = true; }
  T = { feat:'ambSuivi', i:0, phase:'ask', data:data, pre:pre, preList:null };
  say(pre.ref ? 'D’accord' + hi() + ', je regarde où en est ta demande d’Ambassadeur.' : 'D’accord' + hi() + ', je retrouve ta demande d’Ambassadeur.');
  var steps = AUTO.ambSuivi.steps; while(T.i < steps.length && stepSkipped(steps[T.i])) T.i++;
  if(T.i >= steps.length){ T.phase = 'recap'; recap(); } else askStep();
}

/* --- Suivi de la commande papier (fiches ou impression cartonnée) : /api/paper-order-status, reçu PDF, paiement du reste --- */
var SP_ORDER = null;   // dernière commande suivie dans le chat (pour « Payer le reste » et « Mon reçu »)
AUTO.papSuivi = {
  gated:false, kind:'papSuivi', label:'le suivi de ta commande papier', generic:true,
  init: function(t){ var sv = paperSaved(); if(sv && sv.numero){ t.data.numero = sv.numero; t.data.whatsapp = sv.whatsapp || ''; } },
  steps: [
    { k:'numero', free:true, q:'Quel est le **numéro de ta commande** ? (exemple : PAP-2026-0007 ou IMP-2026-0003)',
      err: function(){ return 'Je n’ai pas reconnu ce numéro. Il ressemble à PAP-2026-0007 (fiches) ou IMP-2026-0003 (impression des résumés).'; },
      parse: parsePapNum },
    { k:'whatsapp', q:'Quel est le **numéro WhatsApp** utilisé pour cette commande ?', err: function(){ return 'Numéro invalide : au moins 8 chiffres.'; }, parse: digitsOk }
  ],
  recap: function(){ if(T.data.failed || T.data.mode === 'pay'){ say('Touche **Réessayer**, ou **Corriger** pour changer les informations.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Corriger', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); } else generate(); },
  run: async function(){
    var task = T, d = T.data, o = null;
    d.failed = false;
    /* « Payer le reste » : même fonction de paiement que l'écran de la commande (FedaPay), suivie dans le chat. */
    if(d.mode === 'pay'){
      paperOrder = SP_ORDER;
      await cpLaunch('Je prépare le paiement du reste de la commande **' + d.numero + '** (' + paperMoney(SP_ORDER && SP_ORDER.reste) + ').', function(){ return paperPay('total', null, false); });
      return;
    }
    busy(true);
    try{
      var res = await fetch(PAYMENT_API_BASE + '/api/paper-order-status', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ numero:d.numero, whatsapp:d.whatsapp }) });
      var j = await res.json().catch(function(){ return {}; });
      busy(false); if(T !== task) return;
      if(!res.ok || !j.ok){ d.failed = true; T.phase = 'recap'; say((j.error || 'Aucune commande trouvée avec ces informations.') + ' Vérifie le numéro de commande et le numéro WhatsApp utilisés lors de la commande.', { chips:[ { l:'Corriger', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return; }
      o = j.order;
    }catch(e){ console.error(e); busy(false); if(T === task){ d.failed = true; T.phase = 'recap'; say('Connexion impossible. Vérifie ta connexion internet puis réessaie.', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] }); } return; }
    SP_ORDER = o; paperOrder = o;
    try{ localStorage.setItem(PAPER_KEY, JSON.stringify({ numero:o.numero, whatsapp:o.whatsapp })); }catch(e){}
    var stLabel = { nouvelle:'Nouvelle', confirmee:'Confirmée', livree:'Livrée', annulee:'Annulée' }[o.status] || o.status;
    var imp = o.kind === 'resumes', hasTotal = o.total !== null && o.total !== undefined && o.total > 0, solde = hasTotal && o.paid >= o.total;
    var mats = imp ? paperMatText(o) : (o.matieres || []).map(function(m){ return m.label + (m.pages ? ' (' + m.pages + ' p.)' : ''); }).join(', ');
    var lines = [ '• Commande **' + o.numero + '** : ' + (imp ? 'impression cartonnée des résumés + ressources' : 'fiches en version papier'),
      '• Statut : **' + stLabel + '**',
      '• ' + (imp ? 'Classes' : 'Classe') + ' : **' + o.classe + '**',
      '• Matières : ' + mats ];
    if(!imp) lines.push('• Papier : **' + (PAPER_LABEL[o.papier] || '—') + '**' + (o.nbPages !== null && o.nbPages !== undefined ? ' · **' + o.nbPages + ' pages**' : ''));
    lines.push('• Livraison : ' + o.adresse);
    lines.push('• Total : **' + (hasTotal ? paperMoney(o.total) : 'à confirmer par l’équipe') + '** · Déjà payé : **' + paperMoney(o.paid || 0) + '**' + (hasTotal ? ' · Reste : **' + (solde ? 'Soldé ✓' : paperMoney(o.reste)) + '**' : ''));
    if(o.payMode === 'manuel' && !o.paid) lines.push('• Dépôt MTN déclaré' + (o.hasProof ? ' · capture reçue ✓' : ' · **capture d’écran manquante** : ajoute-la depuis l’écran de la commande.\n[[go:paperlast]]'));
    var chips = [];
    if(hasTotal && !solde && o.status !== 'annulee' && o.payMode !== 'manuel') chips.push({ l:'💳 Payer le reste (' + paperMoney(o.reste) + ')', a:'sp-pay' });
    if(o.paid > 0 || (o.manualDeclared && o.hasProof)) chips.push({ l:'📄 Mon reçu (PDF)', a:'sp-receipt' });
    chips.push({ l:'Suivre une autre commande', a:'sp-other' });
    T = null; syncInput();
    var extra = { chips:chips };
    try{ extra.waLink = paperWhatsAppUrl(o); }catch(e){}
    say('Voilà' + hi() + ', où en est ta commande :\n' + lines.join('\n') + '\n\nPour toute question sur la livraison, écris à l’équipe sur WhatsApp.', extra);
  }
};
function startPaperTrack(q, fresh){
  var sv = fresh ? null : paperSaved(), nm = parsePapNum(q), data = {}, pre = {};
  if(nm){ data.numero = nm; pre.numero = true; if(sv && sv.numero === nm && sv.whatsapp){ data.whatsapp = sv.whatsapp; pre.whatsapp = true; } }
  else if(sv && sv.numero && sv.whatsapp){ data.numero = sv.numero; data.whatsapp = sv.whatsapp; pre.numero = true; pre.whatsapp = true; }
  if(!data.whatsapp){ try{ var se = getSession(); if(se && se.phone) data.whatsapp = String(se.phone).replace(/\D/g, ''); }catch(e){} }
  T = { feat:'papSuivi', i:0, phase:'ask', data:data, pre:pre, preList:null };
  say(pre.numero && pre.whatsapp ? 'D’accord' + hi() + ', je regarde où en est ta commande **' + data.numero + '**.' : 'D’accord' + hi() + ', je retrouve ta commande papier. J’ai besoin de son numéro et du WhatsApp utilisé.');
  var steps = AUTO.papSuivi.steps; while(T.i < steps.length && stepSkipped(steps[T.i])) T.i++;
  if(T.i >= steps.length){ T.phase = 'recap'; recap(); } else askStep();
}
function paperPayReste(){
  if(!SP_ORDER){ say('Je ne retrouve plus la commande. Redemande-moi son suivi.'); return; }
  T = { feat:'papSuivi', i:0, phase:'work', data:{ numero:SP_ORDER.numero, whatsapp:SP_ORDER.whatsapp, mode:'pay' }, pre:{}, preList:null };
  runGeneric();
}
async function paperReceiptChat(){
  var o = SP_ORDER;
  if(!o || !(o.paid > 0 || (o.manualDeclared && o.hasProof))){ say('Le reçu est disponible dès que le paiement est enregistré.'); return; }
  busy(true);
  try{
    var bytes = await buildPaperReceiptPdf(o), id = 'p' + Date.now();
    PDFS[id] = { blob:new Blob([bytes], { type:'application/pdf' }), filename:'Recu-' + o.numero + '.pdf' };
    busy(false);
    say('Voici ton reçu pour la commande **' + o.numero + '**. Appuie sur le bouton pour le télécharger.', { pdfId:id });
  }catch(e){ console.error(e); busy(false); say('Je n’ai pas réussi à créer le reçu. Réessaie dans un instant.', { chips:[ { l:'Réessayer', a:'sp-receipt' } ] }); }
}

/* ---------------- Impression des résumés + ressources (version cartonnée), entièrement dans le chat ---------------- */
function piList(){ var out = []; (T.data.iclasses || []).forEach(function(c){ printMatieres(c).forEach(function(m){ out.push({ classe:c, matiere:m }); }); }); return out; }
AUTO.impression = {
  gated:false, kind:'impression', label:'ta commande d’impression', generic:true,
  ready: function(){ return typeof printTotal === 'function'; },
  init: function(t){ var s = getSession(); if(s && s.phone) t.data.whatsapp = String(s.phone).replace(/\D/g, ''); },
  steps: [
    { k:'iclasses', free:true, pre: function(){ return ensureResumesLoaded(); },
      qFn: function(){ return 'Pour quelle(s) **classe(s)** ? Touche une classe, ou écris-en plusieurs (exemple : CI, CP, CM1).\n1 classe : ' + paperMoney(printTotal(1)) + ' · 2 classes : ' + paperMoney(printTotal(2)) + ' · toutes : ' + paperMoney(printTotal(RESUME_CLASSES.length)); },
      chipsFn: function(){ return RESUME_CLASSES.map(function(c){ return { l:c, v:c }; }).concat([ { l:'Toutes les classes', v:'toutes' } ]); },
      parse: function(q){ var n = norm(q); if(/^tout/.test(n)) return RESUME_CLASSES.slice(); var w = ' ' + n + ' ', r = RESUME_CLASSES.filter(function(c){ return w.indexOf(' ' + norm(c) + ' ') >= 0; }); return r.length ? r : null; },
      err: function(){ return 'Écris les classes (exemple : CI, CM1) ou **toutes**.'; } },
    { k:'imats', free:true,
      qFn: function(){ return 'Quelles **matières** ?\n' + piList().map(function(x, i){ return (i + 1) + '. ' + x.classe + ' — ' + x.matiere; }).join('\n') + '\n\nTouche **Toutes les matières** ou écris les numéros (au moins une par classe).'; },
      chipsFn: function(){ return [ { l:'Toutes les matières', v:'tout' } ]; },
      parse: function(q){ var l = piList(), r = rgNumbers(q, l.length); if(!r) return null; var items = r.map(function(i){ return l[i]; }); return T.data.iclasses.every(function(c){ return items.some(function(x){ return x.classe === c; }); }) ? items : null; },
      err: function(){ return 'Écris les numéros avec **au moins une matière par classe**, ou **tout**.'; } },
    { k:'adresse', free:true, raw:true, q:'**Lieu de livraison** (ville, quartier, repère ou nom de l’école) ?', err: function(){ return 'Écris le lieu de livraison.'; }, parse: function(q){ var t = clean(q); return t.length >= 3 ? t.slice(0, 240) : null; } },
    { k:'whatsapp', q:'Ton **numéro WhatsApp** ?', err: function(){ return 'Numéro invalide : au moins 8 chiffres.'; }, parse: digitsOk },
    { k:'ppay', q:'Comment veux-tu payer ?', noMatch:'Choisis ci-dessous.',
      chipsFn: function(){ return [ { l:'FedaPay — ' + paperMoney(printTotal(T.data.iclasses.length)), v:'total' }, { l:'Dépôt MTN (capture d’écran)', v:'manuel' } ]; },
      resolve: function(q){ var t = norm(q); return /manuel|depot|mtn/.test(t) ? 'manuel' : /total|fedapay/.test(t) ? 'total' : null; } }
  ],
  recap: function(){
    var d = T.data;
    say('Ta commande d’impression :\n' + d.iclasses.map(function(c){ return '• ' + c + ' : ' + d.imats.filter(function(x){ return x.classe === c; }).map(function(x){ return x.matiere; }).join(', '); }).join('\n') + '\n• Total : **' + paperMoney(printTotal(d.iclasses.length)) + '**\n• WhatsApp : **' + d.whatsapp + '**\n• Livraison : **' + d.adresse + '**'
      + (d.ppay === 'manuel' ? '\n\nFais ton dépôt MTN au **0166661846** (KINVOEDO FREJUS), puis ajoute la capture d’écran.' : ''),
      { chips:[ d.ppay === 'manuel' ? { l:'📎 Ajouter la capture et valider', a:'pp-proof' } : { l:'💳 Valider et payer', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
  },
  run: async function(){
    var task = T, d = T.data;
    busy(true);
    try{
      if(!d.order){
        var res = await fetch(PAYMENT_API_BASE + '/api/create-paper-order', { method:'POST', headers:{ 'Content-Type':'application/json' },
          body: JSON.stringify({ kind:'resumes', classes:d.iclasses, items:d.imats, adresse:d.adresse, whatsapp:d.whatsapp, payMode: d.ppay === 'manuel' ? 'manuel' : 'auto' }) });
        var j = await res.json();
        if(!res.ok || !j.ok) throw new Error(j.error || 'Impossible d’enregistrer la commande.');
        d.order = j.order;
        try{ localStorage.setItem(PAPER_KEY, JSON.stringify({ numero:j.order.numero, whatsapp:j.order.whatsapp })); }catch(e){}
      }
      paperOrder = d.order;
      if(d.ppay === 'total'){
        busy(false);
        await cpLaunch('Commande **' + d.order.numero + '** enregistrée. Je prépare le paiement.', function(){ return paperPay('total', null, false); });
        return;
      }
      await paperUploadProof(paperProofBlob);
      busy(false); if(T !== task) return; T = null; syncInput();
      say('Commande **' + d.order.numero + '** enregistrée ✅ Ta capture est envoyée. Envoie la commande à l’équipe sur WhatsApp.', { waLink: paperWhatsAppUrl(paperOrder) });
    }catch(e){ console.error(e); busy(false); if(T !== task) return; T.phase = 'recap'; say(e.message || 'La commande n’a pas abouti.', { chips:[ { l:'Réessayer', a: d.ppay === 'manuel' ? 'pp-proof' : 'go' }, { l:'Annuler', a:'cancel' } ] }); }
  }
};

/* ---------------- PAIEMENT SUIVI DANS LE CHAT ----------------
   Le paiement en cours est gardé sur l'appareil. Au retour de FedaPay (même onglet), l'application rouvre Mr KINVOS,
   qui vérifie tout seul et donne le code ou le bouton de téléchargement. */
var CP_KEY = 'fpb_chat_pay_v1', cpTimer = null, cpTries = 0, cpBusy = false;
function cpGet(){ try{ var r = JSON.parse(localStorage.getItem(CP_KEY) || 'null'); return r && r.txId && Date.now() - r.at < 24 * 3600000 ? r : null; }catch(e){ return null; } }
function cpSet(r){ try{ if(r) localStorage.setItem(CP_KEY, JSON.stringify(r)); else localStorage.removeItem(CP_KEY); }catch(e){} }
function cpStop(){ if(cpTimer){ clearInterval(cpTimer); cpTimer = null; } }
function cpPayChips(){ return [ { l:'💳 Payer maintenant sur FedaPay', a:'cp-open' }, { l:'Annuler le paiement', a:'cp-cancel' } ]; }
function cpStart(kind, txId, url, ctx){
  try{ fpbPendingDrop(txId); }catch(e){}   // le chat suit ce paiement : pas d'écran « Achat en cours »
  cpStop();
  cpSet({ kind:kind, txId:String(txId), url:url, ctx:ctx || {}, at:Date.now() });
  say('Tout est prêt. Touche le bouton pour payer par Mobile Money. Après le paiement, tu reviens **ici**, dans notre conversation.', { chips:cpPayChips() });
}
function cpPoll(){ cpStop(); cpTries = 0; cpTimer = setInterval(function(){ if(++cpTries > 90){ cpStop(); return; } cpCheck(false); }, 4000); }
async function cpCheck(tell){
  var r = cpGet(); if(!r || r.paid || cpBusy) return;
  cpBusy = true;
  var d = null;
  try{ d = await (await fetch(PAYMENT_API_BASE + '/api/payment-status?id=' + encodeURIComponent(r.txId))).json(); }catch(e){}
  cpBusy = false;
  var now = cpGet(); if(!now || now.txId !== r.txId || now.paid) return;
  if(d && d.status === 'paid'){ cpStop(); await cpPaid(r, d); return; }
  if(d && d.status === 'failed'){ cpStop(); cpSet(null); say('Le paiement n’a pas abouti. Tu peux recommencer ici.', { chips:[ { l:'💳 Recommencer le paiement', a:'pay:' } ] }); return; }
  if(tell) say('Je n’ai pas encore la confirmation de ton paiement. Je continue de vérifier tout seul.', { chips:cpPayChips() });
}
async function cpPaid(r, d){
  if(r.kind === 'sub'){
    cpSet(null);
    try{ var s0 = getSession(), l8 = function(x){ return String(x || '').replace(/\D/g, '').slice(-8); };
      if(s0 && d.code && d.phone && l8(s0.phone) === l8(d.phone)) await loginWithCode(d.phone, d.code); }catch(e){}
    if(!d.code){ say('Paiement confirmé ✅ Ton compte est à jour.\n[[go:access]]'); return; }
    REC = { phone: d.phone };
    try{ localStorage.setItem(FPB_SUBRES_KEY, JSON.stringify({ phone:d.phone, code:d.code, label:r.ctx.planLabel, at:Date.now() })); }catch(e){}
    say('Paiement confirmé ✅ Voici ton **code d’accès** pour le numéro **' + d.phone + '**. Note-le bien.', { accessCode:d.code, chips: logged() ? [] : [ { l:'🔑 Me connecter maintenant', a:'rec-login' } ] });
    return;
  }
  if(r.kind === 'paper'){
    cpSet(null);
    try{ fpbPendingDrop(r.txId); paperOrder = { numero:r.ctx.numero, whatsapp:r.ctx.whatsapp }; await refreshPaperOrder(); }catch(e){}
    say('Paiement confirmé ✅ Commande **' + r.ctx.numero + '**. Envoie-la à l’équipe sur WhatsApp.', paperOrder && paperOrder.classe ? { waLink: paperWhatsAppUrl(paperOrder) } : undefined);
    return;
  }
  r.paid = true; cpSet(r);
  if(r.kind === 'sel'){ try{ readySelUpdate(r.txId, { status:'paid', paidAt:Date.now() }); }catch(e){} }
  else if(r.kind === 'ready'){ try{ readyGuestUpdate(r.txId, { status:'paid', paidAt:Date.now() }); }catch(e){} }
  else if(['resource','ee','dem'].indexOf(r.ctx.tier) < 0){ try{ if(!hasMatierePurchased(r.ctx.classe, r.ctx.matiere)) resumePurchases.push({ classe:r.ctx.classe, matiere:r.ctx.matiere }); }catch(e){} }
  say('Paiement confirmé ✅ Touche le bouton pour télécharger. Ton achat est aussi dans **Mes achats**.\n[[go:purchases]]', { chips:[ { l:'⬇️ Télécharger maintenant', a:'cp-dl' } ] });
}
async function cpDownload(){
  var r = cpGet();
  if(!r || !r.paid){ say('Retrouve ton achat dans **Mes achats**.\n[[go:purchases]]'); return; }
  var again = { chips:[ { l:'⬇️ Réessayer le téléchargement', a:'cp-dl' } ] };
  busy(true);
  try{
    var st = Object.assign({}, r.ctx, { transactionId:r.txId, status:'paid' }), job;
    if(r.kind === 'sel'){
      await loadReadyFichesData();
      dlp.lastOutcome = null; readyPick.busy = false;
      await readySelDownload(r.txId);
      busy(false);
      if(dlp.lastOutcome === 'done'){ cpSet(null); say('Ton fichier est téléchargé ✅ As-tu besoin d’autre chose ?'); }
      else say('Le téléchargement n’a pas abouti. Ton achat est conservé.', again);
      return;
    }
    if(r.kind === 'ready'){
      await loadReadyFichesData();
      if(st.teacherName) readyTeacherName = st.teacherName;
      readyBuyState = st; job = fpbPrepareReadyJob();
    } else { resumeBuyState = st; job = fpbPrepareResumeJob(); }
    if(!job.run){ busy(false); cpSet(null); fpbHelpClose(); job.go(); return; }
    dlp.lastOutcome = null;
    await job.run();
    busy(false);
    if(dlp.lastOutcome === 'done'){ cpSet(null); say('Ton fichier est téléchargé ✅ As-tu besoin d’autre chose ?'); }
    else say('Le téléchargement n’a pas abouti. Ton achat est conservé.', again);
  }catch(e){ console.error(e); busy(false); say('Le téléchargement n’a pas abouti. Ton achat est conservé.', again); }
}
/* Retour de FedaPay (nouvel affichage de l'application, ou bouton « précédent ») : rouvrir le chat et vérifier. */
function cpResume(retId){
  var r = cpGet(); if(!r || r.paid || !r.left) return;
  if(!(retId && String(retId) === r.txId) && Date.now() - r.left > 30 * 60000) return;
  fpbHelpOpen();
  say('Te revoilà' + hi() + ' ! Je vérifie ton paiement…', { chips:cpPayChips() });
  cpPoll(); cpCheck(false);
}
window.addEventListener('pageshow', function(e){ if(e.persisted) cpResume(); });
document.addEventListener('visibilitychange', function(){ var r = cpGet(); if(!document.hidden && r && r.left && !r.paid) cpCheck(false); });

/* ---------------- Connexion au compte (numéro + code d'accès, depuis le chat) ---------------- */
/* ---------------- Code d'accès oublié : géré en entier dans le chat ----------------
   Même vérification que l'écran « Code oublié » (/api/verification, purpose 'recover'). Le code d'accès retrouvé est affiché
   mais jamais enregistré dans la conversation (champ accessCode : ni sauvegardé, ni envoyé au serveur d'aide). */
var FORGOT_RE = /(oubli|perdu|[ée]gar[ée]|r[ée]cup[ée]r|retrouv|(?:souviens|rappelle)\s+plus)[^.!?]{0,30}\bcode\b|\bcode\b[^.!?]{0,30}(oubli|perdu|[ée]gar[ée])/i;
function isForgot(q){ return q.length < 160 && FORGOT_RE.test(q) && !/promo|v[ée]rification/i.test(q); }
var REC = null;   // dernière demande de récupération { phone, ref, waLink }
function recFail(msg, phone){
  T = null; REC = { phone: phone }; syncInput();
  say(msg + '\n[[go:whatsapp]]', { chips:[ { l:'💬 Vérifier par WhatsApp', a:'rec-wa' }, { l:'🔁 Réessayer', a:'forgot' } ] });
}
function recFound(d){
  T = null; REC = { phone: d.phone }; syncInput();
  say('C’est vérifié ✅ Voici ton **code d’accès**. Note-le bien : il ne reste pas dans la conversation.', { accessCode: d.code, chips:[ { l:'🔑 Me connecter maintenant', a:'rec-login' } ] });
}
async function recSend(){
  var task = T, phone = T.data.tel;
  if(T.data.sent === phone) return;
  var d = await fpbVerifApi({ action:'send', purpose:'recover', channel:'email', phone: phone });
  if(T !== task) return;
  if(d.ok || d.reason === 'too_soon'){ T.data.sent = phone; T.data.masked = d.masked || ''; return; }
  busy(false); recFail(d.error || 'Je n’ai pas pu envoyer le code.', phone);
}
async function recWhatsApp(){
  if(!REC || !REC.phone){ startForgot(''); return; }
  var phone = REC.phone;
  T = null; syncInput(); busy(true);
  var d = await fpbVerifApi({ action:'send', purpose:'recover', channel:'whatsapp', phone: phone });
  busy(false);
  if(!d.ok){ say((d.error || 'La vérification par WhatsApp n’a pas pu démarrer.') + '\n[[go:whatsapp]]', { chips:[ { l:'✉️ Réessayer par email', a:'forgot' } ] }); return; }
  REC = { phone: phone, ref: d.ref, waLink: d.waLink };
  say('Touche **Ouvrir WhatsApp** et envoie le message tel quel, **depuis le numéro ' + phone + '**. Reviens ensuite ici (valable 10 minutes).', { waLink: d.waLink, chips:[ { l:'J’ai envoyé le message', a:'rec-wacheck' }, { l:'Annuler', a:'cancel' } ] });
}
async function recWaCheck(){
  if(!REC || !REC.ref){ startForgot(''); return; }
  busy(true);
  var d = await fpbVerifApi({ action:'wa_status', purpose:'recover', channel:'whatsapp', phone: REC.phone, ref: REC.ref });
  busy(false);
  if(d.ok && d.verified){ recFound(d); return; }
  if(d.ok){ say('Je n’ai pas encore reçu ton message. Envoie-le sur WhatsApp, puis réessaie.', { waLink: REC.waLink, chips:[ { l:'J’ai envoyé le message', a:'rec-wacheck' }, { l:'Annuler', a:'cancel' } ] }); return; }
  recFail(d.error || 'La demande a expiré.', REC.phone);
}
AUTO.codeOublie = {
  gated:false, kind:'codeOublie', label:'la récupération de ton code', generic:true,
  ready: function(){ return typeof fpbVerifApi === 'function'; },
  intro: '',
  steps: [
    { k:'tel', q:'Quel est le **numéro de téléphone** de ton compte ?', err: function(){ return 'Numéro invalide : écris au moins 8 chiffres.'; }, parse: digitsOk },
    { k:'otp', secret:true,
      pre: function(){ return recSend(); },
      qFn: function(){ return (T.data.masked ? 'J’ai envoyé un code à 6 chiffres à **' + T.data.masked + '**.' : 'Si un compte existe avec ce numéro, un code à 6 chiffres vient d’être envoyé à son email.') + ' Écris-le ici (valable 10 minutes, regarde aussi les spams).'; },
      err: function(){ return 'Le code reçu a **6 chiffres**.'; },
      parse: function(q){ var c = String(q == null ? '' : q).replace(/\s+/g, ''); return /^\d{6}$/.test(c) ? c : null; } }
  ],
  recap: function(){ generate(); },
  run: async function(){
    var task = T, d = T.data;
    busy(true);
    var r = await fpbVerifApi({ action:'check', purpose:'recover', channel:'email', phone: d.tel, code: d.otp });
    busy(false);
    if(T !== task) return;
    if(r.ok && r.code){ recFound(r); return; }
    T.phase = 'ask'; T.i = 1; delete d.otp; syncInput();
    say(r.error || 'Code incorrect.', { chips:[ { l:'Renvoyer le code', a:'rec-resend' }, { l:'💬 Vérifier par WhatsApp', a:'rec-wa' }, { l:'Annuler', a:'cancel' } ] });
    REC = { phone: d.tel };
  }
};
function startForgot(rawQ){
  if(!AUTO.codeOublie.ready()){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  var m = /(\+?\d[\d\s.\-]{6,}\d)/.exec(String(rawQ || '')), tel = m ? digitsOk(m[1]) : null;
  T = { feat:'codeOublie', i:0, phase:'ask', data:{}, pre:{}, preList:null };
  if(tel){ T.data.tel = tel; T.i = 1; }
  say('Pas de souci' + hi() + ', on retrouve ton code d’accès ici même.');
  askStep();
}
/* Cadre de connexion dans le chat : numéro + code d'accès + bouton « Connexion ». Le cadre reste en mémoire seulement
   (fpbHelpSave ne garde pas loginBox) : le code saisi n'est ni enregistré, ni envoyé au serveur d'aide. */
async function loginSubmit(){
  var m = fpbHelpHist[fpbHelpHist.length - 1], box = m && m.loginBox;
  if(!box || box.busy) return;
  if(!online()){ box.err = 'Pas de connexion internet : réessaie dès que le réseau revient.'; fpbHelpRender(); return; }
  var tel = digitsOk(box.tel), code = String(box.code || '').replace(/\s+/g, '');
  if(!tel || code.length < 3 || code.length > 40){ box.err = !tel ? 'Numéro invalide : au moins 8 chiffres.' : 'Écris ton code d’accès.'; fpbHelpRender(); return; }
  box.busy = true; box.err = ''; fpbHelpRender();
  var r;
  try{ r = await loginWithCode(tel, code); }catch(e){ r = { ok:false, reason:'network' }; }
  box.busy = false;
  if(r && r.ok){
      delete m.loginBox;
      var se = r.session || getSession() || {};
      T = null;
      try{ if(typeof resetPayAttempts === 'function') resetPayAttempts(); }catch(e){}
      try{ if(typeof fpbSubResultClear === 'function') fpbSubResultClear(); }catch(e){}
      try{ var pend = (typeof getPendingClasse === 'function') ? getPendingClasse() : null; if(pend && se.classe !== pend && !se.unlimited && typeof syncClasseToAccount === 'function') await syncClasseToAccount(pend); }catch(e){}
      /* La conversation continue sous le compte : on la place à la suite de l'historique déjà gardé pour ce compte, sans l'écraser. */
      try{
        var key = (typeof fpbHelpKey === 'function') ? fpbHelpKey() : '';
        if(key){ var old = JSON.parse(localStorage.getItem(key) || '[]') || []; fpbHelpHist = (typeof fpbHelpDedupe === 'function') ? fpbHelpDedupe(old.concat(fpbHelpHist)) : old.concat(fpbHelpHist); fpbHelpKeyCur = key; }
      }catch(e){}
      try{ if(typeof state !== 'undefined' && state && (state.view === 'login' || state.view === 'subscribe' || state.view === 'list') && typeof render === 'function'){ state = { view:'list' }; render(); } }catch(e){}
      var plan = se.unlimited && !se.ambassador ? 'Ton compte a **tous les accès, sans limite**.' : 'Ton accès est actif jusqu’au **' + new Date(se.expiryTs).toLocaleDateString('fr-FR') + '**' + (se.planLabel ? ' (' + se.planLabel + ')' : '') + '.';
      say('Connexion réussie ✅ Bienvenue' + hi() + ' ! ' + plan + ' Que veux-tu faire maintenant ?',
        { chips:[ { l:'✍️ Rédiger une fiche', a:'ask:Je veux créer une fiche' }, { l:'🔢 Mes accès restants', a:'ask:Mes accès' }, { l:'💳 Payer (compte, achats)', a:'pay:' } ] });
    return;
  }
  var why = r && r.reason;
  if(why === 'expired'){ delete m.loginBox; say('Cet abonnement a **expiré**. Tu peux le renouveler ici même.\n[[go:subscribe]]', { chips:[ { l:'💳 Renouveler ici', a:'pay:compte' }, { l:'Annuler', a:'cancel' } ] }); return; }
  if(why === 'inactive'){ delete m.loginBox; say('Ce compte a été **désactivé**. Contacte l’équipe pour qu’elle t’aide.\n[[go:whatsapp]]'); return; }
  box.err = why === 'network' ? 'Serveur injoignable. Vérifie ta connexion internet puis réessaie.' : 'Numéro ou code incorrect.';
  fpbHelpRender();
}
function startLogin(rawQ){
  if(typeof loginWithCode !== 'function'){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  if(logged() && !/autre|changer/i.test(String(rawQ || ''))){
    var se = getSession() || {};
    T = null; syncInput();
    say('Tu es **déjà connecté(e)**' + hi() + ' avec le numéro **' + clean(se.phone) + '**. Veux-tu changer de compte ?', { chips:[ { l:'Me connecter à un autre compte', a:'login' }, { l:'Non, merci', a:'cancel' } ] });
    return;
  }
  var m = /(\+?\d[\d\s.\-]{6,}\d)/.exec(String(rawQ || '')), tel = (m && digitsOk(m[1])) || '';
  try{ if(!tel) tel = (getProfile() || {}).telephone || localStorage.getItem('fpb_payer_phone') || ''; }catch(e){}
  T = null;
  say('D’accord' + hi() + ', connecte-toi ici :', { loginBox:{ tel: tel, code:'', err:'', busy:false } });
}
/* ---------------- Création de compte dans le chat (visiteur) : un seul cadre ----------------
   Compte gratuit : créé ici, code affiché dans la conversation. Formule payante ou offerte : même parcours de paiement qu'avant. */
async function startSignup(){
  T = null; syncInput(); busy(true);
  try{ await Promise.all([ fetchPlans(), fetchPromo() ]); }catch(e){}
  busy(false);
  var types = tiersEnabled ? payTypes() : [ { v:'gratuit:0', l:'Mon compte' } ], p = {};
  try{ p = getProfile() || {}; }catch(e){}
  say('D’accord, remplis ce cadre pour créer ton compte :', { signBox:{ types: types, type: types[0].v, cclasse:'', nom: p.nom || '', prenom: p.prenom || '', tel: p.telephone || '', email: p.email || '', err:'', busy:false } });
}
async function signSubmit(){
  var m = fpbHelpHist[fpbHelpHist.length - 1], b = m && m.signBox;
  if(!b || b.busy) return;
  if(!online()){ b.err = 'Pas de connexion internet : réessaie dès que le réseau revient.'; fpbHelpRender(); return; }
  var nom = textOk(b.nom), prenom = textOk(b.prenom), tel = digitsOk(b.tel), email = String(b.email || '').trim().toLowerCase();
  b.err = !b.cclasse ? 'Choisis la classe.' : !nom ? 'Écris ton nom de famille.' : !prenom ? 'Écris ton prénom.' : !tel ? 'Numéro invalide : au moins 8 chiffres.' : (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) ? 'Adresse email invalide.' : '';
  if(b.err){ fpbHelpRender(); return; }
  if(tiersEnabled && String(b.type).indexOf('gratuit') !== 0){   // payant ou offert
    delete m.signBox;
    if(email){ try{ var pe = getProfile() || {}; pe.email = email; saveProfile(pe); }catch(e){} }
    T = { feat:'paiement', i:0, phase:'work', data:{ quoi:'compte', type:b.type, cclasse:b.cclasse, nom:nom, prenom:prenom, tel:tel }, pre:{} };
    await AUTO.paiement.run();
    return;
  }
  b.busy = true; fpbHelpRender();
  try{
    var p = getProfile() || {};
    p.nom = nom; p.prenom = prenom; p.telephone = tel; p.email = email; saveProfile(p);
    selectedClasse = b.cclasse; setPendingClasse(b.cclasse);
    var vt = await fpbRequireVerification();
    if(vt === null){ b.busy = false; b.err = 'Vérification annulée : touche de nouveau « Créer mon compte ».'; fpbHelpRender(); return; }
    var res = await fetch(PAYMENT_API_BASE + '/api/register-account', { method:'POST', headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ nom:nom, prenom:prenom, phone:tel, classe:b.cclasse, email: email || undefined, verifyToken: vt || undefined }) });
    var d = await res.json();
    b.busy = false;
    if(!res.ok || !d.ok){
      if(d.reason === 'verification_required') fpbVerifCache = null;
      if(d.reason === 'exists'){ delete m.signBox; say('Un compte existe déjà avec ce numéro.', { chips:[ { l:'🔑 Me connecter', a:'login' }, { l:'J’ai oublié mon code', a:'forgot' } ] }); REC = { phone: tel }; return; }
      b.err = d.error || 'Impossible de créer le compte pour le moment.'; fpbHelpRender(); return;
    }
    delete m.signBox;
    REC = { phone: d.phone };
    /* Copie de secours du code, comme l'écran habituel (effacée à la connexion). */
    try{ localStorage.setItem(FPB_SUBRES_KEY, JSON.stringify({ phone:d.phone, code:d.code, label:'Mon compte', at:Date.now() })); }catch(e){}
    say('Ton compte est créé ✅ Voici ton **code d’accès** pour le numéro **' + d.phone + '**. Note-le bien.', { accessCode: d.code, chips:[ { l:'🔑 Me connecter maintenant', a:'rec-login' } ] });
  }catch(e){ console.error(e); b.busy = false; b.err = 'Serveur injoignable. Réessaie dans un instant.'; fpbHelpRender(); }
}
/* Point d'entrée des paiements (demande écrite, menu, ou bouton « Payer avec Mr KINVOS »). */
function startPay(kind, rawQ){
  var A = AUTO.paiement;
  if(!A.ready()){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  if(!logged() && (kind || payKindOf(rawQ || '')) === 'compte'){ startSignup(); return; }
  T = { feat:'paiement', i:0, phase:'ask', data:{}, pre:{}, preList:null };
  try{ A.init(T, rawQ || ''); }catch(e){ console.error(e); }
  if(kind){ T.data.quoi = kind; T.pre.quoi = true; }
  var k = T.data.quoi;
  if(k === 'regroup'){ startRegroup(); return; }
  if(k === 'papier'){ startPaper(); return; }
  if(k === 'impression'){ startTask('impression', 'D’accord' + hi() + ', on prépare ta commande d’impression (version cartonnée) ici même.'); return; }
  if(k === 'compte' && logged() && !tiersEnabled){ T = null; syncInput(); say('Ton compte est déjà actif et il n’y a pas d’abonnement à payer pour le moment.\n[[go:access]]'); return; }
  if(k === 'ready'){ try{ if(!fichePreteVisible()){ T = null; syncInput(); say('Les fiches prêtes ne sont pas disponibles pour le moment.'); return; } }catch(e){} }
  say('D’accord' + hi() + ', je m’occupe ' + (k === 'compte' && logged() ? 'de **ton réabonnement**' : (PAY_LABELS[k] || 'de ton paiement')) + '. Je te pose quelques questions, je te montre le prix, puis j’ouvre le paiement sécurisé (FedaPay, Mobile Money).');
  var st0 = A.steps; while(T.i < st0.length && stepSkipped(st0[T.i])) T.i++;
  if(T.i >= st0.length){ T.phase = 'recap'; recap(); } else askStep();
}

/* ------------------------------------------------------------------ */
/* Demandes                                                             */
/* ------------------------------------------------------------------ */
async function showAccesses(){
  var s = getSession();
  if(!s){ say('Pour voir tes accès, connecte-toi à ton compte.\n[[go:login]]'); return; }
  if(s.unlimited && !s.ambassador){ say('Ton compte a **tous les accès, sans limite**.'); return; }
  busy(true);
  try{ await tierRefreshStatus(); }catch(e){}
  busy(false);
  var lines = TIER_FEATURES_META.map(function(f){
    var x = statusOf(f.key), name = LABELS[f.key] || f.label, day = f.unit === 'jour' ? ' aujourd’hui' : '';
    if(x.lim < 0) return '• ' + name + ' : illimité';
    if(x.lim === 0) return f.key === 'integration' ? '• ' + name + ' : comprises dans les fiches' : '• ' + name + ' : **non inclus**';
    return x.left === 0 ? '• ' + name + ' : ⛔ **épuisé** (' + x.used + '/' + x.lim + ')' + day : '• ' + name + ' : **' + x.left + ' restant' + (x.left > 1 ? 's' : '') + '** sur ' + x.lim + day;
  });
  say('Voici l’état de tes accès :\n' + lines.join('\n') + '\n[[go:access]]');
}
async function runFeature(f, preList, rawQ){
  if(f.owner && !isOwnerNow()){ say('Cette tâche n’est pas disponible pour ton compte.'); return; }   // fiches prêtes dans le chat : propriétaire seulement
  if(f.login){ startLogin(rawQ); return; }   // connexion : aucun accès à vérifier
  if(f.pay){ startPay(null, rawQ); return; }   // paiements : pas de vérification d'accès (création de compte possible sans connexion)
  if(f.key === 'assiste') f = featByKey('fiches');   // « Mode Assisté » = rédaction de fiche par Mr KINVOS
  busy(true);
  var a;
  try{ a = await accessOf(f.key); }catch(e){ a = { state:'ok', left:Infinity }; }
  if(f.key === 'fiches' && (a.state === 'ok') && !isManuelReq(rawQ)){   // la rédaction en Mode Assisté demande aussi l'accès « Mode Assisté » (pas le Mode Manuel)
    var a2 = null; try{ a2 = await accessOf('assiste'); }catch(e){}
    if(a2 && (a2.state === 'none' || a2.state === 'out')){ busy(false); say(notifyText(featByKey('assiste'), a2)); return; }
  }
  busy(false);
  if(a.state === 'nologin'){ say('Pour que je t’aide, il faut un compte : mes tâches utilisent les accès de ton compte.\n[[go:login]]\n[[go:subscribe]]'); return; }
  if(a.state === 'none' || a.state === 'out'){ say(notifyText(f, a)); return; }
  if(f.auto && AUTO[f.key]){
    if(f.key !== 'expression' && f.key !== 'epreuve' && needName()) return;   // (l'épreuve ne porte pas le nom : seulement école/circonscription)   // le nom du compte est écrit sur le PDF : jamais redemandé dans le chat
    if(AUTO[f.key].generic){
      var A = AUTO[f.key];
      if(!A.ready()){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
      T = { feat:f.key, i:0, phase:'ask', data:{}, pre:{}, preList:null };
      try{ A.init(T, rawQ || ''); }catch(e){ console.error(e); }
      say('C’est d’accord, je prépare **' + A.label + '**.' + (A.gated === false ? '' : ' ' + leftText(a)) + A.intro);
      var st0 = A.steps; while(T.i < st0.length && stepSkipped(st0[T.i])) T.i++;
      if(T.i >= st0.length){ T.phase = 'recap'; recap(); } else askStep();
      return;
    }
    if(f.key !== 'fiches' && (!window.LC || (f.key === 'expression' && !window.EE))){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
    if(f.key === 'fiches'){
      if(typeof SUBJECTS === 'undefined' || typeof ASSISTED_GENERATORS === 'undefined' || typeof blankFiche !== 'function'){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
      T = { feat:'fiches', i:0, phase:'ask', data:{}, preList:null };
      var manuel = isManuelReq(rawQ); if(manuel) T.data.mode = 'manual';
      prefillFiche(T, rawQ);
      if(manuel) say('C’est d’accord, on crée ta **fiche en Mode Manuel**. ' + leftText(a) + ' Je te demande la classe, la matière et le titre : je prépare la fiche **vierge** avec son en-tête rempli, puis je t’ouvre l’éditeur pour que tu écrives toi-même le contenu. Elle sera aussi dans ton historique de fiches.');
      else say('C’est d’accord, je rédige ta **fiche en Mode Assisté**. ' + leftText(a) + ' Je te demande quelques informations (classe, matière, titre), puis je te l’envoie en PDF. Elle sera aussi dans ton historique de fiches.');
      if(T.i >= AUTO.fiches.steps.length){ T.phase = 'recap'; recap(); } else askStep();
      return;
    }
    loadStored();
    T = { feat:f.key, i:0, phase:'ask', data:{}, preList: (preList && preList.length) ? preList : null };
    say('C’est d’accord, je prépare **' + AUTO[f.key].label + '**. ' + leftText(a) + ' Je te demande quelques informations, puis je t’envoie le PDF à télécharger (l’accès sera décompté et le PDF ira dans ton historique).');
    askStep(); return;
  }
  say('Tu as bien accès à **' + f.label + '**. ' + leftText(a) + ' Je ne peux pas encore faire cette tâche à ta place : touche le bouton pour ouvrir l’écran (l’accès se décompte à l’ouverture).\n[[go:' + f.go + ']]');
}
function featByKey(k){ return FEATS.filter(function(f){ return f.key === k; })[0]; }

function detectAndRun(q){ var f = detectFeature(q); if(f) runFeature(f, null, q); }
function runAction(a){
  if(a.indexOf('pr-') === 0){ pedaAction(a); return; }
  if(a === 'ho-note'){ try{ fpbHelpHoNote = true; }catch(e){} say('D’accord, écris ce que tu veux ajouter pour l’équipe (une ou deux phrases suffisent) :'); return; }
  if(NET_ACTS.test(a) && offlineBlock(a)) return;
  if(a === 'cancel'){ T = null; syncInput(); say('D’accord, j’arrête là. Dis-moi si tu as besoin d’autre chose.'); return; }
  if(a === 'prof-again'){ startProfil(''); return; }
  if(a === 'again-fiche-m'){ runFeature(featByKey('fiches'), null, 'fiche en mode manuel'); return; }
  if(a.indexOf('fm-open:') === 0){ var fmid = a.slice(8); try{ fpbHelpClose(true); fpbLayerDone('help', function(){ openFiche(fmid); }); }catch(e){ try{ openFiche(fmid); }catch(_){} } return; }
  if(a === 'pl-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'pl-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'again'){ runFeature(featByKey('listeAlpha')); return; }
  if(a === 'again-fiche'){ runFeature(featByKey('fiches')); return; }
  if(a.indexOf('again:') === 0){ var af = featByKey(a.slice(6)); if(af) runFeature(af); return; }
  if(a === 'cp-open'){ var cr = cpGet(); if(!cr){ say('Ce paiement a expiré. Recommence ici.', { chips:[ { l:'💳 Payer', a:'pay:' } ] }); return; } cr.left = Date.now(); cpSet(cr); cpPoll(); location.href = cr.url; return; }
  if(a === 'cp-cancel'){ cpStop(); cpSet(null); say('D’accord, j’arrête le suivi de ce paiement.'); return; }
  if(a === 'cp-dl'){ cpDownload(); return; }
  if(a === 'amb-track'){ startAmbTrack(''); return; }
  if(a === 'sp-pay'){ paperPayReste(); return; }
  if(a === 'sp-receipt'){ paperReceiptChat(); return; }
  if(a === 'sp-other'){ startPaperTrack('', true); return; }
  if(a === 'pp-proof'){ if(T && (T.feat === 'papier' || T.feat === 'impression')) ppProof(); return; }
  if(a === 'rg-more'){ if(T && T.feat === 'regroup'){ T.phase = 'ask'; T.i = 1; askStep(); } return; }
  if(a === 'login'){ startLogin('autre'); return; }
  if(a === 'rp:one' || a === 'rp:group'){ startResPay(a === 'rp:group' ? 'group' : 'one'); return; }
  if(a.indexOf('res-same:') === 0){ startResSame(a.slice(9)); return; }
  if(a === 'name' && isOwnerNow()){ NAME_ASK = true; say('Quel **nom** écrire sur ce document (« Par : » et filigrane) ? Écris-le, par exemple « Mme Dossou ». Tu peux aussi garder ton nom habituel.', { chips:[ { l:'Mon nom habituel', a:'name-reset' }, { l:'🚫 Sans nom', a:'name-none' }, { l:'Annuler', a:'name-cancel' } ] }); return; }
  if(a === 'name-none' && isOwnerNow()){ OWNER_NONAME = true; OWNER_NAME = null; NAME_ASK = false; say('D’accord' + hi() + ', **aucun nom** ne sera écrit sur tes documents (ni « Par : », ni filigrane) jusqu’à ce que tu me dises « reprends mon nom ».'); if(T && T.phase === 'recap') recap(); return; }
  if(a === 'name-reset'){ OWNER_NAME = null; OWNER_NONAME = false; NAME_ASK = false; say('D’accord' + hi() + ', j’écris de nouveau **ton nom habituel** sur tes documents.'); if(T && T.phase === 'recap') recap(); return; }
  if(a === 'name-cancel'){ NAME_ASK = false; if(T && T.phase === 'recap') recap(); else say('D’accord, je ne change rien.'); return; }
  if(a.indexOf('pretes-same:') === 0){ startPretesSame(a.slice(12)); return; }
  if(a === 'rm-later'){ say('D’accord' + hi() + ', je te le rappellerai demain.'); return; }
  if(a === 'mp'){ showPurchases(); return; }
  if(a === 'mp-more'){ MP_PAGE++; mpPage(); return; }
  if(a === 'mp-first'){ MP_PAGE = 0; mpPage(); return; }
  if(a === 'dlh'){ showDlHistory(''); return; }
  if(a.indexOf('dl-f:') === 0){ DH_KIND = a.slice(5); DH_OFF = 0; dhShow(); return; }
  if(a === 'dl-more'){ DH_OFF += DH_PER; if(DH_OFF >= DH_LIST.length) DH_OFF = 0; dhShow(); return; }
  if(a === 'dl-first'){ DH_OFF = 0; dhShow(); return; }
  if(a.indexOf('dl-again:') === 0){ dhAgain(parseInt(a.slice(9), 10)); return; }
  if(a === 'dl-del'){ say('Vider tout l’historique des téléchargements (**' + DH_ALL.length + '** entrée' + (DH_ALL.length > 1 ? 's' : '') + ') ? Tes achats et tes fiches ne sont pas touchés.', { chips:[ { l:'Oui, vider', a:'dl-del-yes' }, { l:'Non, garder', a:'dlh' } ] }); return; }
  if(a === 'dl-del-yes'){ dhDelete(); return; }
  if(a.indexOf('mp-dl:') === 0){ mpDownload(parseInt(a.slice(6), 10)); return; }
  if(a === 'hf-all'){ HF_OFF = 0; showHistory(''); return; }
  if(a === 'hf-back'){ if(HF.length) histShow(); else showHistory(''); return; }
  if(a === 'hf-more'){ HF_OFF += HF_PER; if(HF_OFF >= HF.length) HF_OFF = 0; histShow(); return; }
  if(a === 'hf-first'){ HF_OFF = 0; histShow(); return; }
  if(a.indexOf('hf:') === 0){ histPick(parseInt(a.slice(3), 10)); return; }
  if(a.indexOf('hf-open:') === 0){ histOpen(parseInt(a.slice(8), 10)); return; }
  if(a.indexOf('hf-pdf:') === 0){ histPdf(parseInt(a.slice(7), 10)); return; }
  if(a === 'forgot'){ var ft = (T && T.data && T.data.tel) || (REC && REC.phone) || ''; startForgot(ft); return; }
  if(a === 'rec-resend'){ if(T && T.feat === 'codeOublie'){ delete T.data.sent; T.i = 1; T.phase = 'ask'; askStep(); } else startForgot(''); return; }
  if(a === 'rec-wa'){ if(T && T.data && T.data.tel) REC = { phone: T.data.tel }; recWhatsApp(); return; }
  if(a === 'rec-wacheck'){ recWaCheck(); return; }
  if(a === 'rec-login'){ startLogin('autre ' + ((REC && REC.phone) || '')); return; }
  if(a.indexOf('ask:') === 0){ var aq = a.slice(4); detectAndRun(aq); return; }
  if(a.indexOf('pay:') === 0){ startPay(a.slice(4) || null, ''); return; }
  if(!T) return;
  if(a.indexOf('resume:') === 0){ var rid = a.slice(7); T.resumeDone = true; if(rid !== 'none'){ T.resumeId = rid; } generate(); return; }
  if(a === 'keep'){ var al = availableList(); if(al.length) useList(al); }
  else if(a === 'skip'){ storeVal(curStep().k, ''); advance(); }
  else if(a === 'blank'){ T.data.names = []; T.phase = 'recap'; recap(); }
  else if(a === 'go'){ generate(); }
  else if(a === 'pay'){
    var c = T.data.classe; T = null;
    say('Je t’ouvre le paiement du cahier de **' + c + '** (500 FCFA, une seule fois). Une fois payé, reviens me demander « Fais mon cahier d’expression écrite » : l’accès sera reconnu.');
    try{ if(typeof buyCahierEE === 'function') buyCahierEE(c); }catch(e){ console.error(e); }
  }
  else if(a === 'edit'){ T.i = AUTO[T.feat].steps.length - 1; T.phase = 'ask'; say('D’accord, renvoie-moi la liste complète (un élève par ligne).', { chips:[{ l:'Annuler', a:'cancel' }], fileBtn:true }); }
  else if(a === 'chclasse'){ T.noProfClasse = true; T.fromProfile = false; delete T.data.classe; delete T.data.matiere; delete T.data.composante; if(T.pre) delete T.pre.classe; T.i = 0; T.phase = 'ask'; askStep(); }
  else if(a === 'restart'){ T.i = 0; T.phase = 'ask'; T.data = (T.data && T.data.mode) ? { mode: T.data.mode } : {}; T.done = []; T.pre = {}; if(AUTO[T.feat] && AUTO[T.feat].init){ try{ AUTO[T.feat].init(T, ''); }catch(e){} } say('On reprend depuis le début.'); askStep(); }
}

/* ------------------------------------------------------------------ */
/* Import de fichier (liste d'élèves)                                   */
/* ------------------------------------------------------------------ */
function loadSheetJS(){
  if(window.XLSX) return Promise.resolve();
  return new Promise(function(res, rej){
    var sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    sc.onload = function(){ res(); }; sc.onerror = function(){ rej(new Error('xlsx')); };
    document.head.appendChild(sc);
  });
}
function decodeBuf(buf){
  try{ return new TextDecoder('utf-8', { fatal:true }).decode(buf); }catch(e){}
  try{ return new TextDecoder('windows-1252').decode(buf); }catch(e){}
  return new TextDecoder().decode(buf);
}
function loadLib(url, name){
  if(window[name]) return Promise.resolve();
  return new Promise(function(res, rej){
    var sc = document.createElement('script'); sc.src = url;
    sc.onload = function(){ res(); }; sc.onerror = function(){ sc.remove(); rej(new Error(name)); };
    document.head.appendChild(sc);
  });
}
async function readDocx(buf){
  await loadLib('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js', 'mammoth');
  var r = await mammoth.convertToHtml({ arrayBuffer: buf });
  var doc = new DOMParser().parseFromString(r.value, 'text/html');
  var out = [];
  doc.body.querySelectorAll('tr, p, li, h1, h2, h3').forEach(function(el){
    if(el.tagName === 'TR') out.push(Array.prototype.map.call(el.cells, function(c){ return clean(c.textContent); }).join('\t'));
    else if(!el.closest('tr')) out.push(el.textContent);
  });
  return out.join('\n');
}
async function readPdf(buf){
  var base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  await loadLib(base + 'pdf.min.js', 'pdfjsLib');
  pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
  var doc = await pdfjsLib.getDocument({ data: buf }).promise, out = [];
  for(var n = 1; n <= Math.min(doc.numPages, 10); n++){
    var c = await (await doc.getPage(n)).getTextContent(), y = null, line = '';
    c.items.forEach(function(it){
      var iy = Math.round(it.transform[5]);
      if(y !== null && Math.abs(iy - y) > 3){ out.push(line); line = ''; }
      line += (line ? ' ' : '') + it.str; y = iy;
    });
    out.push(line);
  }
  return out.map(clean).filter(Boolean).join('\n');
}
async function readPhoto(file){
  await loadLib('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', 'Tesseract');
  var r = await Tesseract.recognize(file, 'fra');
  return String(r.data.text || '').trim();
}
/* Photo : le texte lu est placé dans la zone de saisie pour que l'enseignant le corrige avant de l'envoyer. */
function toInput(txt){
  setTimeout(function(){ var i = document.getElementById('hpInput'); if(i){ i.removeAttribute('maxlength'); i.value = txt; i.focus(); } }, 50);
}
function pickFile(){
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.csv,.xlsx,.xls,.docx,.pdf,image/*'; inp.style.display = 'none';
  inp.onchange = async function(){
    var f = inp.files && inp.files[0]; inp.remove();
    if(!f || !(isListStep() || isTextStep())) return;
    var task = T, step = T.i, again = { chips:[{ l:'Annuler', a:'cancel' }], fileBtn:true };
    var photo = /^image\//.test(f.type), txt = '';
    try{
      if(photo){ say('Je lis ta photo, patiente un instant…'); busy(true); txt = await readPhoto(f); }
      else {
        busy(true);
        var buf = await f.arrayBuffer();
        if(/\.xlsx?$/i.test(f.name)){ await loadSheetJS(); var wb = XLSX.read(buf, { type:'array' }); txt = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]], { FS:'\t', blankrows:false }); }
        else if(/\.docx$/i.test(f.name)) txt = await readDocx(buf);
        else if(/\.pdf$/i.test(f.name)) txt = await readPdf(buf);
        else if(/\.(txt|csv)$/i.test(f.name)) txt = decodeBuf(buf);
        else throw new Error('format');
      }
      busy(false);
      if(T !== task || T.i !== step || T.phase !== 'ask') return;   // tâche annulée ou avancée pendant la lecture
      if(!txt.trim()){ say('Je n’ai trouvé aucun texte dans ce fichier. S’il s’agit d’un document scanné, envoie une **photo** nette de la page.', again); return; }
      if(photo){ say('Voici le texte lu sur ta photo, placé dans la zone de saisie. **Vérifie et corrige** les noms ou les mots, puis envoie.', again); toInput(txt); return; }
      user('📎 ' + f.name);
      if(isListStep()) submitList(txt); else await handleStepText(clean(txt), txt);
    }catch(e){
      console.error(e); busy(false);
      say('Je n’ai pas pu lire ce fichier (format non pris en charge ou réseau). Formats acceptés : photo, PDF, Word (.docx), Excel, .txt, .csv. Tu peux aussi coller le texte ici.', again);
    }
  };
  document.body.appendChild(inp); inp.click();
}

/* ------------------------------------------------------------------ */
/* Points d'entrée (appelés par index.html)                             */
/* ------------------------------------------------------------------ */
/* Un message qui ressemble à une liste de classe (au moins 3 lignes courtes, des noms) envoyé sans tâche en cours. */
function looksLikeList(raw){
  if(!window.LC) return null;
  var lines = String(raw).replace(/\r/g, '').split('\n').map(clean).filter(Boolean);
  if(lines.length < 3 || lines.some(function(l){ return l.length > 80 || /\?/.test(l); })) return null;
  var arr = window.LC._parse(raw);
  return arr.length >= 3 ? arr : null;
}

/* ------------------------------------------------------------------ */
/* Rappel d'expiration, « Mes achats » et « Historique des fiches » (10/12/2026)                              */
/* ------------------------------------------------------------------ */
var EXPIRY_RE = /(expir|date\s+d.?\s*(expiration|fin)|fin\s+de\s+(mon|ton|l.)\s*(abonnement|compte|acc[èe]s|code)|(abonnement|compte|code|acc[èe]s)[^.!?]{0,30}(fini|termin[ée]|valable|jusqu|encore\s+valide)|jusqu.?\s*quand|quand[^.!?]{0,30}(abonnement|compte|code)|(combien|nombre)\s+de\s+jours?|jours?\s+(restants?|qu.il\s+me\s+reste))/i;
var PURCH_RE = /\bmes\s+achats?\b|\b(voir|afficher|montre[rz]?|retrouver|liste)\b[^.!?]{0,25}\bachats?\b|ce\s+que\s+j.?ai\s+(achet|pay)|(fiches?\s+pr[êe]tes?|r[ée]sum[ée]s?|ressources?)\s+(que\s+j.?ai\s+)?(achet|pay)[ée]/i;
var HIST_RE = /historique(?!\s+(des\s+)?t[ée]l[ée]charg)|(retrouv|rouvr|ouvr|modifi|revoir|revoi|reprend|reprendre)\w*\s+(ma|mes|une|la|les|cette)\s+(derni[èe]res?\s+)?fiches?|(ma|mes)\s+derni[èe]res?\s+fiches?|fiches?\s+(que\s+j.?ai\s+)?(d[ée]j[àa]\s+)?(cr[ée]{2}s?|faites?|r[ée]dig[ée]es?|enregistr[ée]es?)/i;
var DLH_RE = /historique\s+(?:de[s]?\s+|d['’]\s*)?(?:mes\s+)?t[ée]l[ée]chargements?|\bmes\s+t[ée]l[ée]chargements?\b|(?:ce|ceux|fichiers?|documents?)\s+(?:que\s+)?j.?ai\s+t[ée]l[ée]charg/i;
function infoIntent(q){
  q = String(q || ''); if(q.length > 160) return null;
  if(DLH_RE.test(q)) return 'dlh';
  var h = HIST_RE.test(q), p = PURCH_RE.test(q);
  if(h && p) return null;   // « Où retrouver mes fiches et mes achats ? » : question d'aide, réponse du serveur
  if(h) return 'history';
  if(p) return 'purchases';
  if(EXPIRY_RE.test(q) && /\b(mon|ma|mes|moi|me|m)\b/i.test(q) && !/(renouvel|r[ée]abonn|payer|pay[ée]e?\b)/i.test(q)) return 'expiry';
  return null;
}

/* --- Rappel d'expiration de l'abonnement ---
   Mr KINVOS prévient dans le chat 7 jours avant la fin (et après la fin), une fois par jour, avec un bouton « Renouveler ici ».
   Une pastille rouge sur son bouton signale le rappel avant même d'ouvrir le chat. Sur demande (« Quand expire mon abonnement ? ») il donne la date. */
var REMIND_DAYS = 7, REMIND_KEY = 'fpb_mk_remind_v1';
function expiryInfo(){
  var s = null; try{ s = getSession(); }catch(e){}
  if(!s || !s.phone) return null;
  if(s.unlimited && !s.ambassador) return { unlimited:true, s:s };
  var ts = Number(s.expiryTs) || 0; if(!ts) return null;
  var t = Date.now();
  return { s:s, ts:ts, days: Math.ceil((ts - t) / 86400000), expired: ts <= t, ambassador: !!s.ambassador };
}
function remindStamp(x){ return Math.floor(x.ts / 86400000) + '|' + new Date().toISOString().slice(0, 10); }
function remindDue(){
  try{
    var x = expiryInfo(); if(!x || x.unlimited) return false;
    if(!x.expired && x.days > REMIND_DAYS) return false;
    return localStorage.getItem(REMIND_KEY + '_' + clean(x.s.phone)) !== remindStamp(x);
  }catch(e){ return false; }
}
function expiryWhat(x){ return x.ambassador ? 'Ton code ambassadeur' : 'Ton abonnement'; }
function expiryQuota(x){
  var s = x.s;
  if(x.ambassador || !(s.quotaTotal > 0)) return '';
  var rest = s.quotaTotal - (s.quotaUsed || 0);
  return '\nFiches de l’abonnement : **' + Math.max(0, rest) + ' restante' + (rest > 1 ? 's' : '') + '** sur ' + s.quotaTotal + '.';
}
function expiryMessage(x, remind){
  var what = expiryWhat(x), pl = x.s.planLabel ? ' (' + x.s.planLabel + ')' : '';
  if(x.expired) return '⛔ **' + what + ' a expiré** le **' + dateFr(x.ts) + '**' + pl + '. Renouvelle-le pour continuer à créer des fiches. Tes fiches déjà faites restent disponibles dans ton historique.';
  var jours = x.days <= 1 ? '**demain**' : 'dans **' + x.days + ' jours**';
  if(x.days <= REMIND_DAYS) return (remind ? '⏰ **Rappel** : ' : '⏰ ') + what + pl + ' expire ' + jours + ', le **' + dateFr(x.ts) + '**.' + expiryQuota(x) + '\nRenouvelle-le dès maintenant pour ne pas être interrompu(e) en pleine préparation.';
  return '📅 ' + what + pl + ' est valable jusqu’au **' + dateFr(x.ts) + '** (**' + x.days + ' jours** restants).' + expiryQuota(x);
}
function expiryChips(x){
  var c = [];
  if(x.expired) c.push({ l:'💳 Renouveler ici', a:'pay:compte' });
  else if(x.days <= REMIND_DAYS) c.push({ l:'💳 Renouveler ici', a:'pay:compte' }, { l:'Plus tard', a:'rm-later' });
  else c.push({ l:'💳 Prolonger mon abonnement', a:'pay:compte' });
  return c;
}
function showExpiry(){
  var x = expiryInfo();
  if(!x){
    if(!logged()){ say('Pour voir la date de fin de ton abonnement, connecte-toi à ton compte.\n[[go:login]]'); return; }
    say('Je ne trouve pas de date de fin pour ton compte. Ouvre ton profil pour voir ton abonnement.\n[[go:profile]]'); return;
  }
  if(x.unlimited){ say('Ton compte a **tous les accès, sans limite** : il n’expire pas.'); return; }
  say(expiryMessage(x, false) + '\n[[go:access]]', { chips: expiryChips(x) });
}
function remind(){
  try{
    if(T || !remindDue()) return false;
    var x = expiryInfo(); if(!x || x.unlimited) return false;
    localStorage.setItem(REMIND_KEY + '_' + clean(x.s.phone), remindStamp(x));
    say(expiryMessage(x, true), { chips: expiryChips(x) });
    return true;
  }catch(e){ return false; }
}

/* --- RAPPELS PÉDAGOGIQUES (11/12/2026) ---
   Mr KINVOS rappelle, à l'ouverture du chat (une fois par jour au plus, jamais pendant une tâche ni le même jour que le rappel d'abonnement) :
    - la PLANIFICATION MENSUELLE du mois qui vient : du 26 à la fin du mois (pour le mois suivant) et du 1er au 7 (pour le mois en cours) ;
    - le POINT D'EXÉCUTION et les STATISTIQUES du mois qui se termine : du 25 à la fin du mois et du 1er au 3 (pour le mois précédent).
   Seulement si le compte est connecté et que la fonctionnalité fait partie de son niveau. Une tâche déjà faite pour la période (journal des
   téléchargements de l'appareil ou historique du serveur déjà chargé, ou bouton « C'est déjà fait ») n'est plus rappelée.
   Boutons : « Faire … maintenant » (Mr KINVOS lance la tâche dans le chat), « C'est déjà fait », « Plus tard » (demain), « Ne plus me rappeler ».
   « Active / désactive les rappels » se dit aussi dans le chat. La pastille rouge du bouton de Mr KINVOS signale un rappel en attente. */
var PR_KEY = 'fpb_mk_peda_v1';
var PR_ITEMS = {
  planification:  { feat:'planification',  kind:'planification', ic:'🗓️', lab:'la planification mensuelle', btn:'la planification' },
  pointExecution: { feat:'pointExecution', kind:'execution',     ic:'📊', lab:'le point d’exécution du programme', btn:'le point d’exécution' },
  statistiques:   { feat:'statistiques',   kind:'stats',         ic:'📈', lab:'les statistiques de classe', btn:'les statistiques' }
};
function prPhone(){ try{ var se = getSession(); return se && se.phone ? clean(se.phone) : ''; }catch(e){ return ''; } }
function prGet(){ var ph = prPhone(); if(!ph) return null; try{ return JSON.parse(localStorage.getItem(PR_KEY + '_' + ph) || '{}') || {}; }catch(e){ return {}; } }
function prSet(o){ var ph = prPhone(); if(!ph) return; try{ localStorage.setItem(PR_KEY + '_' + ph, JSON.stringify(o)); }catch(e){} }
function prToday(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function prMonthId(y, m){ var d = new Date(y, m, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
function prMonthName(id){ var p = id.split('-'); try{ return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString('fr-FR', { month:'long' }); }catch(e){ return id; } }
/* Période visée par chaque rappel aujourd'hui (mois « AAAA-MM »), ou rien hors de sa fenêtre. */
function prPeriods(){
  var d = new Date(), day = d.getDate(), y = d.getFullYear(), m = d.getMonth(), out = {};
  if(day >= 26) out.planification = prMonthId(y, m + 1); else if(day <= 7) out.planification = prMonthId(y, m);
  if(day >= 25){ out.pointExecution = out.statistiques = prMonthId(y, m); }
  else if(day <= 3){ out.pointExecution = out.statistiques = prMonthId(y, m - 1); }
  return out;
}
function prFeatOk(k){
  try{ if(typeof tiersEnabled !== 'undefined' && !tiersEnabled) return true; }catch(e){}
  try{ return tierLimitOf(k) !== 0; }catch(e){ return true; }
}
/* Déjà fait pour la période ? Planification : depuis le 20 du mois précédent la période ; point d'exécution / statistiques : depuis le 20 du mois concerné. */
function prDoneSince(kind, since){
  var lists = [];
  try{ lists.push(JSON.parse(localStorage.getItem(FPB_DL_LOG_KEY) || '[]') || []); }catch(e){}
  try{ if(typeof fpbDlHistory !== 'undefined' && Array.isArray(fpbDlHistory)) lists.push(fpbDlHistory); }catch(e){}
  return lists.some(function(l){ return l.some(function(it){
    if(!it || it.kind !== kind) return false;
    var t = Number(it.ts) || Date.parse(it.created_at || it.date || '') || 0;
    return t >= since;
  }); });
}
function prPending(){
  if(!logged()) return [];
  var st = prGet() || {}; if(st.off) return [];
  var per = prPeriods(), done = st.done || {}, out = [];
  Object.keys(per).forEach(function(k){
    var it = PR_ITEMS[k], id = per[k], p = id.split('-');
    if(done[k] === id || !prFeatOk(it.feat)) return;
    var since = k === 'planification' ? new Date(+p[0], +p[1] - 2, 20).getTime() : new Date(+p[0], +p[1] - 1, 20).getTime();
    if(prDoneSince(it.kind, since)) return;
    out.push({ k:k, id:id, it:it });
  });
  return out;
}
function pedaDue(){ try{ var st = prGet(); return !!st && st.day !== prToday() && prPending().length > 0; }catch(e){ return false; } }
function pedaRemind(force){
  try{
    if(T) return false;
    var st = prGet(); if(!st) return false;
    if(!force && st.day === prToday()) return false;
    var list = prPending(); if(!list.length){ if(force) say('Tu es à jour' + hi() + ' : aucun rappel de planification, de point d’exécution ou de statistiques pour le moment. ✅'); return false; }
    st.day = prToday(); prSet(st);
    var lines = list.map(function(x){
      return '• ' + x.it.ic + ' ' + x.it.lab.charAt(0).toUpperCase() + x.it.lab.slice(1) + (x.k === 'planification' ? ' de **' + prMonthName(x.id) + '**' : ' du mois de **' + prMonthName(x.id) + '**');
    });
    var fin = list.some(function(x){ return x.k !== 'planification'; });
    say('📅 **Rappel' + (fin ? ' de fin de mois' : '') + '**' + hi() + ' : ' + (list.length > 1 ? 'voici ce qui t’attend' : 'c’est le moment') + ' :\n' + lines.join('\n')
      + '\nJe peux le faire avec toi ici : je te pose les questions et je t’envoie le PDF.',
      { chips: list.map(function(x){ return { l: x.it.ic + ' Faire ' + x.it.btn, a:'pr-go:' + x.k }; })
          .concat([ { l:'✅ C’est déjà fait', a:'pr-done' }, { l:'Plus tard', a:'pr-later' }, { l:'🔕 Ne plus me rappeler', a:'pr-off' } ]) });
    return true;
  }catch(e){ return false; }
}
function pedaAction(a){
  var st = prGet() || {};
  if(a.indexOf('pr-go:') === 0){ var k = a.slice(6), f = featByKey(k); if(f) runFeature(f, null, ''); return; }
  if(a === 'pr-done' || a.indexOf('pr-done:') === 0){
    var per = prPeriods(), pend = prPending(), only = a.slice(8);
    if(a === 'pr-done' && pend.length > 1){
      say('Qu’est-ce qui est déjà fait ?', { chips: pend.map(function(x){ return { l: x.it.ic + ' ' + x.it.btn.charAt(0).toUpperCase() + x.it.btn.slice(1), a:'pr-done:' + x.k }; }).concat([ { l:'✅ Tout', a:'pr-done:all' } ]) });
      return;
    }
    st.done = st.done || {};
    pend.forEach(function(x){ if(!only || only === 'all' || only === x.k) st.done[x.k] = per[x.k]; }); prSet(st);
    var rest = prPending();
    if(rest.length){ say('C’est noté' + hi() + '. Il reste encore :', { chips: rest.map(function(x){ return { l: x.it.ic + ' Faire ' + x.it.btn, a:'pr-go:' + x.k }; }).concat([ { l:'✅ C’est déjà fait', a:'pr-done' }, { l:'Plus tard', a:'pr-later' } ]) }); return; }
    say('Très bien' + hi() + ', je n’en parle plus pour cette période. 👍'); return;
  }
  if(a === 'pr-later'){ say('D’accord' + hi() + ', je te le rappellerai demain.'); return; }
  if(a === 'pr-off'){ st.off = true; prSet(st); say('C’est noté : je ne te rappelle plus la planification, le point d’exécution ni les statistiques. Pour les réactiver, écris-moi « active les rappels ».'); return; }
  if(a === 'pr-on'){ st.off = false; st.day = ''; prSet(st); say('C’est fait' + hi() + ' : les **rappels pédagogiques** sont réactivés (planification en début de mois, point d’exécution et statistiques en fin de mois).'); pedaRemind(true); return; }
}
var PR_OFF_RE = /(d[ée]sactiv|arr[êe]t|coupe|stop|plus\s+de|ne\s+plus)[^.!?]{0,25}rappels?/i;
var PR_ON_RE = /(r[ée]?activ|remet|rallum|active)[^.!?]{0,25}rappels?/i;
var PR_ASK_RE = /^(mes\s+rappels|quels?\s+rappels|rappels?\s+p[ée]dagogiques?|qu.?est.?ce\s+que\s+j.?ai\s+[àa]\s+faire\s+ce\s+mois)/i;

/* --- Mes achats --- */
var MP_ROWS = [];
function shortTxt(t, n){ t = clean(String(t || '').replace(/^↳\s*/, '')); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
var MP_DL = [], MP_PAGE = 0, MP_PER = 8;
async function showPurchases(){
  if(typeof fpbPurchasesForChat !== 'function'){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  busy(true);
  var rows;
  try{ rows = await fpbPurchasesForChat(); }
  catch(e){ console.error(e); busy(false); say('Je n’arrive pas à charger tes achats pour le moment (réseau ?).\n[[go:purchases]]', { chips:[ { l:'Réessayer', a:'mp' } ] }); return; }
  busy(false);
  MP_ROWS = rows || [];
  if(!MP_ROWS.length){
    say('Je ne trouve **aucun achat** pour le moment' + (logged() ? '.' : ' sur cet appareil. Si tu as acheté avec un compte, connecte-toi pour les retrouver.') + ' Tes fiches prêtes, résumés et ressources payés apparaîtront ici, avec leur bouton de téléchargement.\n[[go:purchases]]');
    return;
  }
  var out = [], sec = null;
  MP_DL = [];
  MP_ROWS.forEach(function(r, i){
    if(r.sec !== sec){ sec = r.sec; out.push('\n**' + sec + '**'); }
    var sub = /^↳/.test(r.title);
    out.push((sub ? '   ◦ ' : '• ') + clean(String(r.title).replace(/^↳\s*/, '')) + ' : ' + (r.ok ? '✓ ' : '') + clean(r.status));
    if(r.btn && r.act) MP_DL.push(i);
  });
  var lines = out.length > 40 ? out.slice(0, 40).concat([ '\n… et d’autres achats dans l’écran.' ]) : out;
  MP_PAGE = 0;
  var chips = mpChips();
  say('Voici tes achats (**' + MP_ROWS.length + '**) :' + lines.join('\n') + '\n' + (MP_DL.length ? '\nTouche un bouton pour télécharger' + (MP_DL.length > MP_PER ? ' (' + MP_DL.length + ' à télécharger, par groupes de ' + MP_PER + ').' : '.') : '\nTout est déjà téléchargé ✓') + '\n[[go:purchases]]', chips.length ? { chips:chips } : undefined);
}
function mpChips(){
  var from = MP_PAGE * MP_PER, c = MP_DL.slice(from, from + MP_PER).map(function(i){
    var r = MP_ROWS[i], grp = /^extra:group:/.test(r.key || '');
    return { l:(grp ? '📚 ' : '⬇️ ') + shortTxt(r.title, 26), a:'mp-dl:' + i };
  });
  if(MP_DL.length > from + MP_PER) c.push({ l:'Autres achats →', a:'mp-more' });
  else if(MP_PAGE > 0) c.push({ l:'← Premiers achats', a:'mp-first' });
  return c;
}
function mpPage(){
  var from = MP_PAGE * MP_PER, part = MP_DL.slice(from, from + MP_PER);
  say('Achats à télécharger (' + (from + 1) + ' à ' + (from + part.length) + ' sur **' + MP_DL.length + '**) :\n' + part.map(function(i){ return '• ' + shortTxt(MP_ROWS[i].title, 70) + ' : ' + clean(MP_ROWS[i].status); }).join('\n') + '\n[[go:purchases]]', { chips:mpChips() });
}
async function mpDownload(i){
  var r = MP_ROWS[i];
  if(!r || !r.act){ say('Je ne retrouve plus cet achat. Demande-moi à nouveau **Mes achats**.', { chips:[ { l:'🧾 Mes achats', a:'mp' } ] }); return; }
  if(/^extra:group:/.test(r.key || '')){ startResSame(r.key.slice(12)); return; }   // « Tous les niveaux » : on choisit le niveau à télécharger
  busy(true);
  var cf = await captureFull(function(){ return r.act(); }), got = cf.got;
  busy(false);
  var back = [ { l:'🧾 Mes achats', a:'mp' } ];
  if(got){
    var id = 'p' + Date.now(); PDFS[id] = got;
    say('Voilà' + hi() + ', ton achat est prêt : **' + got.filename + '**. Appuie sur le bouton pour le télécharger.', { pdfId:id, chips:back });
  } else if(cf.alerts.length){
    say('⚠️ ' + cf.alerts.join(' ') + '\n[[go:purchases]]', { chips:[ { l:'Réessayer', a:'mp-dl:' + i } ].concat(back) });
  } else {
    say('Je n’ai pas pu récupérer « ' + shortTxt(r.title, 60) + ' » dans le chat. Ouvre l’écran « Mes achats » : le même bouton s’y trouve.\n[[go:purchases]]', { chips:[ { l:'Réessayer', a:'mp-dl:' + i } ].concat(back) });
  }
}

/* --- Historique des téléchargements (autres fichiers que les fiches) --- */
var DH_ALL = [], DH_LIST = [], DH_KIND = '', DH_OFF = 0, DH_PER = 6;
function dhType(k){ try{ return FPB_DLH_TYPES[k] || { icon:'📄', label:'Document' }; }catch(e){ return { icon:'📄', label:'Document' }; } }
async function showDlHistory(kind){
  if(typeof fpbLoadDlHistory !== 'function'){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
  busy(true); try{ await fpbLoadDlHistory(); }catch(e){} busy(false);
  DH_ALL = Array.isArray(fpbDlHistory) ? fpbDlHistory.slice() : [];
  DH_KIND = kind || ''; DH_OFF = 0; dhShow();
}
function dhAllowed(it){ try{ return !!fpbDlHistoryAgainAction(it) && fpbDlIsLatest(it) && (isOwnerNow() || fpbDlCountOf(it) < FPB_DL_MAX); }catch(e){ return false; } }
function dhShow(){
  if(!DH_ALL.length){ say('Ton historique des téléchargements est **vide** pour le moment. Tout ce que tu télécharges (démarches, ressources, résumés, épreuves, cahiers, planifications, listes, points d’exécution, statistiques, fiches d’intégration) apparaît ici.\n[[go:dlhistory]]'); return; }
  DH_LIST = DH_KIND ? DH_ALL.filter(function(it){ return it.kind === DH_KIND; }) : DH_ALL;
  if(!DH_LIST.length){ DH_KIND = ''; DH_LIST = DH_ALL; }
  var page = DH_LIST.slice(DH_OFF, DH_OFF + DH_PER);
  var lines = page.map(function(it, k){
    var t = dhType(it.kind), n = 0; try{ n = fpbDlCountOf(it); }catch(e){}
    return (DH_OFF + k + 1) + '. ' + t.icon + ' **' + shortTxt(it.label, 70) + '**\n   ' + t.label + ' · ' + (function(){ try{ return fpbDlHistoryDate(it.ts); }catch(e){ return ''; } })() + (dhAllowed(it) ? ' · ⬇️ refaisable' : (n >= 2 && !isOwnerNow() ? ' · limite atteinte' : ''));
  });
  var chips = [];
  page.forEach(function(it, k){ if(dhAllowed(it)) chips.push({ l:'⬇️ ' + (DH_OFF + k + 1) + ' · ' + shortTxt(it.label, 22), a:'dl-again:' + (DH_OFF + k) }); });
  if(DH_OFF + DH_PER < DH_LIST.length) chips.push({ l:'Plus anciens →', a:'dl-more' });
  else if(DH_OFF > 0) chips.push({ l:'← Plus récents', a:'dl-first' });
  var counts = {}; DH_ALL.forEach(function(it){ counts[it.kind] = (counts[it.kind] || 0) + 1; });
  if(DH_KIND) chips.push({ l:'Tout voir', a:'dl-f:' });
  else Object.keys(counts).sort(function(a, b){ return counts[b] - counts[a]; }).slice(0, 3).forEach(function(k){ chips.push({ l:dhType(k).icon + ' ' + dhType(k).label + ' (' + counts[k] + ')', a:'dl-f:' + k }); });
  chips.push({ l:'🗑 Vider l’historique', a:'dl-del' });
  say('Ton historique des téléchargements' + (DH_KIND ? ' (' + dhType(DH_KIND).label + ')' : '') + ' — ' + (DH_OFF + 1) + ' à ' + (DH_OFF + page.length) + ' sur **' + DH_LIST.length + '** :\n' + lines.join('\n') + '\n\nLes fiches sont dans « Historique des fiches ». Chaque document se télécharge à nouveau ' + (isOwnerNow() ? 'sans limite (compte propriétaire).' : FPB_DL_MAX + ' fois au maximum.') + '\n[[go:dlhistory]]', { chips:chips });
}
async function dhAgain(i){
  var it = DH_LIST[i], act = it && (function(){ try{ return fpbDlHistoryAgainAction(it); }catch(e){ return null; } })();
  var back = [ { l:'🕘 Historique', a:'dlh' } ];
  if(!act){ say('Ce document ne peut pas être retéléchargé tel quel : refais-le depuis sa fonction.', { chips:back }); return; }
  if(!isOwnerNow() && fpbDlCountOf(it) >= FPB_DL_MAX){ say('Ce document a déjà été téléchargé **' + FPB_DL_MAX + ' fois** : c’est le maximum pour les autres fichiers.', { chips:back }); return; }
  busy(true);
  var cf = await captureFull(function(){ return act(); }), got = cf.got;
  busy(false);
  if(got){
    try{ fpbLogDownload(it.kind, it.label, it.ref, it.classe || ''); }catch(e){}   // le mode « capture » n'enregistre pas : on le fait ici (le compteur de 2 téléchargements reste exact)
    var id = 'p' + Date.now(); PDFS[id] = got;
    say('Voilà' + hi() + ', ton document est prêt : **' + got.filename + '**. Appuie sur le bouton pour le télécharger.', { pdfId:id, chips:back });
  } else say(cf.alerts.length ? '⚠️ ' + cf.alerts.join(' ') : 'Je n’ai pas réussi à récupérer ce document. Réessaie dans un instant.', { chips:[ { l:'Réessayer', a:'dl-again:' + i } ].concat(back) });
}
async function dhDelete(){
  busy(true);
  try{ await fetch(PAYMENT_API_BASE + '/api/delete-download-history', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(Object.assign({}, dlIdentity(), { all:true })) }); }catch(e){}
  try{ localStorage.removeItem(FPB_DL_LOG_KEY); }catch(e){}
  try{ fpbDlHistory = []; }catch(e){}
  DH_ALL = []; DH_LIST = []; busy(false);
  say('C’est fait : l’historique des téléchargements est **vidé**. Tes achats et tes fiches ne sont pas touchés.');
}

/* --- Historique des fiches --- */
var HF = [], HF_OFF = 0, HF_PER = 6;
function ficheStamp(f){ try{ return fpbFicheStamp(f); }catch(e){ return Number(f && (f.updatedAt || f.exportedAt)) || 0; } }
function ficheInfo(f){ var h = f.header || {}; return { titre: clean(h.titre) || 'Sans titre', matiere: clean(h.matiere), classe: clean(h.cours) }; }
var HF_STOP = ' le la les un une des de du mes mon ma ses fiche fiches historique voir afficher montre montrer retrouver retrouve rouvrir ouvrir ouvre modifier modifie revoir reprendre derniere dernieres deja cree crees creee faites faite fait redigee redigees enregistree enregistrees que ai jai j je veux peux pouvoir et en ';
function histTerms(q){ return norm(q).split(' ').filter(function(w){ return w.length > 1 && HF_STOP.indexOf(' ' + w + ' ') < 0; }); }
function histBuild(q){
  var list = [];
  try{ list = (typeof fiches !== 'undefined' && fiches) ? fiches.slice() : []; }catch(e){}
  list.sort(function(a, b){ return ficheStamp(b) - ficheStamp(a); });
  var terms = histTerms(q), total = list.length;
  if(terms.length) list = list.filter(function(f){ var i = ficheInfo(f), t = ' ' + norm(i.titre + ' ' + i.matiere + ' ' + i.classe) + ' '; return terms.every(function(w){ return t.indexOf(w) >= 0; }); });
  return { list:list, total:total, terms:terms };
}
function histShow(){
  var page = HF.slice(HF_OFF, HF_OFF + HF_PER);
  var lines = page.map(function(f, k){
    var i = ficheInfo(f), d = ficheStamp(f) > 1 ? dateFr(ficheStamp(f)) : '';
    return (HF_OFF + k + 1) + '. **' + i.titre + '**\n   ' + [i.matiere, i.classe, d].filter(Boolean).join(' · ') + (f.locked ? ' · 🔒 PDF généré' : ' · ✏️ modifiable');
  });
  var chips = page.map(function(f, k){ return { l: (HF_OFF + k + 1) + ' · ' + shortTxt(ficheInfo(f).titre, 24), a:'hf:' + (HF_OFF + k) }; });
  if(HF_OFF + HF_PER < HF.length) chips.push({ l:'Fiches plus anciennes', a:'hf-more' });
  if(HF_OFF > 0) chips.push({ l:'Les plus récentes', a:'hf-first' });
  say('Voici tes fiches, des plus récentes aux plus anciennes (' + (HF_OFF + 1) + ' à ' + (HF_OFF + page.length) + ' sur **' + HF.length + '**) :\n' + lines.join('\n') + '\n\nTouche une fiche pour l’ouvrir ou récupérer son PDF.\n[[go:history]]', { chips:chips });
}
function showHistory(q){
  var r = histBuild(q);
  if(!r.total){ say('Tu n’as **aucune fiche** enregistrée pour le moment. Dis « Je veux créer une fiche » et je la rédige avec toi.', { chips:[ { l:'✍️ Rédiger une fiche', a:'ask:Je veux créer une fiche' } ] }); return; }
  if(!r.list.length){ say('Je ne trouve aucune fiche qui correspond à « ' + clean(r.terms.join(' ')) + ' ». Tu as **' + r.total + '** fiche' + (r.total > 1 ? 's' : '') + ' en tout.\n[[go:history]]', { chips:[ { l:'Voir mes dernières fiches', a:'hf-all' } ] }); return; }
  HF = r.list; HF_OFF = 0; histShow();
}
function histPick(i){
  var f = HF[i]; if(!f){ say('Je ne retrouve plus cette fiche. Redemande-moi l’historique des fiches.', { chips:[ { l:'🗂️ Historique des fiches', a:'hf-all' } ] }); return; }
  var n = ficheInfo(f);
  say('Fiche **« ' + n.titre + ' »**' + (n.matiere ? ' (' + n.matiere + (n.classe ? ', ' + n.classe : '') + ')' : '') + (f.locked ? ' : le PDF a déjà été généré, elle se consulte sans modification.' : '') + '\nQue veux-tu faire ?',
    { chips:[ { l: f.locked ? '👁️ La consulter' : '✏️ L’ouvrir et la modifier', a:'hf-open:' + i }, { l:'📄 Son PDF', a:'hf-pdf:' + i }, { l:'← Retour à la liste', a:'hf-back' } ] });
}
function histOpen(i){
  var f = HF[i]; if(!f){ say('Je ne retrouve plus cette fiche.'); return; }
  var id = f.id;
  try{ fpbHelpClose(true); fpbLayerDone('help', function(){ openFiche(id); }); }
  catch(e){ try{ openFiche(id); }catch(_){} }
}
async function histPdf(i){
  var f = HF[i]; if(!f){ say('Je ne retrouve plus cette fiche.'); return; }
  if(typeof html2pdf === 'undefined' || typeof PDFLib === 'undefined'){ say('La bibliothèque PDF n’est pas chargée (pas de connexion ?). Ouvre la fiche pour la télécharger.', { chips:[ { l:'Ouvrir la fiche', a:'hf-open:' + i } ] }); return; }
  busy(true);
  var blob = null;
  try{ blob = await buildFichesMergedPdf([f.id]); }catch(e){ console.error(e); }
  busy(false);
  if(!blob){ say('Je n’ai pas réussi à créer le PDF de cette fiche. Ouvre-la pour le télécharger.', { chips:[ { l:'Ouvrir la fiche', a:'hf-open:' + i }, { l:'Réessayer', a:'hf-pdf:' + i } ] }); return; }
  var n = ficheInfo(f), id = 'p' + Date.now();
  PDFS[id] = { blob:blob, filename: ('Fiche_' + (n.classe ? n.classe + '_' : '') + n.titre).replace(/[^\w\-]+/g, '_').replace(/_+/g, '_').slice(0, 80) + '.pdf' };
  say('Voilà' + hi() + ', le PDF de ta fiche **« ' + n.titre + ' »** est prêt. Appuie sur le bouton pour le télécharger. Aucun accès n’est décompté.', { pdfId:id, chips:[ { l:'← Retour à la liste', a:'hf-back' } ] });
}

window.MKT = {
  remind: function(){ return remind() || pedaRemind(false); },
  remindDue: function(){ return remindDue() || pedaDue(); },
  payBoot: function(retId){ setTimeout(function(){ cpResume(retId); }, 1200); },
  /* Renvoie true quand Mr KINVOS a traité le message lui-même (sinon, la question part au serveur d'aide). */
  tryHandle: async function(rawQ){
    var raw = String(rawQ == null ? '' : rawQ), q = clean(raw);
    var rawStep = !!(T && T.phase === 'ask' && curStep().raw);   // message ou adresse : texte libre, jamais pris pour une autre demande
    if(!online() && !T && isForgot(q)) return false;
    if(isForgot(q) && !rawStep && !isListStep() && !isTextStep()){ user(q); startForgot(q); return true; }
    /* Propriétaire : autre nom sur les documents (« Je veux le calcul mental CE2 au nom de Mme Dossou », « Mets le nom Mme Dossou », bouton « Autre nom »). */
    if(NAME_ASK){
      user(q);
      if(CANCEL_RE.test(q) && q.length < 30){ runAction('name-cancel'); return true; }
      if(NAME_RESET_RE.test(q) || /^(mon nom|moi|habituel|normal)$/i.test(q)){ runAction('name-reset'); return true; }
      if(NAME_NONE_RE.test(q) || /^(aucun|sans|rien)$/i.test(q)){ runAction('name-none'); return true; }
      if(q.length < 2){ say('Écris le nom à mettre sur le document (au moins 2 lettres).'); return true; }
      OWNER_NAME = q.slice(0, 60); OWNER_NONAME = false; NAME_ASK = false;
      say('D’accord' + hi() + ', j’écris **' + OWNER_NAME + '** sur tes documents jusqu’à ce que tu me dises « reprends mon nom ».');
      if(T && T.phase === 'recap') recap();
      return true;
    }
    if(isOwnerNow() && !rawStep && !isListStep() && !isTextStep() && !(T && T.phase === 'ask')){
      var on = ownerNameFrom(raw);
      if(on){
        if(on.reset){ OWNER_NAME = null; OWNER_NONAME = false; } else if(on.noname){ OWNER_NONAME = true; OWNER_NAME = null; } else { OWNER_NAME = on.name; OWNER_NONAME = false; }
        raw = on.rest; q = clean(raw);
        if(q.length < 4){
          user(clean(rawQ));
          say(on.reset ? 'D’accord, j’écris de nouveau **ton nom habituel** sur tes documents.' : on.noname ? 'D’accord, **aucun nom** ne sera écrit sur tes documents (ni « Par : », ni filigrane) jusqu’à ce que tu me dises « reprends mon nom ».' : 'D’accord' + hi() + ', j’écris **' + OWNER_NAME + '** sur tes documents jusqu’à ce que tu me dises « reprends mon nom ».');
          if(T && T.phase === 'recap') recap();
          return true;
        }
      }
    }
    if(T && T.phase !== 'ask' && T.phase !== 'work'){
      /* Récapitulatif ou paiement en attente : une nouvelle demande remplace la tâche ; une question va au serveur ; sinon on rappelle les boutons. */
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      if(detectFeature(q) || ACCESS_RE.test(q) || trackIntent(q) || infoIntent(q) || (AMB_RE.test(q) && !QUESTION_RE.test(q)) || profilIntent(q)) T = null;
      else if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
      else { user(q); if(T.feat === 'paiement' || T.feat === 'regroup' || T.feat === 'papier' || T.feat === 'impression' || T.feat === 'suggestion' || T.feat === 'profil' || T.feat === 'ambassadeur' || T.feat === 'ambSuivi' || T.feat === 'papSuivi'){ recap(); return true; } say('Touche une des options ci-dessous, ou écris « annuler ».', { chips: AUTO[T.feat] && AUTO[T.feat].generic ? recapChips() : T.feat === 'fiches' ? [ { l:'Rédiger ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] : T.phase === 'pay' ? [ { l:'Payer 500 FCFA', a:'pay' }, { l:'Page vierge (gratuit)', a:'blank' }, { l:'Annuler', a:'cancel' } ] : [ { l:T.feat === 'expression' ? 'Créer mon cahier' : 'Créer mon PDF', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    }
    /* Liberté pendant une tâche : une nouvelle demande la remplace, sans devoir écrire « annuler »
       (sauf quand on attend une liste, un texte ou un titre de leçon). */
    if(T && T.phase === 'ask' && !isListStep() && !isTextStep() && curStep().k !== 'titre' && !curStep().free){
      var nf = detectFeature(q);
      if(nf || ACCESS_RE.test(q) || trackIntent(q) || infoIntent(q) || (AMB_RE.test(q) && !QUESTION_RE.test(q)) || profilIntent(q)){ T = null; syncInput(); }
      else {
        var cs = curStep(), words = q.split(' ').length;
        if(words >= 4 && !/\d/.test(q) && (cs.parse || cs.resolve) && !(cs.parse ? cs.parse(q) : cs.resolve(q))) return false;   // phrase libre : on discute
        if(words >= 4 && !/\d/.test(q) && cs.secret) return false;
      }
    }
    if(T){
      var isSecret = isSecretStep(), isList = isListStep(), isText = isTextStep(), isTitle = !!(T.phase === 'ask' && T.feat === 'fiches' && curStep().k === 'titre');
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      /* Question libre pendant une tâche : réponse du serveur d'aide, puis Mr KINVOS reprend la tâche (resume). */
      if(!rawStep && !isList && !isText && !isTitle && !isSecret && (QUESTION_RE.test(q) || /\?\s*$/.test(q))) return false;
      /* La liste des élèves n'est jamais recopiée dans la conversation (elle partirait au serveur d'aide avec l'historique). */
      user(isList ? '📋 Liste de classe envoyée' : isText ? '📝 Texte envoyé' : isSecret ? (T.feat === 'codeOublie' ? '🔒 Code reçu envoyé' : '🔒 Code d’accès envoyé') : q);
      await handleStepText(q, raw);
      return true;
    }
    /* L'enseignant envoie directement la liste de sa classe : Mr KINVOS demande ce qu'il doit en faire. */
    /* Suivi d'une demande d'Ambassadeur ou d'une commande papier : peut se dire sous forme de question (« Où en est ma commande ? »). */
    if(!T && q.length < 120 && /rappel/i.test(q) && !/abonnement|expir/i.test(q)){
      if(PR_OFF_RE.test(q) && !/^(r[ée]?activ|active|remet)/i.test(q)){ user(q); pedaAction('pr-off'); return true; }
      if(PR_ON_RE.test(q)){ user(q); pedaAction('pr-on'); return true; }
      if(PR_ASK_RE.test(q)){ user(q); pedaRemind(true); return true; }
    }
    var ti = trackIntent(q);
    if(ti && !online()) return false;   // hors connexion : message gardé, rejoué au retour du réseau
    if(ti){ user(q); if(ti === 'amb') startAmbTrack(q); else startPaperTrack(q); return true; }
    /* Abonnement (date de fin), achats, historique des fiches : réponses directes, y compris sous forme de question. */
    var ii = T ? null : infoIntent(q);
    if(ii && (ii === 'purchases' || ii === 'dlh') && !online()) return false;
    if(ii){ user(q); if(ii === 'expiry') showExpiry(); else if(ii === 'purchases') await showPurchases(); else if(ii === 'dlh') await showDlHistory(''); else showHistory(q); return true; }
    var arr = looksLikeList(raw);
    if(arr){
      PL = arr.map(function(e){ return { n: clean(e.n), f: !!e.f }; });
      user('📋 Liste de classe envoyée');
      say('J’ai bien reçu ta liste de **' + PL.length + ' élèves**. Qu’est-ce que je fais avec ?',
        { chips:[ { l:'📋 La liste alphabétique', a:'pl-liste' }, { l:'📓 Le cahier d’expression écrite', a:'pl-ee' }, { l:'Annuler', a:'cancel' } ] });
      return true;
    }
    if(q.length < 160 && !QUESTION_RE.test(q)){
      if(PROFIL_NOM_RE.test(q) && !isOwnerNow()){ user(q); say('Ton **nom** ne peut pas être modifié ici : c’est celui de ton inscription, il figure sur tes fiches. Pour le changer, contacte l’équipe FicheProBot sur WhatsApp.\n\nJe peux en revanche mettre à jour le reste de ton profil : école, circonscription, classe, Directeur, ville, fonction, présentation, e-mail et WhatsApp.', { chips:[ { l:'✏️ Modifier mon profil', a:'prof-again' } ] }); return true; }
      if(profilIntent(q)){ user(q); startProfil(q); return true; }
      if(AMB_RE.test(q)){ user(q); startTask('ambassadeur', 'D’accord' + hi() + ', on prépare ta demande d’Ambassadeur ici même. Je te pose quelques questions, puis j’envoie ta demande à l’équipe.'); return true; }
      if(SUG_RE.test(q)){ user(q); startTask('suggestion', 'D’accord' + hi() + ', je transmets ton message à l’équipe.'); return true; }
      if(PRINT_RE.test(q) && !/t[ée]l[ée]charg/i.test(q)){ user(q); startPay('impression', q); return true; }
    }
    if(ACCESS_RE.test(q) && q.length < 160 && !online()) return false;
    if(ACCESS_RE.test(q) && q.length < 160){ user(q); await showAccesses(); return true; }
    var f = detectFeature(q);
    if(!f) return false;
    user(q); await runFeature(f, null, q); return true;
  },
  /* Après une réponse libre du serveur d'aide : Mr KINVOS reprend la tâche en cours. */
  resume: function(){
    if(!T) return;
    if(T.phase === 'ask'){ say('On reprend ta tâche (**' + AUTO[T.feat].label + '**) là où on s’était arrêtés :'); askStep(); }
    else if(T.phase === 'recap'){ recap(); }
  },
  chip: function(c){
    user(c.l);
    if(c.a) runAction(c.a);
    else if(T) handleStepText(clean(c.v));
  },
  pickFile: pickFile,
  /* Message gardé hors connexion, rejoué au retour du réseau : il est déjà dans la conversation, on ne le réaffiche pas. */
  tryQueued: async function(q){ ECHO_OFF = true; try{ return await window.MKT.tryHandle(q); } finally { ECHO_OFF = false; } },
  inTask: function(){ return !!T; },
  /* Étape où l'enseignant écrit librement (message, adresse, texte, liste, titre) : « parler à l'équipe » y reste du texte. */
  freeStep: function(){ try{ return !!(T && T.phase === 'ask' && (curStep().raw || curStep().free || isTextStep() || isListStep() || (T.feat === 'suggestion'))); }catch(e){ return false; } },
  netBack: netBack,
  ctx: taskCtx,
  loginSubmit: loginSubmit,
  signSubmit: signSubmit,
  bar: taskBar,
  menu: function(q){ T = null; syncInput(); fpbHelpAsk(q); },
  quit: function(){ if(!T) return; busy(false); runAction('cancel'); },
  sync: syncInput,   // rouvre la fenêtre d'aide : remet le masque sur le champ si on est à l'étape du code
  hasPdf: function(id){ return !!PDFS[id]; },
  download: function(id){ var p = PDFS[id]; if(p) downloadPdfBlob(p.blob, p.filename); }   // sans journal : l'historique a déjà été mis à jour à l'envoi
};
})();

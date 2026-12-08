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
  (CE1 à CM2), la matière et le titre de la séance, vérifie les accès « Fiches » ET « Mode Assisté », rédige la fiche avec le même code
  que l'écran de création (générateur de la matière + IA), l'enregistre dans l'historique des fiches (elle reste modifiable) et
  envoie le PDF dans la conversation.

  FORME DE LA FICHE (décembre 2026) : après le titre, Mr KINVOS demande « Dactylographie ou Manuscrite ? » (CE1 à CM2 ; question sautée pour
  CI et CP, dont le format manuscrit n'existe pas). Le choix règle f.sortie, comme l'écran « Quelle forme de fiche ? » du Mode Assisté.
  Si l'enseignant l'a déjà dit dans sa demande (« fiche manuscrite de… »), la question n'est pas reposée.

  MÊME RENDU QUE L'APPLICATION : le PDF passe par buildFichesMergedPdf (même mise en page que l'export de l'écran fiche). Comme dans l'application :
  le nom de l'enseignant (« Par : » + filigrane) est demandé s'il manque ; la date d'élaboration est inscrite ; les résumés de cours sont chargés
  avant la rédaction et le champ « Résumé » est rempli d'après le titre (si aucun ne correspond, Mr KINVOS propose de choisir le résumé de la leçon).

  Pour ajouter une tâche automatisée : une entrée dans AUTO (étapes + génération) et auto:true dans FEATS.

  Dépend de index.html : getSession, tierCall, tierLimitOf, tierStatus, tierRefreshStatus, tierWindowOpen, tierWindowSet,
  TIER_FEATURES_META, tiersEnabled, remainingQuota, sessionTierName, downloadPdfBlob, fpbLogDownload, fpbHelpPush, fpbHelpBusy,
  fpbHelpRender ;  pour les fiches : blankFiche, ASSISTED_GENERATORS, SUBJECTS, applyAiGeneratedFields, aiFieldStatus, fixTitrePlaceholder,
  fiches, saveFiches, recordFicheCreated, fpbTierFicheGate, fpbLastGateInfo, buildFichesMergedPdf, matiereShortLabel, canCreateFiche,
  sessionHasAssisted, isPremium ;  et de liste-classe.js (window.LC).
*/
(function(){
'use strict';

function clean(x){ return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }

/* ------------------------------------------------------------------ */
/* Fonctionnalités reconnues                                            */
/* ------------------------------------------------------------------ */
var FEATS = [
  { key:'listeAlpha',     label:'Liste de la classe',            go:'liste',      auto:true, re:/liste\s+(alphab[ée]tique|de\s+(la\s+)?classe|des\s+[ée]l[èe]ves)|liste\s+de\s+classe/i },
  { key:'integration',    label:'Fiche d’intégration',           go:'integration',re:/int[ée]gration/i },
  { key:'fiches',         label:'Création de fiches',            go:'new',        auto:true, re:/((nouvelle|une)\s+fiche\b|fiche\s+(p[ée]dagogique|de\s+pr[ée]paration|de\s+(grammaire|conjugaison|orthographe|lecture|maths?|math[ée]matiques?|vocabulaire|communication|po[ée]sie|chant|dessin|eps|est|histoire|g[ée]ographie|morale|civisme)))/i, not:/int[ée]gration|pr[êe]te|liste|d.?[ée]preuve/i },
  { key:'assiste',        label:'Mode Assisté',                  go:'new',        re:/mode\s+assist[ée]/i },
  { key:'planification',  label:'Planification mensuelle',       go:'planif',     re:/planification/i },
  { key:'pointExecution', label:'Point d’exécution du programme', go:'execution',  re:/point\s+d.?ex[ée]cution|ex[ée]cution\s+du\s+programme/i },
  { key:'statistiques',   label:'Statistiques de classe',        go:'stats',      re:/statistiques?/i },
  { key:'expression',     label:'Cahier d’expression écrite',    go:'expression', auto:true, re:/expression\s+[ée]crite|cahier\s+d.?expression/i },
  { key:'demarchesDl',    label:'Téléchargement des démarches',  go:'demarches',  re:/d[ée]marches?/i },
  { key:'resumesDl',      label:'Téléchargement des résumés',    go:'resumes',    re:/r[ée]sum[ée]s?/i },
  { key:'ressourcesDl',   label:'Téléchargement des ressources', go:'resources',  re:/ressources?/i },
  { key:'epreuve',        label:'Épreuves',                      go:'epreuves',   re:/[ée]preuves?/i },
];
var LABELS = {}; FEATS.forEach(function(f){ LABELS[f.key] = f.label; });

var ACTION_RE = /(fais|fait|faire|pr[ée]par|g[ée]n[èe]r|cr[ée]e|cr[ée]er|donne|envoie|t[ée]l[ée]charg|je\s+veux|je\s+voudrais|j.aimerais|aide[- ]moi|besoin|il\s+me\s+faut|peux[- ]tu|pouvez|ouvre|imprim|monte|r[ée]dige)/i;
var QUESTION_RE = /^(comment|o[uù]\s|pourquoi|quand|qu.est|c.est\s+quoi|combien\s+(co[ûu]te|de\s+prix)|quel|quelle|est-ce)/i;
var ACCESS_RE = /(mes\s+acc[èe]s|acc[èe]s\s+(restants?|[ée]puis[ée]s?|disponibles?)|combien.*(reste|restant)|ce\s+qu.il\s+me\s+reste)/i;
var CANCEL_RE = /^(annule|annuler|stop|laisse\s+tomber|quitter|arr[êe]te)/i;

function detectFeature(q){
  if(q.length > 220 || QUESTION_RE.test(q) || !ACTION_RE.test(q)) return null;
  for(var i = 0; i < FEATS.length; i++) if(FEATS[i].re.test(q) && !(FEATS[i].not && FEATS[i].not.test(q))) return FEATS[i];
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
function say(text, extra){ fpbHelpPush('bot', text, extra); syncInput(); }
function user(text){ fpbHelpPush('user', text); }
function busy(on){ fpbHelpBusy = !!on; fpbHelpRender(); }
function syncInput(){
  var i = document.getElementById('hpInput'); if(!i) return;
  i.placeholder = T ? 'Écris ta réponse à Mr KINVOS…' : 'Pose ta question à Mr KINVOS…';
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
  if(!s.enseignant){
    try{ var se = getSession(); if(se){ var nm = clean((se.prenom || '') + ' ' + (se.nom || '')); if(nm) s.enseignant = nm; } }catch(e){}
  }
  s.loaded = true;
}
var CLASSES_EE = ['CE1','CE2','CM1','CM2'];
var PL = null;       // liste de classe envoyée par l'enseignant [{n,f}], gardée en mémoire seulement : sert à la liste alphabétique ET au cahier d'expression écrite
var AUTO = {
  listeAlpha: {
    kind: 'liste', label: 'liste alphabétique de classe',
    steps: [
      { k:'ecole',      q:'Quel est le nom de ton école ?' },
      { k:'circ',       q:'Quelle est ta circonscription scolaire ?' },
      { k:'groupe',     q:'Quel est ton groupe pédagogique ?' },
      { k:'classe',     q:'Quelle est ta classe ?', choices:CLASSES },
      { k:'directeur',  q:'Quel est le nom du directeur (ou de la directrice) ? Il s’écrira en bas à gauche, avec sa place de signature.', optional:true },
      { k:'enseignant', q:'Et ton nom, pour la signature en bas à droite ?', optional:true },
      { k:'eleves',     q:'Envoie-moi maintenant la liste de ta classe : **un élève par ligne**, NOM puis prénoms, puis **F** pour une fille ou **G** pour un garçon (exemple : AGBO Marie F). Tu peux la coller ici (Maj + Entrée pour passer à la ligne) ou importer un fichier.' }
    ]
  },
  expression: {
    kind: 'cahier-ee', label: 'cahier d’expression écrite',
    steps: [
      { k:'classe', q:'Pour quelle classe est le cahier d’expression écrite ?', choices:CLASSES_EE },
      { k:'eleves', q:'Envoie-moi la liste de ta classe : **un élève par ligne** (NOM puis prénoms). Le cahier aura une page de garde puis **une page par élève**, avec son nom déjà inscrit. Tu peux la coller ici (Maj + Entrée pour passer à la ligne) ou importer un fichier.' }
    ]
  }
};
/* ---- Rédaction de fiches (Mode Assisté) : matières proposées = celles de CE1–CM2 qui ont un générateur assisté ---- */
var FICHE_CLASSES = ['CI','CP','CE1','CE2','CM1','CM2'];
var TEXTE_MAT = { chant:'les **paroles du chant**', poesie:'le **texte du poème**', conte:'le **texte du conte** (ou son résumé)' };
var FICHE_EXCLUDE = ['cicpChant','cicpPoesie','cicpConte'];   // le texte du chant / de la poésie / du conte doit être saisi par l'enseignant dans la fiche
function isCicp(c){ return c === 'CI' || c === 'CP'; }
function norm(x){ return String(x == null ? '' : x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function ficheSubjects(classe){
  var out = [];
  try{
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
function subjectChips(){ return ficheSubjects(T && T.data && T.data.classe).map(function(m){ return { l: shortSubject(m.label), v: m.label }; }); }
AUTO.fiches = {
  kind: 'fiche', label: 'fiche pédagogique (Mode Assisté)',
  steps: [
    { k:'classe',  q:'Pour quelle classe est la fiche ?', choices: FICHE_CLASSES },
    { k:'matiere', q:'Dans quelle matière ? Choisis ci-dessous ou écris son nom.', resolve: function(q){ return findSubjectIn(q, T && T.data && T.data.classe); } },
    { k:'titre',   q:'Quel est le **titre de la séance** ? (exemple : Le nom propre et le nom commun)' },
    /* Chant, poésie, conte : le texte vient de l'enseignant, jamais de l'IA. */
    { k:'texte', q:'', skip: function(){ return !(T && T.data && TEXTE_MAT[T.data.matiere]); } },
    /* Forme de la fiche (comme l'écran « Quelle forme de fiche ? ») : seulement CE1 à CM2 — le format manuscrit n'existe pas pour CI et CP. */
    { k:'sortie',  q:'Tu veux ta fiche en **Dactylographie** (fiche tapée, prête à imprimer) ou **Manuscrite** (fiche à écrire à la main, sur papier à carreaux) ?',
      choices: ['Dactylographie','Manuscrite'], skip: function(){ return isCicp(T && T.data && T.data.classe); } },
    /* Nom écrit à côté de « Par : » et en filigrane : demandé seulement si le compte n'en a pas (comme l'application au téléchargement). */
    { k:'nom', q:'Quel est ton **nom et prénom** ? Il sera écrit à côté de « Par : » et en filigrane sur ta fiche.', skip: function(){ return knownNameOk(); } }
  ]
};
function sortieOf(q){
  var t = String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if(/manuscri|a la main|ecrit(e)? a la main/.test(t)) return 'Manuscrite';
  if(/dactylo|\btapee?s?\b|ordinateur/.test(t)) return 'Dactylographie';
  return '';
}
function knownNameOk(){
  try{ return String(typeof knownTeacherName === 'function' ? knownTeacherName() : '').trim().length >= 2; }catch(e){ return false; }
}
function stepSkipped(st){ try{ return !!(st && st.skip && st.skip()); }catch(e){ return false; } }
function prefillFiche(t, q){
  var m = /(?:^|[^A-Za-z0-9])(CE1|CE2|CM1|CM2)(?![A-Za-z0-9])/i.exec(q || '') || /(?:^|[^A-Za-z0-9])(CI|CP)(?![A-Za-z0-9-])/.exec(q || '');
  if(m) t.data.classe = m[1].toUpperCase();
  var k = findSubjectIn(q, t.data.classe); if(k) t.data.matiere = k;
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
  return T.data && T.data[k] ? clean(T.data[k]) : '';
}
function storeVal(k, v){
  if(T.feat === 'listeAlpha') window.LC.set(k, v);
  else T.data[k] = v;
}
function askStep(){
  var st = curStep(), chips = [], sug = st.k !== 'eleves' ? dataOf(st.k) : '';
  if(st.k === 'matiere' && T.feat === 'fiches') chips = subjectChips();
  else if(st.choices) st.choices.forEach(function(c){ chips.push({ l:c, v:c }); });
  else if(sug) chips.push({ l:'Garder : ' + sug, v:sug });
  if(st.k === 'eleves'){
    var al = availableList();
    if(al.length) chips.push({ l:'Garder la liste de ma classe (' + al.length + ' élèves)', a:'keep' });
    if(T.feat === 'expression') chips.push({ l:'Sans liste (page vierge, gratuit)', a:'blank' });
  }
  if(st.optional) chips.push({ l:'Passer', a:'skip' });
  chips.push({ l:'Annuler', a:'cancel' });
  var qq = st.k === 'texte' ? 'Envoie-moi ' + TEXTE_MAT[T.data.matiere] + ' : écris ou colle le texte ici, ou importe un fichier (photo, PDF, Word, .txt).' : st.q;
  say(qq, { chips: chips, fileBtn: st.k === 'eleves' || st.k === 'texte' });
}
function advance(){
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
  if(T.feat === 'fiches'){
    say('Voici ce que j’ai reçu :\n• Classe : **' + T.data.classe + '**\n• Matière : **' + subjectLabel(T.data.matiere) + '**\n• Titre : **' + T.data.titre + '**' + (TEXTE_MAT[T.data.matiere] && T.data.texte ? '\n• Texte : **reçu** (' + T.data.texte.split('\n').length + ' ligne(s))' : '') + (T.data.nom ? '\n• Nom : **' + T.data.nom + '**' : '') + (isCicp(T.data.classe) ? '' : '\n• Forme : **' + (T.data.sortie || 'Dactylographie') + '**') + '\n\nSi tout est bon, je rédige ta fiche en **Mode Assisté** (cela peut prendre un moment) : **1 accès « Fiches » et 1 accès « Mode Assisté » seront décomptés**.',
      { chips:[ { l:'Rédiger ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  var c = counts();
  if(T.feat === 'listeAlpha'){
    var s = S();
    say('Voici ce que j’ai reçu :\n• École : **' + s.ecole + '**\n• Circonscription : **' + s.circ + '**\n• Groupe pédagogique : **' + s.groupe + '**\n• Classe : **' + s.classe + '**\n• Directeur : **' + (s.directeur || '—') + '**\n• Enseignant : **' + (s.enseignant || '—') + '**\n• Élèves : **' + c.n + '** (' + c.f + ' fille' + (c.f > 1 ? 's' : '') + ', ' + (c.n - c.f) + ' garçon' + (c.n - c.f > 1 ? 's' : '') + ')\n\nSi une fille est comptée parmi les garçons, corrige la liste en ajoutant F à la fin de son nom. Si tout est bon, je prépare le PDF : **1 accès sera décompté**.',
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
  if(st.k === 'nom'){
    var nm = clean(q).replace(/\s+/g, ' ');
    if(nm.length < 2){ say('Il me faut ton nom (2 lettres minimum). ' + st.q); return true; }
    storeVal('nom', nm.slice(0, 80)); advance(); return true;
  }
  if(st.k === 'sortie'){
    var sv = sortieOf(q);
    if(!sv){ say('Je n’ai pas compris. Choisis la forme de ta fiche :', { chips:[ { l:'Dactylographie', v:'Dactylographie' }, { l:'Manuscrite', v:'Manuscrite' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    storeVal('sortie', sv); advance(); return true;
  }
  if(st.resolve){
    var rk = st.resolve(q);
    if(!rk){ say('Je n’ai pas reconnu cette matière. Choisis-en une ci-dessous, ou écris son nom complet.', { chips: subjectChips().concat([{ l:'Annuler', a:'cancel' }]) }); return true; }
    storeVal(st.k, rk); advance(); return true;
  }
  if(st.k === 'titre' && T.feat === 'fiches'){
    if(q.length < 3){ say('Le titre est trop court. ' + st.q); return true; }
    storeVal(st.k, q.slice(0, 200)); advance(); return true;
  }
  if(st.choices && st.choices.indexOf(q.toUpperCase().replace(/\s+/g, '')) < 0 && st.choices.indexOf(q) < 0){
    var m = st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0];
    if(!m){ say('Choisis une classe parmi : ' + st.choices.join(', ') + '.', { chips: st.choices.map(function(c){ return { l:c, v:c }; }).concat([{ l:'Annuler', a:'cancel' }]) }); return true; }
    q = m;
  }
  if(!q && !st.optional){ say('Cette information est nécessaire pour préparer le PDF. ' + st.q); return true; }
  storeVal(st.k, st.choices ? (st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0] || q) : q);
  if(T.feat === 'fiches' && st.k === 'classe' && T.data.matiere && !ficheSubjects(T.data.classe).some(function(m){ return m.key === T.data.matiere; })){
    delete T.data.matiere; T.i = 0;   // (advance() passera ensuite à la matière)
  }
  advance(); return true;
}

/* Génération : accès (et paiement éventuel du cahier) vérifiés AVANT de décompter. */
async function generateFiche(){
  var d = T.data, key = d.matiere, titre = d.titre, classe = d.classe, label = subjectLabel(key);
  var retry = { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] };
  if(typeof blankFiche !== 'function' || typeof buildFichesMergedPdf !== 'function' || !ficheSubjects(classe).some(function(m){ return m.key === key; })){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.', retry); return; }
  if(typeof html2pdf === 'undefined' || typeof PDFLib === 'undefined'){ say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucun accès n’a été décompté : réessaie dans un instant.', retry); return; }
  /* Résumé : comme dans l'application, les résumés de cours sont chargés en entier AVANT la rédaction ; si aucun ne correspond au
     titre, l'enseignant choisit celui de sa leçon (ou continue sans). */
  if(!isCicp(classe) && !T.resumeDone){
    try{
      busy(true); try{ await ensureResumesLoaded(); }catch(e){} busy(false);
      var tmp = blankFiche(key, classe); tmp.header.cours = classe; tmp.header.titre = titre;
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
    }catch(e){ busy(false); console.error(e); }
  }
  try{
    if(typeof canCreateFiche === 'function' && !canCreateFiche()){ say('Tu n’as plus de fiches disponibles pour le moment. Aucun accès n’a été décompté.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); T = null; syncInput(); return; }
    if(isPremium() && !sessionHasAssisted()){ say('Le **Mode Assisté** n’est pas inclus dans ton abonnement actuel.\n[[go:access]]' + (tiersEnabled ? '\n[[go:subscribe]]' : '')); T = null; syncInput(); return; }
  }catch(e){}
  T.phase = 'work'; busy(true);
  try{   // comme au choix de la classe dans l'application : le compte retient le groupe de classes utilisé
    var se0 = getSession(), grp = isCicp(classe) ? 'ci-cp' : 'ce1-cm2';
    if(se0 && !se0.unlimited && se0.classe !== grp && typeof isPremium === 'function' && isPremium() && typeof syncClasseToAccount === 'function') await syncClasseToAccount(grp);
  }catch(e){}
  /* 1. Accès : « Fiches » + « Mode Assisté », vérifiés puis décomptés comme à la création habituelle. */
  var okGate = true;
  try{ okGate = await fpbTierFicheGate('assisted', false, true); }catch(e){ console.error(e); }
  if(!okGate){
    busy(false);
    var gi = (typeof fpbLastGateInfo !== 'undefined') ? fpbLastGateInfo : null;
    if(!gi || !gi.feature){ T.phase = 'recap'; say('Une autre création de fiche est déjà en cours. Réessaie dans un instant.', retry); return; }
    T = null; syncInput();
    var ri = gi.info || {}, a = { state: (ri.reason === 'not_in_tier' || ri.limit === 0) ? 'none' : 'out', lim: ri.limit || 0, perDay: (typeof tierFeatureMeta === 'function' && tierFeatureMeta(gi.feature).unit === 'jour') };
    say(notifyText(FEATS.filter(function(f){ return f.key === gi.feature; })[0] || FEATS.filter(function(f){ return f.key === 'fiches'; })[0], a)); return;
  }
  /* 2. Rédaction : même code que l'écran de création (générateur de la matière, puis IA pour les champs rédigés). */
  var f = null, aiFailed = false;   // (CI-CP : le tableau « Je fais / Nous faisons / Tu fais » est rédigé étape par étape par l'IA)
  try{
    f = blankFiche(key, classe);
    f.header.cours = classe;
    if(f.format === 'freeTable' && !('titre' in f.header)) f.header.theme = titre; else f.header.titre = titre;   // CI-CP : certaines matières ont « thème » au lieu de « titre »
    f.mode = 'assisted'; f.sortie = (d.sortie === 'Manuscrite' && !isCicp(classe)) ? 'manuscrite' : 'dactylo';   // forme choisie auprès de Mr KINVOS (CI/CP : toujours dactylographiée)
    if(isCicp(classe)){ try{ if(typeof cicpPrepare === 'function') cicpPrepare(f); }catch(e){} }
    else ASSISTED_GENERATORS[key](f);
    if(String(f.header.enseignant || '').trim().length < 2){ var nm0 = d.nom || (typeof knownTeacherName === 'function' ? knownTeacherName() : ''); if(nm0) f.header.enseignant = nm0; }   // nom de l'enseignant (« Par : » + filigrane)
    f._withDate = true;   // « Fiche élaborée le … » / cellule Date remplie, même sur le compte administrateur
    if(T.resumeId && !isCicp(classe)){
      var rr = (resumesCache || []).filter(function(x){ return x.id === T.resumeId; })[0], ri2 = findResumeItem(f);
      if(rr && ri2){ ri2.consignes = stripResumeStars(rr.texte).trim(); ri2._resumeManual = rr.id; }
    }
    try{ if(typeof fixTitrePlaceholder === 'function') fixTitrePlaceholder(f); }catch(e){}
    var putTexte = function(){ if(!TEXTE_MAT[key] || !d.texte) return; (f.phases || []).forEach(function(p){ p.items.forEach(function(it){ if(/: texte du (poème|conte|chant)$/.test(it.label || '')) it.consignes = d.texte; }); }); };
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
    say('Je n’ai pas réussi à rédiger la fiche. Tes accès ont déjà été décomptés pour cette création : réessaie, ou crée-la depuis l’écran « Nouvelle fiche ».', { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] });
    return;
  }
  /* 3. PDF envoyé dans la conversation. */
  var blob = null;
  try{ blob = await buildFichesMergedPdf([f.id]); }catch(e){ console.error(e); }
  busy(false);
  try{ await tierRefreshStatus(); }catch(e){}
  var left = '';
  try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf('fiches'); left = x.lim < 0 ? ' Tes accès aux fiches sont illimités.' : ' Il te reste **' + x.left + ' accès** aux fiches.'; } }catch(e){}
  var warn = aiFailed ? '\n\n⚠️ Certains champs n’ont pas pu être rédigés complètement : ouvre la fiche dans ton historique pour les compléter ou les relancer.' : '';
  T = null; syncInput();
  var again = { l:'Faire une autre fiche', a:'again-fiche' };
  if(!blob){
    say('Ta fiche est **rédigée et enregistrée** dans ton **historique des fiches**, mais je n’ai pas pu créer le PDF ici. Ouvre-la depuis l’historique pour la télécharger.' + left + warn + '\n[[go:history]]', { chips:[ again ] });
    return;
  }
  var fname = ('Fiche_' + classe + '_' + shortSubject(label) + '_' + titre).replace(/[^\w\-]+/g, '_').replace(/_+/g, '_').slice(0, 80) + '.pdf';
  var id = 'p' + Date.now();
  PDFS[id] = { blob: blob, filename: fname };
  say('Voilà, ta fiche de **' + shortSubject(label) + '** (' + classe + ') « ' + titre + ' » est prête. Appuie sur le bouton pour télécharger le PDF. Elle est aussi dans ton **historique des fiches** : tu peux l’y ouvrir pour la modifier (n° de fiche, matériel, etc.). Les accès « Fiches » et « Mode Assisté » ont été décomptés.' + left + warn + '\n[[go:history]]\n[[go:access]]', { pdfId: id, chips:[ again ] });
}
async function generate(){
  if(T && T.feat === 'fiches') return generateFiche();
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
  say('Voilà, ton PDF est prêt : **' + got.filename + '**. Appuie sur le bouton pour le télécharger. Il est aussi dans ton **historique des téléchargements**, et l’accès a bien été décompté.' + left + '\n[[go:dlhistory]]\n[[go:access]]',
      { pdfId: id, chips:[ other ] });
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
  busy(true);
  var a;
  try{ a = await accessOf(f.key); }catch(e){ a = { state:'ok', left:Infinity }; }
  if(f.key === 'fiches' && (a.state === 'ok')){   // la rédaction en Mode Assisté demande aussi l'accès « Mode Assisté »
    var a2 = null; try{ a2 = await accessOf('assiste'); }catch(e){}
    if(a2 && (a2.state === 'none' || a2.state === 'out')){ busy(false); say(notifyText(featByKey('assiste'), a2)); return; }
  }
  busy(false);
  if(a.state === 'nologin'){ say('Pour que je t’aide, il faut un compte : mes tâches utilisent les accès de ton compte.\n[[go:login]]\n[[go:subscribe]]'); return; }
  if(a.state === 'none' || a.state === 'out'){ say(notifyText(f, a)); return; }
  if(f.auto && AUTO[f.key]){
    if(f.key !== 'fiches' && (!window.LC || (f.key === 'expression' && !window.EE))){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
    if(f.key === 'fiches'){
      if(typeof SUBJECTS === 'undefined' || typeof ASSISTED_GENERATORS === 'undefined' || typeof blankFiche !== 'function'){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
      T = { feat:'fiches', i:0, phase:'ask', data:{}, preList:null };
      prefillFiche(T, rawQ);
      say('C’est d’accord, je rédige ta **fiche en Mode Assisté**. ' + leftText(a) + ' Je te demande quelques informations (classe, matière, titre), puis je te l’envoie en PDF. Elle sera aussi dans ton historique de fiches.');
      if(T.i >= AUTO.fiches.steps.length){ T.phase = 'recap'; recap(); } else askStep();
      return;
    }
    loadStored();
    T = { feat:f.key, i:0, phase:'ask', data:{}, preList: (preList && preList.length) ? preList : null };
    say('C’est d’accord, je prépare ton **' + AUTO[f.key].label + '**. ' + leftText(a) + ' Je te demande quelques informations, puis je t’envoie le PDF à télécharger (l’accès sera décompté et le PDF ira dans ton historique).');
    askStep(); return;
  }
  say('Tu as bien accès à **' + f.label + '**. ' + leftText(a) + ' Je ne peux pas encore faire cette tâche à ta place : touche le bouton pour ouvrir l’écran (l’accès se décompte à l’ouverture).\n[[go:' + f.go + ']]');
}
function featByKey(k){ return FEATS.filter(function(f){ return f.key === k; })[0]; }

function runAction(a){
  if(a === 'cancel'){ T = null; syncInput(); say('D’accord, j’arrête là. Dis-moi si tu as besoin d’autre chose.'); return; }
  if(a === 'pl-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'pl-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'again'){ runFeature(featByKey('listeAlpha')); return; }
  if(a === 'again-fiche'){ runFeature(featByKey('fiches')); return; }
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
  else if(a === 'restart'){ T.i = 0; T.phase = 'ask'; T.data = {}; say('On reprend depuis le début.'); askStep(); }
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

window.MKT = {
  /* Renvoie true quand Mr KINVOS a traité le message lui-même (sinon, la question part au serveur d'aide). */
  tryHandle: async function(rawQ){
    var raw = String(rawQ == null ? '' : rawQ), q = clean(raw);
    if(T && T.phase !== 'ask' && T.phase !== 'work'){
      /* Récapitulatif ou paiement en attente : une nouvelle demande remplace la tâche ; une question va au serveur ; sinon on rappelle les boutons. */
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      if(detectFeature(q) || ACCESS_RE.test(q)) T = null;
      else if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
      else { user(q); say('Touche une des options ci-dessous, ou écris « annuler ».', { chips: T.feat === 'fiches' ? [ { l:'Rédiger ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] : T.phase === 'pay' ? [ { l:'Payer 500 FCFA', a:'pay' }, { l:'Page vierge (gratuit)', a:'blank' }, { l:'Annuler', a:'cancel' } ] : [ { l:T.feat === 'expression' ? 'Créer mon cahier' : 'Créer mon PDF', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    }
    if(T){
      var isList = isListStep(), isText = isTextStep(), isTitle = !!(T.phase === 'ask' && T.feat === 'fiches' && curStep().k === 'titre');
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      /* Question libre pendant une tâche : réponse du serveur d'aide, puis Mr KINVOS reprend la tâche (resume). */
      if(!isList && !isText && !isTitle && (QUESTION_RE.test(q) || /\?\s*$/.test(q))) return false;
      /* La liste des élèves n'est jamais recopiée dans la conversation (elle partirait au serveur d'aide avec l'historique). */
      user(isList ? '📋 Liste de classe envoyée' : isText ? '📝 Texte envoyé' : q);
      await handleStepText(q, raw);
      return true;
    }
    /* L'enseignant envoie directement la liste de sa classe : Mr KINVOS demande ce qu'il doit en faire. */
    var arr = looksLikeList(raw);
    if(arr){
      PL = arr.map(function(e){ return { n: clean(e.n), f: !!e.f }; });
      user('📋 Liste de classe envoyée');
      say('J’ai bien reçu ta liste de **' + PL.length + ' élèves**. Qu’est-ce que je fais avec ?',
        { chips:[ { l:'📋 La liste alphabétique', a:'pl-liste' }, { l:'📓 Le cahier d’expression écrite', a:'pl-ee' }, { l:'Annuler', a:'cancel' } ] });
      return true;
    }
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
  hasPdf: function(id){ return !!PDFS[id]; },
  download: function(id){ var p = PDFS[id]; if(p) downloadPdfBlob(p.blob, p.filename); }   // sans journal : l'historique a déjà été mis à jour à l'envoi
};
})();

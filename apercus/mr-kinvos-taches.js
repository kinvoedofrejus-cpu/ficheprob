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
  { key:'pointExecution', label:'Point d’exécution du programme', go:'execution',  auto:true, re:/point\s+d.?ex[ée]cution|ex[ée]cution\s+du\s+programme/i },
  { key:'statistiques',   label:'Statistiques de classe',        go:'stats',      auto:true, re:/statistiques?/i },
  { key:'expression',     label:'Cahier d’expression écrite',    go:'expression', auto:true, re:/expression\s+[ée]crite|cahier\s+d.?expression/i },
  { key:'demarchesDl',    label:'Téléchargement des démarches',  go:'demarches',  auto:true, re:/d[ée]marches?/i },
  { key:'resumesDl',      label:'Téléchargement des résumés',    go:'resumes',    auto:true, re:/r[ée]sum[ée]s?/i },
  { key:'ressourcesDl',   label:'Téléchargement des ressources', go:'resources',  auto:true, re:/ressources?/i },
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
  i.placeholder = (T || F) ? 'Écris ta réponse à Mr KINVOS…' : 'Pose ta question à Mr KINVOS…';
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
var FICHE_EXCLUDE = ['chant','poesie','conte','cicpChant','cicpPoesie','cicpConte'];   // le texte du chant / de la poésie / du conte doit être saisi par l'enseignant dans la fiche
function isCicp(c){ return c === 'CI' || c === 'CP'; }
function fnorm(x){ return String(x == null ? '' : x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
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
        out.push({ key:k, label:label, n:fnorm(label) });
      });
    } else {
      Object.keys(SUBJECTS).forEach(function(k){ if(ASSISTED_GENERATORS[k] && FICHE_EXCLUDE.indexOf(k) < 0 && SUBJECTS[k].label) out.push({ key:k, label:SUBJECTS[k].label, n:fnorm(SUBJECTS[k].label) }); });
    }
  }catch(e){}
  return out;
}
function shortSubject(label){ try{ return matiereShortLabel(label); }catch(e){ return label; } }
/* Retrouve une matière dans un texte : le libellé complet y figure (le plus long d'abord), ou le texte est un morceau du libellé et désigne une seule matière. */
function findSubjectIn(text, classe){
  var q = fnorm(text); if(!q) return null;
  var list = ficheSubjects(classe).sort(function(a, b){ return b.n.length - a.n.length; }), i;
  for(i = 0; i < list.length; i++){
    if(list[i].n.length <= 3 && q !== list[i].n) continue;   // « est » (EST) : seulement si c'est exactement ce qui est écrit
    if((' ' + q + ' ').indexOf(' ' + list[i].n + ' ') >= 0) return list[i].key;
  }
  /* libellé sans parenthèse (« expression écrite (1er jet) » → « expression ecrite ») : seulement s'il désigne une matière unique */
  var hits = list.filter(function(m){ var base = fnorm(m.label.replace(/\(.*\)/, '')); return base.length > 3 && (' ' + q + ' ').indexOf(' ' + base + ' ') >= 0; });
  var bases = {}; hits.forEach(function(m){ bases[fnorm(m.label.replace(/\(.*\)/, ''))] = 1; });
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
    { k:'titre',   q:'Quel est le **titre de la séance** ? (exemple : Le nom propre et le nom commun)' }
  ]
};
function prefillFiche(t, q){
  var m = /(?:^|[^A-Za-z0-9])(CE1|CE2|CM1|CM2)(?![A-Za-z0-9])/i.exec(q || '') || /(?:^|[^A-Za-z0-9])(CI|CP)(?![A-Za-z0-9-])/.exec(q || '');
  if(m) t.data.classe = m[1].toUpperCase();
  var k = findSubjectIn(q, t.data.classe); if(k) t.data.matiere = k;
  var steps = AUTO.fiches.steps; t.i = 0;
  while(t.i < steps.length && t.data[steps[t.i].k]) t.i++;
}
function curStep(){ return AUTO[T.feat].steps[T.i]; }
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
  say(st.q, { chips: chips, fileBtn: st.k === 'eleves' });
}
function advance(){
  T.i++;
  var steps = AUTO[T.feat].steps;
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
    say('Voici ce que j’ai reçu :\n• Classe : **' + T.data.classe + '**\n• Matière : **' + subjectLabel(T.data.matiere) + '**\n• Titre : **' + T.data.titre + '**\n\nSi tout est bon, je rédige ta fiche en **Mode Assisté** (cela peut prendre un moment) : **1 accès « Fiches » et 1 accès « Mode Assisté » seront décomptés**.',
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

async function generateFiche(){
  var d = T.data, key = d.matiere, titre = d.titre, classe = d.classe, label = subjectLabel(key);
  var retry = { chips:[ { l:'Réessayer', a:'go' }, { l:'Annuler', a:'cancel' } ] };
  if(typeof blankFiche !== 'function' || typeof buildFichesMergedPdf !== 'function' || !ficheSubjects(classe).some(function(m){ return m.key === key; })){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.', retry); return; }
  if(typeof html2pdf === 'undefined' || typeof PDFLib === 'undefined'){ say('Les outils de création du PDF n’ont pas pu se charger (réseau ?). Aucun accès n’a été décompté : réessaie dans un instant.', retry); return; }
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
    f.mode = 'assisted'; f.sortie = 'dactylo';
    if(isCicp(classe)){ try{ if(typeof cicpPrepare === 'function') cicpPrepare(f); }catch(e){} }
    else ASSISTED_GENERATORS[key](f);
    try{ if(typeof fixTitrePlaceholder === 'function') fixTitrePlaceholder(f); }catch(e){}
    await applyAiGeneratedFields(f);
    if(aiFieldStatus[f.id] === 'error') await applyAiGeneratedFields(f, { onlyMissing:true });   // un second essai pour les champs manquants
    aiFailed = aiFieldStatus[f.id] === 'error';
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
/* Génération : accès (et paiement éventuel du cahier) vérifiés AVANT de décompter. */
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
/* ------------------------------------------------------------------ */
/* TÂCHES « MÊME PDF QUE L'APPLICATION » (décembre 2026)                */
/*  Point d'exécution · Statistiques · Démarches · Résumés · Ressources */
/*  Mr KINVOS ne fait PAS la planification mensuelle (l'enseignant     */
/*  l'ouvre lui-même).                                                  */
/*  Principe : il pose les questions dans le chat, remplit les mêmes   */
/*  données que l'écran de l'outil, puis appelle LE MÊME MOTEUR PDF    */
/*  (EXEC.pdf, SC.pdf, downloadDemarches, exportMatierePdf…) : le       */
/*  fichier obtenu est donc identique, octet pour octet dans sa mise   */
/*  en page, à celui du bouton « Télécharger » de l'outil. Les         */
/*  contrôles d'accès, paiements et noms en filigrane restent ceux de  */
/*  l'application.                                                      */
/* ------------------------------------------------------------------ */
var F = null;            // tâche « flux » en cours { key, i, steps, data, phase }
var FLOWS = {};
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function norm(s){ return clean(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'"); }
function chipList(st, data){
  var arr = typeof st.choices === 'function' ? st.choices(data) : (st.choices || (typeof st.quick === 'function' ? st.quick(data) : st.quick) || []);
  return (arr || []).map(function(c){ return typeof c === 'string' ? { l:c, v:c, val:c } : { l:c.l, v:c.l, val: c.val != null ? c.val : c.l }; });
}
function chipsUi(st, data, extra){
  var chips = chipList(st, data).map(function(c){ return { l:c.l, v:c.v }; });
  var sug = st.sug ? clean(st.sug(data)) : '';
  if(!chips.length && sug) chips.push({ l:'Garder : ' + sug, v:sug });
  if(st.optional) chips.push({ l:'Passer', a:'f-skip' });
  (extra || []).forEach(function(c){ chips.push(c); });
  chips.push({ l:'Annuler', a:'f-cancel' });
  return chips;
}
function fStep(){ return F.steps[F.i]; }
function fQuestion(st){ return typeof st.q === 'function' ? st.q(F.data) : st.q; }
function fAskStep(){ var st = fStep(); say(fQuestion(st), { chips: chipsUi(st, F.data) }); }
function fSkipOver(){ while(F.i < F.steps.length && F.steps[F.i].skip && F.steps[F.i].skip(F.data)) F.i++; }
async function fAdvance(){
  var st = F.steps[F.i];
  if(st && st.after){
    busy(true);
    var ex = null; try{ ex = await st.after(F.data); }catch(e){ console.error(e); ex = { error:'Une erreur est survenue. Réessaie dans un instant.' }; }
    busy(false);
    if(ex && ex.error){ say(ex.error, { chips:[ { l:'Réessayer', a:'f-retry' }, { l:'Annuler', a:'f-cancel' } ] }); F.retry = true; return; }
    if(ex && ex.length) F.steps.splice.apply(F.steps, [F.i + 1, 0].concat(ex));
  }
  F.retry = false; F.i++; fSkipOver();
  if(F.i >= F.steps.length){ fRecap(); return; }
  fAskStep();
}
function fRecap(){
  var fl = FLOWS[F.key], bad = fl.validate ? fl.validate(F.data) : '';
  F.phase = 'recap';
  if(bad){ say(bad, { chips:[ { l:'Recommencer', a:'f-restart' }, { l:'Annuler', a:'f-cancel' } ] }); return; }
  say(fl.recap(F.data), { chips:[ { l:fl.goLabel || 'Créer mon PDF', a:'f-go' }, { l:'Recommencer', a:'f-restart' }, { l:'Annuler', a:'f-cancel' } ] });
}
async function fText(q){
  var st = fStep(), val;
  if(!st) return;
  if(st.choices){
    var m = chipList(st, F.data).filter(function(c){ return norm(c.l) === norm(q) || norm(String(c.val)) === norm(q); })[0];
    if(!m){ say('Choisis une des propositions ci-dessous.', { chips: chipsUi(st, F.data) }); return; }
    val = m.val;
  } else if(st.parse){
    var r = st.parse(q, F.data);
    if(!r || !r.ok){ say((r && r.msg ? r.msg + '\n\n' : '') + fQuestion(st), { chips: chipsUi(st, F.data) }); return; }
    val = r.val;
  } else {
    if(!q && !st.optional){ say('Cette information est nécessaire. ' + fQuestion(st), { chips: chipsUi(st, F.data) }); return; }
    val = q;
  }
  if(st.set) st.set(F.data, val); else F.data[st.k] = val;
  await fAdvance();
}
/* Lance une tâche « flux » : l'accès a déjà été vérifié par runFeature. */
async function startFlow(f, a){
  var fl = FLOWS[f.key];
  F = { key:f.key, i:0, phase:'ask', data:{}, steps: fl.steps().slice() };
  say('C’est d’accord, je prépare ton PDF : **' + fl.label + '**. ' + leftText(a) + ' ' + (fl.intro || 'Je te pose quelques questions, puis je te l’envoie.'));
  if(fl.init){ try{ await fl.init(F.data); }catch(e){ console.error(e); } }
  F.i = 0; fSkipOver();
  if(F.i >= F.steps.length){ fRecap(); return; }
  fAskStep();
}
/* Exécute le moteur de l'application en récupérant le fichier au lieu de le télécharger (même pont que l'espace admin).
   wait : l'export se poursuit après le retour de la fonction (résumés) → on attend le fichier ou un message d'erreur. */
async function capture(fn, wait){
  var got = null, msg = '', prevCap = window.__fpbCapture, prevAlert = window.alert, t0 = Date.now();
  window.__fpbCapture = function(blob, filename){ got = { blob: blob, filename: filename }; };
  window.alert = function(m){ msg = String(m == null ? '' : m); try{ dlProgressHide(); }catch(e){} };
  try{
    await fn();
    if(wait){
      while(!got && !msg && Date.now() - t0 < 300000){
        var started = false; try{ started = dlp.startedAt >= t0; }catch(e){}
        if(!started && Date.now() - t0 > 25000) break;   // rien ne démarre : l'application attend une action (paiement, connexion…)
        await sleep(300);
      }
    }
  } finally { window.alert = prevAlert; window.__fpbCapture = prevCap; }
  return { got: got, msg: msg };
}
/* L'application demande parfois le nom dans une fenêtre : Mr KINVOS l'a déjà demandé dans le chat. */
async function withName(name, fn){
  var prev = window.askTeacherName;
  window.askTeacherName = function(){ return Promise.resolve(name || null); };
  try{ return await fn(); } finally { window.askTeacherName = prev; }
}
function consumeFailText(feat, accs){
  var a = { state: (accs.info && (accs.info.reason === 'not_in_tier' || accs.info.limit === 0)) ? 'none' : 'out', lim: accs.info && accs.info.limit || 0, perDay:false };
  return notifyText(featByKey(feat), a);
}
function fFinish(fl, out, data){
  var id = 'p' + Date.now();
  PDFS[id] = { blob: out.blob, filename: out.filename };
  if(!out.logged){ try{ fpbLogDownload(fl.kind, out.label, out.ref || fl.kind, out.classe || ''); }catch(e){} }
  var left = '';
  try{ var se = getSession(); if(se && !(se.unlimited && !se.ambassador)){ var x = statusOf(fl.feat); left = x.lim < 0 ? ' Tes accès sont illimités.' : (x.left === 0 ? ' Tu as maintenant **épuisé** tous tes accès à cette fonctionnalité.' : ' Il te reste **' + x.left + ' accès** à cette fonctionnalité.'); } }catch(e){}
  F = null; syncInput();
  say('Voilà, ton PDF est prêt : **' + out.filename + '**. C’est exactement le même fichier que celui de l’outil « ' + fl.label + ' ». Appuie sur le bouton pour le télécharger. Il est aussi dans ton **historique des téléchargements**.' + (fl.consume ? ' L’accès a bien été décompté.' : '') + left + '\n[[go:dlhistory]]\n[[go:access]]', { pdfId: id });
}
async function fGo(){
  var fl = FLOWS[F.key], data = F.data;
  F.phase = 'work'; busy(true);
  var out = null;
  try{
    if(fl.consume){
      var accs; try{ accs = await consumeAccess(fl.feat); }catch(e){ accs = { ok:true }; }
      if(!accs.ok){ busy(false); var tx = consumeFailText(fl.feat, accs); F = null; syncInput(); say(tx); return; }
    }
    out = await fl.run(data);
  }catch(e){ console.error(e); out = { error:'Je n’ai pas réussi à créer le PDF.' }; }
  busy(false);
  if(!out || !out.blob){
    F.phase = 'recap';
    say((out && out.error ? out.error : 'Je n’ai pas réussi à créer le PDF.') + (fl.consume ? ' Ton accès est déjà décompté pour les 30 prochaines minutes : tu peux réessayer sans être décompté une seconde fois.' : ''), { chips:[ { l:'Réessayer', a:'f-go' }, { l:'Annuler', a:'f-cancel' } ] });
    return;
  }
  try{ await tierRefreshStatus(); }catch(e){}
  fFinish(fl, out, data);
}
function flowAction(a){
  if(!F) return;
  if(a === 'f-cancel'){ F = null; syncInput(); say('D’accord, j’arrête là. Dis-moi si tu as besoin d’autre chose.'); }
  else if(a === 'f-go') fGo();
  else if(a === 'f-skip'){ var st = fStep(); if(st && st.optional){ if(st.set) st.set(F.data, ''); else F.data[st.k] = ''; fAdvance(); } }
  else if(a === 'f-retry') fAdvance();
  else if(a === 'f-restart'){ var fl = FLOWS[F.key]; F = { key:F.key, i:0, phase:'ask', data:{}, steps: fl.steps().slice() }; (fl.init ? Promise.resolve(fl.init(F.data)).catch(function(){}) : Promise.resolve()).then(function(){ F.i = 0; fSkipOver(); say('On reprend depuis le début.'); if(F.i >= F.steps.length) fRecap(); else fAskStep(); }); }
}
/* Outils de saisie */
function ints(text){ return (String(text).match(/\d+/g) || []).map(function(x){ return parseInt(x, 10); }); }
function pairParser(label){
  return function(text){
    var n = ints(text);
    if(n.length !== 2) return { ok:false, msg:'J’attends **deux nombres** : ' + label + ' (exemple : 18 22).' };
    return { ok:true, val:[String(n[0]), String(n[1])] };
  };
}
function textStep(k, q, o){ var s = { k:k, q:q }; for(var x in (o || {})) s[x] = o[x]; return s; }
function sessionName(){ var n = ''; try{ n = (typeof knownTeacherName === 'function') ? knownTeacherName() : ''; }catch(e){} if(!n){ try{ var s = getSession(); if(s) n = clean((s.prenom || '') + ' ' + (s.nom || '')); }catch(e){} } return n; }

/* ============================ POINT D'EXÉCUTION ============================ */
function parseGroups(text, groups){
  var t = norm(text), n = groups.length;
  if(/^(rien|aucun|aucune|0|non|zero|pas encore)$/.test(t)) return { ok:true, val:[] };
  if(/^(tout|tous|toutes|tout fait|termine|fini|complet)/.test(t)) return { ok:true, val: groups.map(function(g){ return g.key; }) };
  var m = t.match(/^(?:jusqu.?a|jusqu.?en|les)?\s*(\d+)\s*(?:premieres?|premiers?)?$/);
  if(m){ var k = parseInt(m[1], 10); if(k > n) return { ok:false, msg:'Il n’y en a que **' + n + '** de prévus.' }; return { ok:true, val: groups.slice(0, k).map(function(g){ return g.key; }) }; }
  var out = [], ok = true;
  t.split(/[,;\s]+et\s+|[,;]+|\s+/).forEach(function(p){
    if(!p) return;
    var r = p.match(/^(\d+)\s*(?:-|a)\s*(\d+)$/);
    if(r){ for(var i = parseInt(r[1], 10); i <= parseInt(r[2], 10); i++){ if(i < 1 || i > n){ ok = false; } else if(out.indexOf(groups[i - 1].key) < 0) out.push(groups[i - 1].key); } }
    else if(/^\d+$/.test(p)){ var i2 = parseInt(p, 10); if(i2 < 1 || i2 > n) ok = false; else if(out.indexOf(groups[i2 - 1].key) < 0) out.push(groups[i2 - 1].key); }
    else ok = false;
  });
  if(!ok || !out.length) return { ok:false, msg:'Je n’ai pas compris. Écris un nombre (les premiers), une liste comme « 1, 2, 5 », « tout » ou « rien ».' };
  return { ok:true, val: out };
}
FLOWS.pointExecution = {
  feat:'pointExecution', kind:'execution', consume:true, label:'Point d’exécution du programme',
  intro:'Je te demande ton identité, ta classe, puis où tu en es dans chaque matière.',
  init: function(d){ EXEC._load(); d.id = { nom: EXEC._state.id.nom || sessionName(), ecole: EXEC._state.id.ecole || '', circ: EXEC._state.id.circ || '' }; d.sel = {}; },
  steps: function(){ return [
    textStep('nom', 'Quel est ton **nom et prénom(s)** ? (ils s’écrivent en bas du tableau, avec une place pour signer)', { sug:function(d){ return d.id.nom; }, set:function(d, v){ d.id.nom = clean(v); } }),
    textStep('ecole', 'Quel est le nom de ton **école** ?', { sug:function(d){ return d.id.ecole; }, set:function(d, v){ d.id.ecole = clean(v); } }),
    textStep('circ', 'Quelle est ta **circonscription scolaire** ?', { sug:function(d){ return d.id.circ; }, set:function(d, v){ d.id.circ = clean(v); } }),
    { k:'classe', q:'Quelle est ta **classe** ?', choices: CLASSES, after: async function(d){
        var ok = await EXEC._ready(d.classe);
        if(!ok) return { error:'Le projet de planification de la classe ' + d.classe + ' n’est pas disponible pour le moment (réseau ?).' };
        var steps = [];
        EXEC._mats.forEach(function(m){
          var gs = EXEC._groups(d.classe, m);
          if(!gs.length) return;
          var first = gs[0].label, last = gs[gs.length - 1].label;
          steps.push({ k:'m_' + m.k, q:'**' + m.nom + '** : le projet prévoit **' + gs.length + ' ' + (gs.length > 1 ? m.units : m.unit) + '** (' + (gs.length > 1 ? first + ' → ' + last : first) + '). Combien en as-tu **déjà faits** ? Écris un nombre (les premiers), une liste (1, 2, 5), « tout » ou « rien ».',
            quick:[ { l:'Rien', val:'rien' }, { l:'Tout (' + gs.length + ')', val:'tout' } ],
            parse: function(t){ return parseGroups(t, gs); },
            set: function(dd, v){ dd.sel[m.k] = v; }, groups: gs, mat: m });
        });
        return steps;
    } }
  ]; },
  validate: function(d){ var m = []; if(!d.id.nom) m.push('ton nom'); if(!d.id.ecole) m.push('ton école'); if(!d.id.circ) m.push('ta circonscription'); if(!d.classe) m.push('ta classe'); return m.length ? 'Il manque : ' + m.join(', ') + '.' : ''; },
  recap: function(d){
    var lines = EXEC._mats.map(function(m){ var gs = EXEC._groups(d.classe, m); if(!gs.length) return ''; var n = (d.sel[m.k] || []).length; return '• ' + m.nom + ' : **' + n + ' / ' + gs.length + '**'; }).filter(Boolean);
    return 'Voici ce que j’ai reçu :\n• Enseignant : **' + d.id.nom + '**\n• École : **' + d.id.ecole + '**\n• Circonscription : **' + d.id.circ + '**\n• Classe : **' + d.classe + '**\n' + lines.join('\n') + '\n\nSi tout est bon, je prépare le PDF : **1 accès sera décompté**.';
  },
  run: async function(d){
    EXEC._load();
    var S = EXEC._state;
    S.id = { nom:d.id.nom, ecole:d.id.ecole, circ:d.id.circ }; S.classe = d.classe;
    S.sel[d.classe] = {};
    EXEC._mats.forEach(function(m){ var o = S.sel[d.classe][m.k] = {}; (d.sel[m.k] || []).forEach(function(key){ o[key] = true; }); });
    EXEC._save();
    var r = await capture(function(){ return EXEC.pdf(); });
    if(!r.got) return { error: r.msg || 'Le PDF n’a pas pu être créé.' };
    return { blob:r.got.blob, filename:r.got.filename, label:'Point d’exécution du programme — ' + d.classe, ref:'execution', classe:d.classe };
  }
};

/* ============================ STATISTIQUES DE CLASSE ============================ */
FLOWS.statistiques = {
  feat:'statistiques', kind:'stats', consume:true, label:'Statistiques de classe',
  init: function(d){ SC._load(); var i = SC._state.info; d.info = { ecole:i.ecole || '', circ:i.circ || '', classe:i.classe || '', directeur:i.directeur || '', enseignant:i.enseignant || sessionName() }; d.ev = { type:'', seuil:'', sur:'', ins:['',''], comp:['',''], att:['',''] }; d.mo = { mois:'', dj:'', ins:['',''], abs:['',''] }; },
  steps: function(){ return [
    { k:'kind', q:'Quelle fiche veux-tu ?', choices:[ { l:'Statistiques d’évaluation', val:'ev' }, { l:'Statistiques de fin du mois', val:'mo' } ] },
    textStep('ecole', 'Quel est le nom de ton **école** ?', { sug:function(d){ return d.info.ecole; }, set:function(d, v){ d.info.ecole = clean(v); } }),
    textStep('circ', 'Quelle est ta **circonscription scolaire** ?', { sug:function(d){ return d.info.circ; }, set:function(d, v){ d.info.circ = clean(v); } }),
    { k:'classe', q:'Quelle est ta **classe** ?', choices: CLASSES, set:function(d, v){ d.info.classe = v; } },
    textStep('directeur', 'Quel est le nom du **directeur** (ou de la directrice) ? Il s’écrit en bas à gauche.', { optional:true, sug:function(d){ return d.info.directeur; }, set:function(d, v){ d.info.directeur = clean(v); } }),
    textStep('enseignant', 'Et ton **nom**, pour la signature en bas à droite ?', { optional:true, sug:function(d){ return d.info.enseignant; }, set:function(d, v){ d.info.enseignant = clean(v); } }),
    /* évaluation */
    { k:'evtype', q:'Quel **type d’évaluation** ?', choices:function(){ return SC._types; }, skip:function(d){ return d.kind !== 'ev'; }, set:function(d, v){ d.ev.type = v; } },
    { k:'evseuil', q:'Quel est le **seuil** ? Écris-le sous la forme « 10 sur 20 ».', skip:function(d){ return d.kind !== 'ev'; },
      parse:function(t){ var n = ints(t); if(n.length !== 2 || n[1] === 0) return { ok:false, msg:'Écris le seuil sous la forme « 10 sur 20 ».' }; return { ok:true, val:[String(n[0]), String(n[1])] }; }, set:function(d, v){ d.ev.seuil = v[0]; d.ev.sur = v[1]; } },
    { k:'evins', q:'Combien d’**inscrits** ? Écris d’abord les garçons puis les filles (exemple : 18 22).', skip:function(d){ return d.kind !== 'ev'; }, parse:pairParser('inscrits garçons, inscrits filles'), set:function(d, v){ d.ev.ins = v; } },
    { k:'evcomp', q:'Combien ont **composé** ? Garçons puis filles.', skip:function(d){ return d.kind !== 'ev'; }, parse:pairParser('garçons, filles qui ont composé'), set:function(d, v){ d.ev.comp = v; } },
    { k:'evatt', q:'Combien ont **atteint le seuil** ? Garçons puis filles.', skip:function(d){ return d.kind !== 'ev'; }, parse:pairParser('garçons, filles qui ont atteint le seuil'), set:function(d, v){ d.ev.att = v; } },
    /* fin du mois */
    { k:'momois', q:'Quel **mois** ?', choices:function(){ return SC._mois; }, skip:function(d){ return d.kind !== 'mo'; }, set:function(d, v){ d.mo.mois = v; } },
    { k:'modj', q:'Combien de **demi-journées** de classe dans le mois ?', skip:function(d){ return d.kind !== 'mo'; }, parse:function(t){ var n = ints(t); if(n.length !== 1 || n[0] < 1) return { ok:false, msg:'Écris un seul nombre (exemple : 38).' }; return { ok:true, val:String(n[0]) }; }, set:function(d, v){ d.mo.dj = v; } },
    { k:'moins', q:'Combien d’**inscrits** ? Garçons puis filles (exemple : 18 22).', skip:function(d){ return d.kind !== 'mo'; }, parse:pairParser('inscrits garçons, inscrits filles'), set:function(d, v){ d.mo.ins = v; } },
    { k:'moabs', q:'Combien d’**absences** dans le mois ? Garçons puis filles (écris 0 s’il n’y en a pas).', skip:function(d){ return d.kind !== 'mo'; }, parse:pairParser('absences garçons, absences filles'), set:function(d, v){ d.mo.abs = v; } }
  ]; },
  apply: function(d){
    SC._load();
    var S = SC._state;
    S.info = { ecole:d.info.ecole, circ:d.info.circ, classe:d.info.classe, directeur:d.info.directeur, enseignant:d.info.enseignant };
    S.ev = JSON.parse(JSON.stringify(d.ev)); S.mo = JSON.parse(JSON.stringify(d.mo));
  },
  validate: function(d){ FLOWS.statistiques.apply(d); var m = SC._validate(d.kind); return m ? m + '\nOn recommence pour corriger ?' : ''; },
  recap: function(d){
    var i = d.info, c = '';
    if(d.kind === 'ev') c = '• Type : **' + d.ev.type + '**\n• Seuil : **' + d.ev.seuil + ' sur ' + d.ev.sur + '**\n• Inscrits : **' + d.ev.ins[0] + ' G / ' + d.ev.ins[1] + ' F**\n• Ont composé : **' + d.ev.comp[0] + ' G / ' + d.ev.comp[1] + ' F**\n• Ont atteint le seuil : **' + d.ev.att[0] + ' G / ' + d.ev.att[1] + ' F**';
    else c = '• Mois : **' + d.mo.mois + '**\n• Demi-journées : **' + d.mo.dj + '**\n• Inscrits : **' + d.mo.ins[0] + ' G / ' + d.mo.ins[1] + ' F**\n• Absences : **' + d.mo.abs[0] + ' G / ' + d.mo.abs[1] + ' F**';
    return 'Voici ce que j’ai reçu (' + (d.kind === 'ev' ? 'statistiques d’évaluation' : 'statistiques de fin du mois') + ') :\n• École : **' + i.ecole + '**\n• Circonscription : **' + i.circ + '**\n• Classe : **' + i.classe + '**\n• Directeur : **' + (i.directeur || '—') + '**\n• Enseignant : **' + (i.enseignant || '—') + '**\n' + c + '\n\nLes pourcentages sont calculés par l’application. Si tout est bon, je prépare le PDF : **1 accès sera décompté**.';
  },
  run: async function(d){
    FLOWS.statistiques.apply(d);
    var r = await capture(function(){ return SC.pdf(d.kind); });
    if(!r.got) return { error: r.msg || 'Le PDF n’a pas pu être créé.' };
    return { blob:r.got.blob, filename:r.got.filename, label:(d.kind === 'ev' ? 'Statistiques d’évaluation' : 'Statistiques mensuelles') + ' — ' + d.info.classe, ref:'stats-' + d.kind, classe:d.info.classe };
  }
};

/* ============================ DÉMARCHES PÉDAGOGIQUES ============================ */
FLOWS.demarchesDl = {
  feat:'demarchesDl', kind:'demarche', consume:false, label:'Démarches pédagogiques',
  init: function(d){ d.nom = sessionName(); },
  steps: function(){ return [
    { k:'groupe', q:'Quelle démarche veux-tu ? Choisis d’abord le domaine, ou **toutes les démarches** dans un seul PDF.', choices:function(){ return demAvailableGroups().map(function(g){ return { l:g.label, val:g.label }; }).concat([ { l:'Toutes les démarches', val:'__all' } ]); } },
    { k:'which', q:'Quelle **matière** ?', skip:function(d){ return d.groupe === '__all'; },
      choices:function(d){ var g = demAvailableGroups().filter(function(x){ return x.label === d.groupe; })[0]; return g ? g.keys.map(function(k){ return { l:demLabel(k), val:k }; }) : []; } },
    { k:'nom', q:'Quel **nom** veux-tu voir sur les démarches ? Il s’écrit à côté de « Par : » et en filigrane sur chaque page.', sug:function(d){ return d.nom; }, set:function(d, v){ d.nom = clean(v); } }
  ]; },
  validate: function(d){ return d.nom ? '' : 'Le nom de l’enseignant est obligatoire pour télécharger les démarches.'; },
  recap: function(d){ return 'Voici ce que j’ai reçu :\n• Démarche : **' + (d.groupe === '__all' ? 'toutes les démarches' : demLabel(d.which)) + '**\n• Nom : **' + d.nom + '**\n\nJe lance le même téléchargement que dans l’outil : ses règles d’accès s’appliquent (démarches gratuites, forfait « toutes les démarches »…). Si un paiement est nécessaire, l’application te le proposera.'; },
  run: async function(d){
    var which = d.groupe === '__all' ? 'all' : d.which;
    var r = await withName(d.nom, function(){ return capture(function(){ return downloadDemarches(which); }, true); });
    if(!r.got) return { error: r.msg ? r.msg : 'L’application n’a pas lancé le téléchargement (accès, paiement ou connexion à vérifier). Fais ce qu’elle te demande à l’écran, puis redemande-moi.' };
    return { blob:r.got.blob, filename:r.got.filename, label: which === 'all' ? 'Toutes les démarches pédagogiques' : 'Démarche — ' + demLabel(which), ref:which };
  }
};

/* ============================ RÉSUMÉS DE COURS ============================ */
function resumeMatieres(classe){
  var seen = {}, out = [];
  (resumesCache || []).forEach(function(r){
    if(r.classe !== classe || seen[r.matiere]) return;
    if((resumesHiddenMatieres || []).indexOf(classe + '::' + r.matiere) >= 0) return;
    seen[r.matiere] = 1; out.push(r.matiere);
  });
  return out;
}
FLOWS.resumesDl = {
  feat:'resumesDl', kind:'resume', consume:false, label:'Résumés de cours',
  init: function(d){ d.nom = sessionName(); },
  steps: function(){ return [
    { k:'portee', q:'Que veux-tu télécharger ?', choices:[ { l:'Une matière', val:'matiere' }, { l:'Toute une classe', val:'classe' }, { l:'Toutes les classes', val:'all' } ],
      after: async function(){ try{ await ensureResumesLoaded(); }catch(e){} if(!resumesCache || !resumesCache.length) return { error:'Je n’arrive pas à charger les résumés pour le moment (réseau ?).' }; return []; } },
    { k:'classe', q:'Quelle **classe** ?', skip:function(d){ return d.portee === 'all'; }, choices:function(){ return RESUME_CLASSES.filter(function(c){ return resumeMatieres(c).length; }); } },
    { k:'matiere', q:'Quelle **matière** ?', skip:function(d){ return d.portee !== 'matiere'; }, choices:function(d){ return resumeMatieres(d.classe); } },
    { k:'nom', q:'Quel **nom** veux-tu voir sur les résumés ? Il s’écrit sur le document et en filigrane sur chaque page.', sug:function(d){ return d.nom; }, set:function(d, v){ d.nom = clean(v); } }
  ]; },
  validate: function(d){ return d.nom ? '' : 'Le nom de l’enseignant est obligatoire pour télécharger les résumés.'; },
  recap: function(d){ return 'Voici ce que j’ai reçu :\n• Résumés : **' + (d.portee === 'all' ? 'toutes les classes' : d.portee === 'classe' ? 'toute la classe ' + d.classe : d.matiere + ' — ' + d.classe) + '**\n• Nom : **' + d.nom + '**\n\nJe lance le même téléchargement que dans l’outil : ses règles s’appliquent (achat de la matière, de la classe…). Si un paiement est nécessaire, l’application te le proposera. La création peut prendre une à deux minutes.'; },
  run: async function(d){
    var r = await withName(d.nom, function(){ return capture(function(){ return d.portee === 'matiere' ? exportMatierePdf(d.classe, d.matiere) : d.portee === 'classe' ? exportClassePdf(d.classe) : exportAllPdf(); }, true); });
    if(!r.got) return { error: r.msg ? r.msg : 'L’application n’a pas lancé le téléchargement (achat, connexion ou accès à vérifier). Fais ce qu’elle te demande à l’écran, puis redemande-moi.' };
    var label = d.portee === 'matiere' ? 'Résumés — ' + d.classe + ' · ' + d.matiere : d.portee === 'classe' ? 'Résumés — ' + d.classe : 'Résumés — toutes les classes';
    return { blob:r.got.blob, filename:r.got.filename, label:label, ref: d.portee === 'matiere' ? 'resume-mat:' + d.classe + '|' + d.matiere : 'resume-multi:' + r.got.filename, classe: d.classe || '' };
  }
};

/* ============================ RESSOURCES DIDACTIQUES ============================ */
FLOWS.ressourcesDl = {
  feat:'ressourcesDl', kind:'ressource', consume:false, label:'Ressources didactiques',
  init: function(d){ d.nom = sessionName(); },
  steps: function(){ return [
    { k:'groupe', q:'Quel **type de ressource** ?', choices:function(){ var g = window.RESOURCE_GROUPS || {}, out = Object.keys(g).map(function(k){ return { l:g[k].label, val:k }; }); if(getResourcesCatalog().some(function(r){ return r.custom; })) out.push({ l:'Autres', val:'__custom' }); return out; } },
    { k:'id', q:'Quel **niveau** ?', choices:function(d){ return getResourcesCatalog().filter(function(r){ return d.groupe === '__custom' ? r.custom : (r.group === d.groupe && !r.custom); }).map(function(r){ return { l: d.groupe === '__custom' ? r.title : (r.niveau || r.title), val:r.id }; }); } },
    { k:'nom', q:'Quel **nom** veux-tu voir sur la ressource ?', sug:function(d){ return d.nom; }, set:function(d, v){ d.nom = clean(v); } }
  ]; },
  validate: function(d){ return d.nom ? '' : 'Le nom de l’enseignant est obligatoire pour télécharger une ressource.'; },
  recap: function(d){ var r = getResourcesCatalog().filter(function(x){ return x.id === d.id; })[0]; return 'Voici ce que j’ai reçu :\n• Ressource : **' + (r ? r.title : d.id) + '**\n• Nom : **' + d.nom + '**\n\nJe lance le même téléchargement que dans l’outil : le nom est inscrit aux mêmes endroits, et les règles de l’application s’appliquent (1er téléchargement offert, puis paiement). Si un paiement est nécessaire, l’application te le proposera.'; },
  run: async function(d){
    var r = await withName(d.nom, function(){ return capture(function(){ return downloadResource(d.id); }, true); });
    if(!r.got) return { error: r.msg ? r.msg : 'L’application n’a pas lancé le téléchargement (paiement, connexion ou document indisponible). Fais ce qu’elle te demande à l’écran, puis redemande-moi.' };
    var cr = getResourcesCatalog().filter(function(x){ return x.id === d.id; })[0];
    return { blob:r.got.blob, filename:r.got.filename, label:(cr && cr.title) || d.id, ref:d.id, logged:false };
  }
};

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
  /* Mr KINVOS ne fait PAS la planification mensuelle : il le dit, sans vérifier ni décompter aucun accès. */
  if(f.key === 'planification'){ T = null; F = null; syncInput(); say('Je ne fais pas la **planification mensuelle** à ta place : c’est toi qui la prépares avec l’outil. Touche le bouton pour l’ouvrir. Pour tout le reste (point d’exécution, statistiques, démarches, résumés, ressources, liste de classe, cahier d’expression écrite), je prépare le PDF pour toi.\n[[go:planif]]'); return; }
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
  if(FLOWS[f.key]){ T = null; F = null; startFlow(f, a); return; }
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
  if(a.indexOf('f-') === 0){ flowAction(a); return; }
  if(a === 'cancel'){ T = null; F = null; syncInput(); say('D’accord, j’arrête là. Dis-moi si tu as besoin d’autre chose.'); return; }
  if(a === 'pl-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'pl-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-ee'){ runFeature(featByKey('expression'), PL); return; }
  if(a === 'other-liste'){ runFeature(featByKey('listeAlpha'), PL); return; }
  if(a === 'again'){ runFeature(featByKey('listeAlpha')); return; }
  if(a === 'again-fiche'){ runFeature(featByKey('fiches')); return; }
  if(!T) return;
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
function pickFile(){
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.csv,.xlsx,.xls,text/plain,text/csv'; inp.style.display = 'none';
  inp.onchange = async function(){
    var f = inp.files && inp.files[0]; inp.remove(); if(!f || !isListStep()) return;
    try{
      var buf = await f.arrayBuffer(), txt;
      if(/\.xlsx?$/i.test(f.name)){ await loadSheetJS(); var wb = XLSX.read(buf, { type:'array' }); txt = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]], { FS:'\t', blankrows:false }); }
      else txt = decodeBuf(buf);
      user('📎 ' + f.name);
      submitList(txt);
    }catch(e){ console.error(e); say('Je n’ai pas pu lire ce fichier. Colle plutôt la liste ici, un élève par ligne.', { chips:[{ l:'Annuler', a:'cancel' }], fileBtn:true }); }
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
    if(F){
      if(F.phase === 'work'){ user(q); say('Un instant, je termine ton PDF…'); return true; }
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); flowAction('f-cancel'); return true; }
      if(F.phase === 'recap'){
        if(detectFeature(q) || ACCESS_RE.test(q)) F = null;
        else if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
        else { user(q); say('Touche une des options ci-dessous, ou écris « annuler ».', { chips:[ { l:'Créer mon PDF', a:'f-go' }, { l:'Recommencer', a:'f-restart' }, { l:'Annuler', a:'f-cancel' } ] }); return true; }
      } else {
        if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
        user(q);
        if(F.retry){ say('Touche « Réessayer » ou « Annuler ».', { chips:[ { l:'Réessayer', a:'f-retry' }, { l:'Annuler', a:'f-cancel' } ] }); return true; }
        await fText(q); return true;
      }
    }
    if(T && T.phase !== 'ask' && T.phase !== 'work'){
      /* Récapitulatif ou paiement en attente : une nouvelle demande remplace la tâche ; une question va au serveur ; sinon on rappelle les boutons. */
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      if(detectFeature(q) || ACCESS_RE.test(q)) T = null;
      else if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
      else { user(q); say('Touche une des options ci-dessous, ou écris « annuler ».', { chips: T.feat === 'fiches' ? [ { l:'Rédiger ma fiche', a:'go' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] : T.phase === 'pay' ? [ { l:'Payer 500 FCFA', a:'pay' }, { l:'Page vierge (gratuit)', a:'blank' }, { l:'Annuler', a:'cancel' } ] : [ { l:T.feat === 'expression' ? 'Créer mon cahier' : 'Créer mon PDF', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    }
    if(T){
      var isList = isListStep(), isTitle = !!(T.phase === 'ask' && T.feat === 'fiches' && curStep().k === 'titre');
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      /* Question libre pendant une tâche : réponse du serveur d'aide, puis Mr KINVOS reprend la tâche (resume). */
      if(!isList && !isTitle && (QUESTION_RE.test(q) || /\?\s*$/.test(q))) return false;
      /* La liste des élèves n'est jamais recopiée dans la conversation (elle partirait au serveur d'aide avec l'historique). */
      user(isList ? '📋 Liste de classe envoyée' : q);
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
    if(F){ if(F.phase === 'ask' && !F.retry){ say('On reprend ta tâche là où on s’était arrêtés :'); fAskStep(); } else if(F.phase === 'recap') fRecap(); return; }
    if(!T) return;
    if(T.phase === 'ask'){ say('On reprend ta tâche (**' + AUTO[T.feat].label + '**) là où on s’était arrêtés :'); askStep(); }
    else if(T.phase === 'recap'){ recap(); }
  },
  chip: function(c){
    user(c.l);
    if(c.a) runAction(c.a);
    else if(F) fText(clean(c.v));
    else if(T) handleStepText(clean(c.v));
  },
  pickFile: pickFile,
  hasPdf: function(id){ return !!PDFS[id]; },
  download: function(id){ var p = PDFS[id]; if(p) downloadPdfBlob(p.blob, p.filename); }   // sans journal : l'historique a déjà été mis à jour à l'envoi
};
})();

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

  Pour ajouter une tâche automatisée : une entrée dans AUTO (étapes + génération) et auto:true dans FEATS.

  Dépend de index.html : getSession, tierCall, tierLimitOf, tierStatus, tierRefreshStatus, tierWindowOpen, tierWindowSet,
  TIER_FEATURES_META, tiersEnabled, remainingQuota, sessionTierName, downloadPdfBlob, fpbLogDownload, fpbHelpPush, fpbHelpBusy,
  fpbHelpRender ;  et de liste-classe.js (window.LC).
*/
(function(){
'use strict';

function clean(x){ return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }

/* ------------------------------------------------------------------ */
/* Fonctionnalités reconnues                                            */
/* ------------------------------------------------------------------ */
var FEATS = [
  { key:'listeAlpha',     label:'Liste de la classe',            go:'liste',      auto:true, re:/liste\s+(alphab[ée]tique|de\s+(la\s+)?classe|des\s+[ée]l[èe]ves)|liste\s+de\s+classe/i },
  { key:'planification',  label:'Planification mensuelle',       go:'planif',     re:/planification/i },
  { key:'pointExecution', label:'Point d’exécution du programme', go:'execution',  re:/point\s+d.?ex[ée]cution|ex[ée]cution\s+du\s+programme/i },
  { key:'statistiques',   label:'Statistiques de classe',        go:'stats',      re:/statistiques?/i },
  { key:'expression',     label:'Cahier d’expression écrite',    go:'expression', auto:true, re:/expression\s+[ée]crite|cahier\s+d.?expression/i },
  { key:'demarchesDl',    label:'Téléchargement des démarches',  go:'demarches',  re:/d[ée]marches?/i },
  { key:'resumesDl',      label:'Téléchargement des résumés',    go:'resumes',    re:/r[ée]sum[ée]s?/i },
  { key:'ressourcesDl',   label:'Téléchargement des ressources', go:'resources',  re:/ressources?/i },
  { key:'epreuve',        label:'Épreuves',                      go:'epreuves',   re:/[ée]preuves?/i },
  { key:'integration',    label:'Fiche d’intégration',           go:'integration',re:/int[ée]gration/i },
  { key:'assiste',        label:'Mode Assisté',                  go:'new',        re:/mode\s+assist[ée]/i },
  { key:'fiches',         label:'Création de fiches',            go:'new',        re:/(nouvelle\s+fiche|cr[ée]er\s+(une\s+)?fiche|fiche\s+p[ée]dagogique|fiche\s+de\s+pr[ée]paration)/i }
];
var LABELS = {}; FEATS.forEach(function(f){ LABELS[f.key] = f.label; });

var ACTION_RE = /(fais|fait|faire|pr[ée]par|g[ée]n[èe]r|cr[ée]e|cr[ée]er|donne|envoie|t[ée]l[ée]charg|je\s+veux|je\s+voudrais|j.aimerais|aide[- ]moi|besoin|il\s+me\s+faut|peux[- ]tu|pouvez|ouvre|imprim|monte|r[ée]dige)/i;
var QUESTION_RE = /^(comment|o[uù]\s|pourquoi|quand|qu.est|c.est\s+quoi|combien\s+(co[ûu]te|de\s+prix)|quel|quelle|est-ce)/i;
var ACCESS_RE = /(mes\s+acc[èe]s|acc[èe]s\s+(restants?|[ée]puis[ée]s?|disponibles?)|combien.*(reste|restant)|ce\s+qu.il\s+me\s+reste)/i;
var CANCEL_RE = /^(annule|annuler|stop|laisse\s+tomber|quitter|arr[êe]te)/i;

function detectFeature(q){
  if(q.length > 220 || QUESTION_RE.test(q) || !ACTION_RE.test(q)) return null;
  for(var i = 0; i < FEATS.length; i++) if(FEATS[i].re.test(q)) return FEATS[i];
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
  if(st.choices) st.choices.forEach(function(c){ chips.push({ l:c, v:c }); });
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
  if(st.choices && st.choices.indexOf(q.toUpperCase().replace(/\s+/g, '')) < 0 && st.choices.indexOf(q) < 0){
    var m = st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0];
    if(!m){ say('Choisis une classe parmi : ' + st.choices.join(', ') + '.', { chips: st.choices.map(function(c){ return { l:c, v:c }; }).concat([{ l:'Annuler', a:'cancel' }]) }); return true; }
    q = m;
  }
  if(!q && !st.optional){ say('Cette information est nécessaire pour préparer le PDF. ' + st.q); return true; }
  storeVal(st.k, st.choices ? (st.choices.filter(function(c){ return c.toLowerCase() === q.toLowerCase().replace(/\s+/g, ''); })[0] || q) : q);
  advance(); return true;
}

/* Génération : accès (et paiement éventuel du cahier) vérifiés AVANT de décompter. */
async function generate(){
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
async function runFeature(f, preList){
  busy(true);
  var a;
  try{ a = await accessOf(f.key); }catch(e){ a = { state:'ok', left:Infinity }; }
  busy(false);
  if(a.state === 'nologin'){ say('Pour que je t’aide, il faut un compte : mes tâches utilisent les accès de ton compte.\n[[go:login]]\n[[go:subscribe]]'); return; }
  if(a.state === 'none' || a.state === 'out'){ say(notifyText(f, a)); return; }
  if(f.auto && AUTO[f.key]){
    if(!window.LC || (f.key === 'expression' && !window.EE)){ say('Cette tâche n’est pas encore chargée. Réessaie dans un instant.'); return; }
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
    if(T && T.phase !== 'ask' && T.phase !== 'work'){
      /* Récapitulatif ou paiement en attente : une nouvelle demande remplace la tâche ; une question va au serveur ; sinon on rappelle les boutons. */
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      if(detectFeature(q) || ACCESS_RE.test(q)) T = null;
      else if(QUESTION_RE.test(q) || /\?\s*$/.test(q)) return false;
      else { user(q); say('Touche une des options ci-dessous, ou écris « annuler ».', { chips: T.phase === 'pay' ? [ { l:'Payer 500 FCFA', a:'pay' }, { l:'Page vierge (gratuit)', a:'blank' }, { l:'Annuler', a:'cancel' } ] : [ { l:T.feat === 'expression' ? 'Créer mon cahier' : 'Créer mon PDF', a:'go' }, { l:'Corriger la liste', a:'edit' }, { l:'Recommencer', a:'restart' }, { l:'Annuler', a:'cancel' } ] }); return true; }
    }
    if(T){
      var isList = isListStep();
      if(CANCEL_RE.test(q) && q.length < 30){ user(q); runAction('cancel'); return true; }
      /* Question libre pendant une tâche : réponse du serveur d'aide, puis Mr KINVOS reprend la tâche (resume). */
      if(!isList && (QUESTION_RE.test(q) || /\?\s*$/.test(q))) return false;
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
    user(q); await runFeature(f); return true;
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

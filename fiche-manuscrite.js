/* Format de sortie « MANUSCRITE » (mode assisté) — décembre 2026
   Fiche sur papier de cahier à CARREAUX (grille de 4,6 mm), écrite avec la police Playwrite FR Moderne : libellés en rouge, contenu en
   bleu, cadres noirs, bandeaux colorés (titre bleu clair, « Titre » orange, entête jaune, phases vertes). Tout est calé sur le carreau :
   chaque ligne de texte est posée sur une ligne de la grille et chaque hauteur est un multiple de 4,6 mm.
   Mesures relevées sur le modèle fourni (EST_CE2_origines_aliments_manuscrit.pdf).

   Dessin dans jsPDF (texte vectoriel). Ordre par page : aplats colorés → grille (par-dessus les aplats, comme sur le modèle) →
   cadres et textes.   API : FPBManuscrit.build(doc, f, opts)   opts : { hideDossier, hideUnite, dateText, images }   */
(function(global){
  'use strict';

  var PT = 0.352778, U = 4.6;                      // 1 pt en mm ; 1 carreau en mm
  var PAGE_W = 210, PAGE_H = 297;
  var X0 = 13, TW = 184;                           // tableau : de 13 à 197 mm
  var COL = [ { x: 13, w: 36.8 }, { x: 49.8, w: 107.2 }, { x: 157, w: 40 } ];
  var LIMIT = 276;                                 // bas de contenu (le numéro de page est à 280,6 mm)
  var PAD = 1.1;                                   // marge intérieure des cases
  var BUL = 3.2;                                   // retrait après la puce
  var FONT = 'Playwrite';
  var SZ = 9.4;
  var LW = 1.3 * PT, LW_FRAME = 1.5 * PT, LW_GRID = 0.4 * PT;
  var C = { red: [208, 18, 27], blue: [0, 0, 255], black: [0, 0, 0], title: [207, 227, 255], titre: [255, 217, 168],
            grey: [238, 238, 238], head: [255, 240, 166], phase: [205, 234, 192], grid: [156, 195, 211] };
  var OK = [[32,126],[160,163],[165,165],[167,172],[174,177],[180,180],[182,184],[186,187],[191,311],[313,328],[330,382],[710,710],[732,732],[8211,8212],[8216,8218],[8220,8222],[8226,8226],[8230,8230],[8249,8250],[8364,8364],[8482,8482],[8722,8722],[8776,8776],[8800,8800],[8804,8805]];
  function okChar(c){ for(var i = 0; i < OK.length; i++){ if(c >= OK[i][0] && c <= OK[i][1]) return true; } return false; }
  function clean(s){
    s = String(s == null ? '' : s).replace(/\r/g, '').replace(/\t/g, ' ').replace(/\u00A0/g, ' ').replace(/[\u2010\u2011\u2012]/g, '-').replace(/\u2713|\u2714|\u2705/g, '•');
    var out = '';
    for(var i = 0; i < s.length; i++){
      var cp = s.codePointAt(i); if(cp > 0xFFFF) i++;
      if(cp === 10 || okChar(cp)) out += String.fromCodePoint(cp);
    }
    return out;
  }

  /* ---------- police ---------- */
  var fontData = null;
  function toB64(buf){ var b = new Uint8Array(buf), s = '', n = 0x8000; for(var i = 0; i < b.length; i += n) s += String.fromCharCode.apply(null, b.subarray(i, i + n)); return btoa(s); }
  function loadFont(base){
    if(fontData) return Promise.resolve(fontData);
    return fetch((base || '') + 'fonts/PlaywriteFRModerne-Regular.ttf').then(function(r){ if(!r.ok) throw new Error('police Playwrite introuvable'); return r.arrayBuffer(); })
      .then(function(buf){ fontData = toB64(buf); return fontData; });
  }
  function registerFont(doc, data){ doc.addFileToVFS('PlaywriteFR.ttf', data); doc.addFont('PlaywriteFR.ttf', FONT, 'normal'); }

  /* ---------- fabrication ---------- */
  function build(doc, f, o){
    o = o || {};
    var h = f.header || {};
    var pages = [];
    var page, y;
    function newPage(){ page = { fills: [], top: [] }; pages.push(page); y = 0; }
    newPage();

    function setT(size, col){ doc.setFont(FONT, 'normal'); doc.setFontSize(size); doc.setTextColor(col[0], col[1], col[2]); }
    function width(str, size){ setT(size, C.red); return doc.getTextWidth(str); }
    /* découpe en lignes (retour à la ligne automatique) */
    function wrap(str, size, w){
      setT(size, C.red);
      var out = [];
      String(str).split('\n').forEach(function(p){ p = p.trim(); if(!p) return; doc.splitTextToSize(p, w).forEach(function(l){ out.push(l); }); });
      return out;
    }
    /* paragraphes à puces : lignes { t, bullet, first } ; avec allowTbl, les lignes « colonne | colonne » consécutives forment un tableau
       (1re ligne = en-têtes), comme dans la fiche dactylographiée : chaque rangée occupe (lignes + 1) carreaux, une entrée par carreau. */
    function paraLines(text, w, allowTbl){
      var out = [], raws = clean(text).split('\n'), i = 0;
      while(i < raws.length){
        var p = raws[i].trim();
        if(!p){ i++; continue; }
        if(allowTbl && p.indexOf('|') >= 0){
          var rows = [];
          while(i < raws.length && (raws[i].trim() === '' || raws[i].indexOf('|') >= 0)){ if(raws[i].trim()) rows.push(raws[i].split('|').map(function(c){ return c.trim(); })); i++; }
          var nc = rows.reduce(function(m, r){ return Math.max(m, r.length); }, 1), cw = w / nc;
          if(out.length) out.push({ t: '', bullet: false, first: true });
          rows.forEach(function(r, ri){
            setT(SZ, C.blue);
            var cells = [], mx = 1;
            for(var c = 0; c < nc; c++){ var ls = doc.splitTextToSize(r[c] || '', cw - 2 * PAD); cells.push(ls); mx = Math.max(mx, ls.length); }
            for(var j = 0; j <= mx; j++) out.push({ tbl: true, j: j, u: mx + 1, header: ri === 0, cw: cw, nc: nc, w: w, cells: cells });
          });
          continue;
        }
        var bullet = /^•\s*/.test(p), body = bullet ? p.replace(/^•\s*/, '') : p, iw = bullet ? w - BUL : w;
        setT(SZ, C.blue);
        doc.splitTextToSize(body, iw).forEach(function(l, k){ out.push({ t: l, bullet: bullet, first: k === 0 }); });
        i++;
      }
      return out;
    }
    function fillR(x, yy, w, hh, col){ page.fills.push(function(){ doc.setFillColor(col[0], col[1], col[2]); doc.rect(x, yy, w, hh, 'F'); }); }
    function strokeR(x, yy, w, hh){ page.top.push(function(){ doc.setDrawColor(0, 0, 0); doc.setLineWidth(LW); doc.rect(x, yy, w, hh, 'S'); }); }
    /* Écriture « épaissie » comme sur le modèle : texte rempli ET contouré (0,45 pt) de la même couleur. */
    function ink(str, x, base, size, col, align){
      setT(size, col); doc.setDrawColor(col[0], col[1], col[2]); doc.setLineWidth(0.45 * PT);
      var opt = { renderingMode: 'fillThenStroke' }; if(align) opt.align = align;
      doc.text(str, x, base, opt);
    }
    function text(str, x, base, size, col, align){ page.top.push(function(){ ink(str, x, base, size, col, align); }); }
    function box(x, yy, w, hh, fillCol){ if(fillCol) fillR(x, yy, w, hh, fillCol); strokeR(x, yy, w, hh); }

    var G = U;                                      // abréviation
    // ---------- bandeau de titre ----------
    var matiere = clean(h.matiere || '');
    var MAT = o.maternelle || null;                  // Maternelle : « Domaine N : titre » + cartouche propre à la Maternelle
    y = 9.2;
    box(X0, y, TW, 13.8, C.title);
    {
      var btxt = MAT ? clean('Domaine ' + MAT.numero + ' : ' + MAT.titre) : 'Fiche de préparation de ' + matiere, bsz = 16;
      while(width(btxt, bsz) > TW - 4 && bsz > 8) bsz -= 0.5;
      text(btxt, PAGE_W / 2, y + 9.2, bsz, C.red, 'center');
    }

    // ---------- cartouche ----------
    y = 27.6;
    var third = !o.hideDossier ? ['Dossier : ', h.dossier] : (!o.hideUnite ? ['Unité : ', h.theme] : null);
    var cells = MAT ? [
      [['Activité N° : ', h.activiteNumero], null],
      [['Section : ', h.section], null],
      [['Durée : ', h.duree], null]
    ] : [
      [['Fiche N° : ', h.fn], ['SA N° : ', h.saNumero]],
      [['Cours : ', h.cours], ['Séance N° : ', h.seanceNumero]],
      [['Durée : ', h.duree], third]
    ];
    cells.forEach(function(col, ci){
      col.forEach(function(c, ri){
        var cx = X0 + ci * 46, cy = y + ri * 9.2;
        if(MAT && ri === 1) return;                   // Maternelle : 2e ligne = composante sur toute la largeur (dessinée plus bas)
        strokeR(cx, cy, 46, 9.2);
        if(c){
          var ctxt = clean(c[0] + (c[1] || '')), csz = SZ;
          while(width(ctxt, csz) > 46 - 2 * PAD && csz > 5.5) csz -= 0.3;
          text(ctxt, cx + PAD, cy + G, csz, C.red);
        }
      });
    });
    if(MAT){
      strokeR(X0, y + 9.2, 138, 9.2);
      var ktxt = clean('Composante : ' + (h.composante || '')), ksz = SZ;
      while(width(ktxt, ksz) > 138 - 2 * PAD && ksz > 5.5) ksz -= 0.3;
      text(ktxt, X0 + PAD, y + 9.2 + G, ksz, C.red);
    }
    strokeR(X0 + 138, y, 46, 18.4);
    {
      var nw = 46 - 2 * PAD, nsz = SZ, nl = wrap('Par : ' + clean(h.enseignant || ''), nsz, nw);
      var tooWide = function(ls, sz){ return ls.some(function(l){ return width(l, sz) > nw; }); };
      while((nl.length > 2 || tooWide(nl, nsz)) && nsz > 5.5){ nsz -= 0.3; nl = wrap('Par : ' + clean(h.enseignant || ''), nsz, nw); }
      nl.forEach(function(l, k){ text(l, X0 + 138 + PAD, y + G * (k + 1), nsz, C.red); });
      if(o.dateText){
        var dsz = 7, dl = wrap('Fiche élaborée le ' + clean(o.dateText), dsz, nw);
        while(dl.length > 1 && dsz > 5.5){ dsz -= 0.3; dl = wrap('Fiche élaborée le ' + clean(o.dateText), dsz, nw); }
        dl.forEach(function(l, k){ text(l, X0 + 138 + PAD, y + G * (Math.min(nl.length, 2) + 1 + k), dsz, C.red); });
      }
    }

    // ---------- titre ----------
    y = 50.6;
    box(X0, y, TW, 13.8, C.titre);
    var ttxt = 'Titre : ' + clean(h.titre || ''), tsz = 13;
    while(width(ttxt, tsz) > TW - 4 && tsz > 9.4) tsz -= 0.5;
    text(ttxt, PAGE_W / 2, y + 9.2, tsz, C.red, 'center');

    // ---------- informations pédagogiques ----------
    y = 64.4;
    var info = MAT ? [['Thème', h.theme], ['Matériel', h.materiel], ['Compétence(s)', h.competences], ['Capacité', h.capacite], ['Habiletés', h.habiletes],
      ["Stratégies d'enseignement / apprentissage / évaluation", h.strategies]] : [['Compétence disciplinaire', h.competenceDisciplinaire], ['Compétences TV-CTD', h.competencesTvCtd],
      ['Connaissances et techniques', h.connaissancesTechniques], ["Stratégies d'Ens/App/Eval", h.strategies], ['Matériel', h.materiel]];
    if(h.objectif) info.push(['Objectif(s) de la séquence', h.objectif]);
    if(h.resultatsAttendus) info.push(['Résultats attendus', h.resultatsAttendus]);
    info.forEach(function(r){
      var vl = paraLines(r[1], 127 - 2 * PAD), ll = wrap(clean(r[0]), SZ, 57 - 2 * PAD), n = Math.max(1, vl.length, ll.length), rh = (n + 1) * G;
      if(y + rh > LIMIT){ newPage(); y = 9.2; }
      fillR(X0, y, 57, rh, C.grey); strokeR(X0, y, 57, rh); strokeR(X0 + 57, y, 127, rh);
      ll.forEach(function(l, k){ text(l, X0 + PAD, y + G * (k + 1), SZ, C.red); });
      vl.forEach(function(l, k){
        var by = y + G * (k + 1);
        if(l.bullet && l.first) text('•', X0 + 57 + PAD, by, SZ, C.blue);
        text(l.t, X0 + 57 + PAD + (l.bullet ? BUL : 0), by, SZ, C.blue);
      });
      y += rh;
    });

    // ---------- DÉROULEMENT ----------
    if(y + 18.4 + 9.2 > LIMIT){ newPage(); y = 9.2 - 18.4; }
    text('Déroulement', PAGE_W / 2, y + 13.8, 24, C.red, 'center');
    y += 18.4;

    function tableHead(){
      var heads = ['Étapes', 'Consignes', 'Résultats attendus'];
      COL.forEach(function(c, i){ box(c.x, y, c.w, 9.2, C.head); text(heads[i], c.x + c.w / 2, y + G, SZ, C.red, 'center'); });
      y += 9.2;
    }
    function band(label){
      box(X0, y, TW, 9.2, C.phase);
      text(clean(label), PAGE_W / 2, y + G, SZ, C.red, 'center');
      y += 9.2;
    }

    /* Fiche d'intégration : l'épreuve (consignes) et son corrigé (résultats attendus) sont découpés en lignes — Support, Tâche, puis un Item par ligne
       avec son corrigé — comme dans le PDF dactylographié ; l'étiquette n'est écrite que sur la 1re ligne, les images sous la dernière. */
    function integSplit(it){
      var blocks = function(t){ return String(t || '').split(/\n\s*\n/).map(function(b){ return b.trim(); }).filter(Boolean); };
      var L = blocks(it.consignes), R = blocks(it.resultats);
      if(L.length < 2) return [it];
      var units = [], lastItem = null;
      L.forEach(function(b){
        if(/^Item\s*\d+/i.test(b)){ lastItem = { left: b, right: '', item: true }; units.push(lastItem); }
        else if(lastItem){ lastItem.left += '\n\n' + b; }
        else units.push({ left: b, right: '', item: false });
      });
      var its = units.filter(function(u){ return u.item; });
      if(its.length){
        its.forEach(function(u, i){ u.right = R[i] || ''; });
        if(R.length > its.length) its[its.length - 1].right += '\n\n' + R.slice(its.length).join('\n\n');
      } else units[units.length - 1].right = R.join('\n\n');
      return units.map(function(u, i){
        var last = (its.length ? u === its[its.length - 1] : i === units.length - 1);
        return { label: i === 0 ? it.label : '', consignes: u.left, resultats: u.right, images: last ? (it.images || []) : [] };
      });
    }

    // phases (les lignes « Résumé » sont regroupées à la fin)
    var phases = [], resumes = [];
    (f.phases || []).forEach(function(p){
      var items = [];
      (p.items || []).forEach(function(it){
        if(it.label === 'Résumé'){ resumes.push(it); return; }
        if(it._integ){ integSplit(it).forEach(function(x){ items.push(x); }); return; }   // fiche d'intégration : épreuve découpée (Support, Tâche, Item 1…)
        items.push(it);
      });
      if(items.length) phases.push({ phase: clean(p.phase || ''), titre: p.titre && String(p.titre).trim() ? clean(String(p.titre).trim()) : '', items: items });
    });

    function itemRow(it){
      var l1 = wrap(clean(it.label || ''), SZ, COL[0].w - 2 * PAD);
      var l2 = paraLines(it.consignes, COL[1].w - 2 * PAD, true);
      var res = clean((it.resultats || '') + (it.dosage ? '\nDosage : ' + it.dosage : '')).split('\n').map(function(s){ return s.replace(/^•\s*/, '').trim(); }).filter(Boolean).join('\n');
      var l3 = wrap(res, SZ, COL[2].w - 2 * PAD);
      // images : placées sous le texte, hauteur arrondie au carreau
      var imgs = [];
      (it.images || []).forEach(function(src){
        var m = o.images && o.images[src]; if(!m) return;
        var r = m.w / m.h, w = Math.min(55, COL[1].w - 2 * PAD), hh = w / r; if(hh > 36.8){ hh = 36.8; w = hh * r; }
        imgs.push({ m: m, w: w, h: hh, units: Math.ceil((hh + 1) / G) });
      });
      var imgUnits = imgs.reduce(function(s, im){ return s + im.units; }, 0);
      var N = Math.max(1, l1.length, l2.length + imgUnits, l3.length);
      return { l1: l1, l2: l2, l3: l3, imgs: imgs, N: N };
    }
    function drawRow(rw, first, nFrom, nTo){
      // dessine les lignes de consignes nFrom..nTo (carreaux) de la rangée à la position y ; l'étape et le résultat sont posés sur le 1er segment
      var units = nTo - nFrom, rh = (units + 1) * G;
      COL.forEach(function(c){ strokeR(c.x, y, c.w, rh); });
      if(first){
        var o1 = Math.floor((rw.N - rw.l1.length) / 2), o3 = Math.floor((rw.N - rw.l3.length) / 2);
        if(rw.N === units){
          rw.l1.forEach(function(l, k){ text(l, COL[0].x + COL[0].w / 2, y + G * (o1 + k + 1), SZ, C.red, 'center'); });
          rw.l3.forEach(function(l, k){ text(l, COL[2].x + COL[2].w / 2, y + G * (o3 + k + 1), SZ, C.blue, 'center'); });
        } else {
          rw.l1.forEach(function(l, k){ text(l, COL[0].x + COL[0].w / 2, y + G * (k + 1), SZ, C.red, 'center'); });
          rw.l3.forEach(function(l, k){ text(l, COL[2].x + COL[2].w / 2, y + G * (k + 1), SZ, C.blue, 'center'); });
        }
      }
      var k = 0;
      rw.l2.forEach(function(l, i){
        if(i < nFrom || i >= nTo) return;
        var by = y + G * (i - nFrom + 1), x = COL[1].x + PAD;
        if(l.tbl){
          var tp = by - G, tb = by, x0 = x;
          if(l.header) fillR(x0, tp, l.w, G, C.head);
          page.top.push(function(){
            doc.setDrawColor(0, 0, 0); doc.setLineWidth(LW);
            for(var c = 0; c <= l.nc; c++) doc.line(x0 + c * l.cw, tp, x0 + c * l.cw, tb);
            if(l.j === 0) doc.line(x0, tp, x0 + l.w, tp);
            if(l.j === l.u - 1 || i === nTo - 1) doc.line(x0, tb, x0 + l.w, tb);
          });
          l.cells.forEach(function(ls, c){
            var t1 = ls[l.j]; if(!t1) return;
            if(l.header) text(t1, x0 + c * l.cw + l.cw / 2, by, SZ, C.red, 'center'); else text(t1, x0 + c * l.cw + PAD, by, SZ, C.blue);
          });
          return;
        }
        if(!l.t) return;
        if(l.bullet && l.first) text('•', x, by, SZ, C.blue);
        text(l.t, x + (l.bullet ? BUL : 0), by, SZ, C.blue);
      });
      // images (après les lignes de texte)
      var cursor = rw.l2.length;
      rw.imgs.forEach(function(im){
        if(cursor >= nFrom && cursor + im.units <= nTo){
          var iy = y + G * (cursor - nFrom) + G * 0.5, ix = COL[1].x + PAD;
          page.top.push(function(){ doc.addImage(im.m.data, 'JPEG', ix, iy, im.w, im.h); doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.2); doc.rect(ix, iy, im.w, im.h, 'S'); });
        }
        cursor += im.units;
      });
      y += rh;
    }

    var head0 = true;
    function ensureHead(){ if(head0){ tableHead(); head0 = false; } }
    ensureHead();
    phases.forEach(function(p){
      var rows = p.items.map(itemRow);
      var bandUnits = (p.phase ? 2 : 0) + (p.titre ? 2 : 0), firstNeed = bandUnits * G + (Math.min(rows[0].N, 8) + 1) * G;
      if(y + firstNeed > LIMIT){ newPage(); y = 9.2; tableHead(); }
      if(p.phase) band(p.phase + (o.phaseDurees && o.phaseDurees[p.phase] ? ' (' + o.phaseDurees[p.phase] + ')' : ''));
      if(p.titre) band(p.titre);
      rows.forEach(function(rw){
        var need = (rw.N + 1) * G;
        if(y + need > LIMIT && need <= LIMIT - 9.2 - 9.2){ newPage(); y = 9.2; tableHead(); }
        var from = 0, first = true;
        while(first || from < rw.N){
          var room = Math.floor((LIMIT - y) / G) - 1;                 // carreaux disponibles (moins la ligne de marge)
          if(room < 2){ newPage(); y = 9.2; tableHead(); room = Math.floor((LIMIT - y) / G) - 1; }
          var take = Math.min(rw.N - from, room);
          if(first && take >= rw.N) drawRow(rw, true, 0, rw.N);
          else drawRow(rw, first, from, from + take);
          from += take; first = false;
          if(from < rw.N){ newPage(); y = 9.2; tableHead(); }
        }
      });
    });

    // ---------- Résumé ----------
    if(resumes.length){
      var rl = [];
      resumes.forEach(function(it){ paraLines(it.consignes, TW - 2 * PAD).forEach(function(l){ rl.push(l); }); });
      var idx = 0, firstBox = true;
      while(idx < rl.length || firstBox){
        var avail = Math.floor((LIMIT - y) / G) - 2;                  // lignes de texte possibles (étiquette incluse)
        if(avail < 3){ newPage(); y = 9.2; avail = Math.floor((LIMIT - y) / G) - 2; }
        var withLabel = firstBox, cap = withLabel ? avail - 1 : avail, take = Math.max(0, Math.min(rl.length - idx, cap));
        var nLines = take + (withLabel ? 1 : 0), bh = (nLines + 1) * G;
        strokeR(X0, y, TW, bh);
        var ly = 0;
        if(withLabel){ text('Résumé', X0 + PAD, y + G, SZ, C.red); ly = 1; }
        for(var k = 0; k < take; k++){
          var l = rl[idx + k], by = y + G * (ly + k + 1);
          if(l.bullet && l.first) text('•', X0 + PAD, by, SZ, C.blue);
          text(l.t, X0 + PAD + (l.bullet ? BUL : 0), by, SZ, C.blue);
        }
        idx += take; y += bh; firstBox = false;
        if(idx < rl.length){ newPage(); y = 9.2; }
      }
    }

    // ---------- note personnelle ----------
    y += 9.2;
    if(y > LIMIT){ newPage(); y = 9.2 + G; }
    text('Note personnelle :', X0 + PAD, y, SZ, C.red);

    // ---------- rendu final : aplats → grille → cadres et textes ----------
    var n = pages.length;
    for(var pi = 0; pi < n; pi++){
      if(pi > 0) doc.addPage();
      doc.setPage(pi + 1);
      pages[pi].fills.forEach(function(fn){ fn(); });
      // grille de cahier (par-dessus les aplats, sous les traits et les textes)
      doc.setDrawColor(C.grid[0], C.grid[1], C.grid[2]); doc.setLineWidth(LW_GRID);
      for(var gx = 3.8; gx < PAGE_W; gx += U) doc.line(gx, 0, gx, PAGE_H);
      for(var gy = 0; gy <= PAGE_H; gy += U) doc.line(0, gy, PAGE_W, gy);
      // cadre de la page
      doc.setDrawColor(0, 0, 0); doc.setLineWidth(LW_FRAME); doc.rect(9, 4.6, 192, 285.2, 'S');
      pages[pi].top.forEach(function(fn){ fn(); });
      ink('Page ' + (pi + 1) + '/' + n, PAGE_W / 2, 280.6, SZ, C.blue, 'center');
    }
    return doc;
  }

  function supports(f){
    if(!f || !f.header || !Array.isArray(f.phases) || !f.phases.length) return false;
    if(f.format === 'freeTable') return false;
    return true;
  }
  global.FPBManuscrit = { build: build, supports: supports, loadFont: loadFont, registerFont: registerFont, _clean: clean };
})(typeof window !== 'undefined' ? window : globalThis);

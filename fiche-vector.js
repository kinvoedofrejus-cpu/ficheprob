/* PDF « net » des fiches (mode manuel / assisté) — novembre 2026
   Dessine la fiche DIRECTEMENT dans un document jsPDF (texte vectoriel, polices intégrées) au lieu de photographier la page
   avec html2canvas : texte net à tout zoom, fichier léger, texte sélectionnable.

   Nouveau format : cartouche unique (2 lignes), titre en vedette, tableau d'informations pédagogiques, « DÉROULEMENT » en grand
   centré, phases en bandeaux bleus, bande « RÉSUMÉ » après la dernière phase, pied de page.

   Utilisation (index.html) : FPBVector.build(doc, f, opts)
     doc  : instance jsPDF (unité mm, A4 portrait) — la 1re page existe déjà
     f    : la fiche (f.header, f.phases, f.subjectKey…)
     opts : { hideDossier, hideUnite, dateText, images (résultat de prepareImages) }
   Les cas non gérés (images, fiche d'intégration…) sont écartés AVANT (FPBVector.supports) : l'appli garde alors l'ancien rendu. */
(function(global){
  'use strict';

  var PT = 0.352778;                      // 1 pt en mm
  var PAGE_W = 210, PAGE_H = 297;
  var MX = 12, TOP = 10, BOTTOM = 17;     // marges (mm)
  var CW = PAGE_W - 2 * MX;
  var C = {
    BLUE: [30, 91, 191], NAVY: [15, 31, 75], ORANGE: [240, 138, 0], GREY: [238, 241, 246], LINE: [201, 208, 221],
    INK: [27, 34, 54], SOFT: [91, 100, 120], PALE: [232, 240, 252], WHITE: [255, 255, 255], ALT: [247, 249, 252]
  };
  var FONT_FILES = {
    FiraM: 'fonts/FiraSans-Medium.ttf', FiraSB: 'fonts/FiraSans-SemiBold.ttf', FiraMI: 'fonts/FiraSans-MediumItalic.ttf',
    MontXB: 'fonts/Montserrat-ExtraBold.ttf', CrimBI: 'fonts/CrimsonText-BoldItalic.ttf'
  };
  // Caractères présents dans les 5 polices (le reste est remplacé ou retiré)
  var OK_RANGES = [[32,126],[160,172],[174,328],[330,382],[710,710],[732,732],[8211,8212],[8216,8218],[8220,8222],[8224,8226],[8230,8230],[8240,8240],[8249,8250],[8364,8364],[8482,8482],[8592,8595],[8721,8722],[8730,8730],[8734,8734],[8800,8800],[8804,8805]];
  function okChar(code){ for(var i = 0; i < OK_RANGES.length; i++){ if(code >= OK_RANGES[i][0] && code <= OK_RANGES[i][1]) return true; } return false; }
  function clean(s){
    s = String(s == null ? '' : s).replace(/\r/g, '').replace(/\t/g, ' ').replace(/\u00A0/g, ' ').replace(/[\u2010\u2011\u2012]/g, '-')
      .replace(/\u2713|\u2714|\u2705/g, '•').replace(/\u2192/g, '→');
    var out = '';
    for(var i = 0; i < s.length; i++){
      var cp = s.codePointAt(i);
      if(cp > 0xFFFF) i++;                                    // émoji et caractères hors plan de base : retirés
      if(cp === 10 || okChar(cp)) out += String.fromCodePoint(cp);
    }
    return out;
  }

  /* ---------- polices ---------- */
  var fontData = null;
  function toB64(buf){
    var b = new Uint8Array(buf), s = '', n = 0x8000;
    for(var i = 0; i < b.length; i += n) s += String.fromCharCode.apply(null, b.subarray(i, i + n));
    return btoa(s);
  }
  function loadFonts(base){
    if(fontData) return Promise.resolve(fontData);
    var keys = Object.keys(FONT_FILES), out = {};
    return Promise.all(keys.map(function(k){
      return fetch((base || '') + FONT_FILES[k]).then(function(r){ if(!r.ok) throw new Error('police introuvable : ' + k); return r.arrayBuffer(); })
        .then(function(buf){ out[k] = toB64(buf); });
    })).then(function(){ fontData = out; return out; });
  }
  function registerFonts(doc, data){
    Object.keys(data).forEach(function(k){ doc.addFileToVFS(k + '.ttf', data[k]); doc.addFont(k + '.ttf', k, 'normal'); });
  }

  /* ---------- styles ---------- */
  var ST = {
    body:  { f: 'FiraM',  pt: 10,   lh: 13.4, col: C.INK },
    res:   { f: 'FiraM',  pt: 9.8,  lh: 13,   col: C.INK },
    label: { f: 'MontXB', pt: 9.6,  lh: 12.4, col: C.NAVY },
    info:  { f: 'MontXB', pt: 8.2,  lh: 10.4, col: C.NAVY },
    resume:{ f: 'FiraSB', pt: 10.6, lh: 14.2, col: C.NAVY }
  };

  /* ---------- outils de dessin (doc = jsPDF) ---------- */
  function setStyle(doc, st){ doc.setFont(st.f, 'normal'); doc.setFontSize(st.pt); doc.setTextColor(st.col[0], st.col[1], st.col[2]); }
  function fill(doc, c){ doc.setFillColor(c[0], c[1], c[2]); }
  function stroke(doc, c, w){ doc.setDrawColor(c[0], c[1], c[2]); doc.setLineWidth(w == null ? 0.2 : w); }
  function mm(lhPt){ return lhPt * PT; }
  function baseline(y0, lhMm, ptMm){ return y0 + (lhMm - ptMm) / 2 + ptMm * 0.80; }

  function wrap(doc, text, st, width){
    setStyle(doc, st);
    var res = [];
    String(text).split('\n').forEach(function(p){
      if(p.trim() === ''){ return; }
      var parts = doc.splitTextToSize(p, width);
      for(var i = 0; i < parts.length; i++) res.push(parts[i]);
    });
    return res;
  }

  /* ---------- « atomes » : lignes de texte, tableaux, espaces — un atome n'est jamais coupé ---------- */
  function textAtoms(doc, text, st, width){
    var atoms = [], lhMm = mm(st.lh), ptMm = st.pt * PT, rawLines = clean(text).split('\n'), i = 0;
    while(i < rawLines.length){
      var line = rawLines[i].trim();
      if(!line){ i++; continue; }
      if(line.indexOf('|') >= 0){                                          // bloc de lignes en colonnes → mini-tableau
        var rows = [];
        while(i < rawLines.length && rawLines[i].indexOf('|') >= 0){ rows.push(rawLines[i].trim().split('|').map(function(c){ return c.trim(); })); i++; }
        atoms.push(tableAtom(doc, rows, st, width));
        continue;
      }
      var bullet = /^•\s*/.test(line);
      var body = bullet ? line.replace(/^•\s*/, '') : line;
      var indent = 0;
      setStyle(doc, st);
      if(bullet) indent = doc.getTextWidth('•  ');
      var parts = doc.splitTextToSize(body, width - indent);
      parts.forEach(function(part, k){
        atoms.push({ h: lhMm, draw: function(x, y){
          setStyle(doc, st);
          if(bullet && k === 0) doc.text('•', x, baseline(y, lhMm, ptMm));
          doc.text(part, x + indent, baseline(y, lhMm, ptMm));
        } });
      });
      i++;
    }
    return atoms;
  }
  function tableAtom(doc, rows, st, width){
    var n = 0; rows.forEach(function(r){ n = Math.max(n, r.length); });
    var cw = width / n, lhMm = mm(st.lh - 1.2), ptMm = (st.pt - 0.6) * PT, pad = 1.2;
    var small = { f: st.f, pt: st.pt - 0.6, lh: st.lh - 1.2, col: st.col };
    var laid = rows.map(function(r, ri){
      var cells = [], hmax = 0;
      for(var ci = 0; ci < n; ci++){
        var parts = wrap(doc, r[ci] || '', ri === 0 ? { f: 'MontXB', pt: small.pt - 0.6, lh: small.lh, col: C.NAVY } : small, cw - 2 * pad);
        cells.push(parts); hmax = Math.max(hmax, parts.length);
      }
      return { cells: cells, h: Math.max(1, hmax) * lhMm + 2 * pad };
    });
    var total = laid.reduce(function(s, r){ return s + r.h; }, 0);
    return { h: total + 1.5, draw: function(x, y){
      var cy = y + 0.75;
      laid.forEach(function(r, ri){
        for(var ci = 0; ci < n; ci++){
          var cx = x + ci * cw;
          if(ri === 0){ fill(doc, C.GREY); doc.rect(cx, cy, cw, r.h, 'F'); }
          stroke(doc, C.LINE, 0.2); doc.rect(cx, cy, cw, r.h, 'S');
          setStyle(doc, ri === 0 ? { f: 'MontXB', pt: small.pt - 0.6, lh: small.lh, col: C.NAVY } : small);
          r.cells[ci].forEach(function(t, li){ doc.text(t, cx + pad, baseline(cy + pad + li * lhMm, lhMm, ptMm)); });
        }
        cy += r.h;
      });
    } };
  }

  /* ---------- images (lignes de la fiche) ---------- */
  var IMG_MAXW = 50, IMG_MAXH = 38, IMG_GAP = 3;
  function imageAtoms(doc, srcs, width, map){
    var boxes = [];
    (srcs || []).forEach(function(src){
      var m = map && map[src]; if(!m) return;
      var r = m.w / m.h, w = IMG_MAXW, h = w / r;
      if(h > IMG_MAXH){ h = IMG_MAXH; w = h * r; }
      boxes.push({ m: m, w: w, h: h });
    });
    var rows = [], cur = [], cx = 0;
    boxes.forEach(function(b){
      if(cur.length && cx + b.w > width){ rows.push(cur); cur = []; cx = 0; }
      cur.push(b); cx += b.w + IMG_GAP;
    });
    if(cur.length) rows.push(cur);
    return rows.map(function(row){
      var rh = Math.max.apply(null, row.map(function(b){ return b.h; }));
      return { h: rh + IMG_GAP + 1, draw: function(x, y){
        var px = x;
        row.forEach(function(b){
          doc.addImage(b.m.data, 'JPEG', px, y + 1, b.w, b.h);
          stroke(doc, C.INK, 0.25); doc.rect(px, y + 1, b.w, b.h, 'S');
          px += b.w + IMG_GAP;
        });
      } };
    });
  }
  function loadImage(src){
    return new Promise(function(resolve, reject){
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function(){ resolve(img); };
      img.onerror = function(){ reject(new Error('image illisible')); };
      img.src = src;
    });
  }
  /* Charge toutes les images de la fiche (réduites à 1400 px, JPEG) avant la mise en page. Échec (CORS…) = exception : l'appli garde l'ancien rendu. */
  function prepareImages(f){
    var srcs = [], seen = {};
    (f.phases || []).forEach(function(p){ (p.items || []).forEach(function(it){ (it.images || []).forEach(function(s){ if(!seen[s]){ seen[s] = 1; srcs.push(s); } }); }); });
    var out = {};
    return srcs.reduce(function(chain, src){
      return chain.then(function(){ return loadImage(src); }).then(function(img){
        var MAX = 1400, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAX / Math.max(w, h));
        w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
        out[src] = { data: c.toDataURL('image/jpeg', 0.9), w: w, h: h };
      });
    }, Promise.resolve()).then(function(){ return out; });
  }

  /* ---------- fabrication ---------- */
  function build(doc, f, o){
    o = o || {};
    var h = f.header || {};
    var y = TOP;

    function newPage(){ doc.addPage(); y = TOP; }
    function need(hh){ if(y + hh > PAGE_H - BOTTOM) { newPage(); return true; } return false; }

    // ---- bandeau de titre
    var matiere = clean(h.matiere || 'LA MATIÈRE').toUpperCase();
    fill(doc, C.BLUE); doc.roundedRect(MX, y, CW, 9.5, 1.4, 1.4, 'F');
    doc.setFont('MontXB', 'normal'); doc.setFontSize(12.5); doc.setTextColor(255, 255, 255);
    doc.text('FICHE DE PRÉPARATION DE ' + matiere, PAGE_W / 2, y + 6.4, { align: 'center' });
    y += 9.5 + 3;

    // ---- cartouche (2 lignes)
    var third = !o.hideDossier ? ['Dossier', h.dossier] : (!o.hideUnite ? ['Unité', h.theme] : null);
    var row1 = [['Classe', h.cours], third, ['SA N°', h.saNumero], ['Séance N°', h.seanceNumero]].filter(Boolean);
    var parTxt = clean(h.enseignant || '');
    var row2 = [['Fiche N°', h.fn], ['Durée', h.duree], ['Date', o.dateText || '…… / …… / ……'], ['Par', parTxt || '—']];
    var cellH = 11.2;
    [row1, row2].forEach(function(row, ri){
      var cw = CW / row.length;
      row.forEach(function(c, ci){
        var cx = MX + ci * cw, cy = y + ri * cellH;
        fill(doc, ri ? C.ALT : C.WHITE); doc.rect(cx, cy, cw, cellH, 'F');
        stroke(doc, C.LINE, 0.25); doc.rect(cx, cy, cw, cellH, 'S');
        doc.setFont('MontXB', 'normal'); doc.setFontSize(6.6); doc.setTextColor(C.SOFT[0], C.SOFT[1], C.SOFT[2]);
        doc.text(c[0].toUpperCase(), cx + cw / 2, cy + 3.6, { align: 'center' });
        var val = clean(c[1] || '—');
        var isPar = c[0] === 'Par';
        doc.setFont(isPar ? 'FiraMI' : 'MontXB', 'normal');
        var pt = isPar ? 9 : 12; doc.setFontSize(pt);
        while(doc.getTextWidth(val) > cw - 4 && pt > 6.5){ pt -= 0.5; doc.setFontSize(pt); }
        doc.setTextColor(C.NAVY[0], C.NAVY[1], C.NAVY[2]);
        doc.text(val, cx + cw / 2, cy + 8.6, { align: 'center' });
      });
    });
    stroke(doc, C.NAVY, 0.45); doc.rect(MX, y, CW, cellH * 2, 'S');
    y += cellH * 2 + 4;

    // ---- thème + titre en vedette
    var titre = clean(h.titre || ''), cap = (!o.hideUnite && !o.hideDossier && h.theme) ? clean(h.theme) : '';
    doc.setFont('MontXB', 'normal'); doc.setFontSize(17.5);
    var tl = doc.splitTextToSize(titre || ' ', CW - 8), tlh = 7.6;
    var blockH = (cap ? 4.2 : 0) + tl.length * tlh + 2;
    fill(doc, C.ORANGE); doc.rect(MX, y, 1.6, blockH, 'F');
    var ty = y + 1;
    if(cap){ doc.setFont('MontXB', 'normal'); doc.setFontSize(8); doc.setTextColor(C.ORANGE[0], C.ORANGE[1], C.ORANGE[2]); doc.text('THÈME · ' + cap.toUpperCase(), MX + 5, ty + 3); ty += 4.2; }
    doc.setFont('MontXB', 'normal'); doc.setFontSize(17.5); doc.setTextColor(C.NAVY[0], C.NAVY[1], C.NAVY[2]);
    tl.forEach(function(t, i){ doc.text(t, MX + 5, ty + 5.6 + i * tlh); });
    y += blockH + 4;

    // ---- informations pédagogiques
    var infoRows = [['Compétence disciplinaire', h.competenceDisciplinaire], ['Compétences TV-CTD', h.competencesTvCtd],
      ['Connaissances et techniques', h.connaissancesTechniques], ["Stratégies d'Ens/App/Éval", h.strategies], ['Matériel', h.materiel]];
    if(h.objectif) infoRows.push(['Objectif(s) de la séquence', h.objectif]);
    if(h.resultatsAttendus) infoRows.push(['Résultats attendus', h.resultatsAttendus]);
    var LW = 50, VW = CW - LW - 8;
    infoRows.forEach(function(r){
      var lab = wrap(doc, clean(r[0]), ST.info, LW - 6), val = textAtoms(doc, r[1], ST.body, VW);
      var hv = val.reduce(function(s, a){ return s + a.h; }, 0), hl = lab.length * mm(ST.info.lh);
      var rh = Math.max(hv, hl, mm(ST.body.lh)) + 5;
      need(rh);
      fill(doc, C.GREY); doc.rect(MX, y, LW, rh, 'F');
      stroke(doc, C.LINE, 0.25); doc.rect(MX, y, LW, rh, 'S'); doc.rect(MX + LW, y, CW - LW, rh, 'S');
      setStyle(doc, ST.info);
      lab.forEach(function(t, i){ doc.text(t, MX + 3, baseline(y + 2.5 + i * mm(ST.info.lh), mm(ST.info.lh), ST.info.pt * PT)); });
      var vy = y + 2.5; val.forEach(function(a){ a.draw(MX + LW + 3.5, vy); vy += a.h; });
      y += rh;
    });
    y += 4;

    // ---- DÉROULEMENT
    need(24);
    doc.setFont('CrimBI', 'normal'); doc.setFontSize(27); doc.setTextColor(C.NAVY[0], C.NAVY[1], C.NAVY[2]);
    doc.text('DÉROULEMENT', PAGE_W / 2, y + 8.5, { align: 'center' });
    y += 12.5;

    // ---- tableau consignes / résultats
    var W1 = CW * 0.70, W2 = CW - W1;
    function tableHead(){
      fill(doc, C.NAVY); doc.rect(MX, y, CW, 6.6, 'F');
      doc.setFont('MontXB', 'normal'); doc.setFontSize(8.4); doc.setTextColor(255, 255, 255);
      doc.text('CONSIGNES', MX + W1 / 2, y + 4.5, { align: 'center' });
      doc.text('RÉSULTATS ATTENDUS', MX + W1 + W2 / 2, y + 4.5, { align: 'center' });
      y += 6.6;
    }
    function band(label){
      fill(doc, C.BLUE); doc.rect(MX, y, CW, 6, 'F');
      doc.setFont('MontXB', 'normal'); doc.setFontSize(8.4); doc.setTextColor(255, 255, 255);
      doc.text(clean(label).toUpperCase(), PAGE_W / 2, y + 4.1, { align: 'center' });
      y += 6;
    }

    // Les items « Résumé » sont regroupés à la fin (bande « RÉSUMÉ »)
    var phases = [], resumes = [];
    (f.phases || []).forEach(function(p){
      var items = [];
      (p.items || []).forEach(function(it){ (it.label === 'Résumé' ? resumes : items).push(it); });
      if(items.length) phases.push({ title: clean(p.phase || '').toUpperCase() + (p.titre && String(p.titre).trim() ? ' : ' + clean(String(p.titre).trim()) : ''), items: items });
    });
    if(resumes.length) phases.push({ title: 'RÉSUMÉ', items: resumes, resume: true });

    tableHead();
    var firstOnPage = true;
    var pad = 2.4, fullRoom = PAGE_H - BOTTOM - TOP - 6.6 - 2;
    phases.forEach(function(p){
      // 1) mise en forme de toutes les lignes de la phase (hauteurs connues avant de dessiner)
      var rows = p.items.map(function(it, k){
        var stL = p.resume ? ST.resume : ST.body, stR = p.resume ? ST.resume : ST.res;
        var left = [];
        if(it.label && !p.resume){
          wrap(doc, clean(it.label), ST.label, W1 - 8).forEach(function(t){
            left.push({ h: mm(ST.label.lh), draw: function(x, yy){ setStyle(doc, ST.label); doc.text(t, x, baseline(yy, mm(ST.label.lh), ST.label.pt * PT)); } });
          });
        }
        left = left.concat(textAtoms(doc, it.consignes, stL, W1 - 8));
        if(!p.resume && it.images && it.images.length) left = left.concat(imageAtoms(doc, it.images, W1 - 8, o.images));
        var right = textAtoms(doc, it.resultats, stR, W2 - 8);
        if(!left.length) left.push({ h: mm(ST.body.lh), draw: function(){} });
        var sum = function(arr){ return arr.reduce(function(s, a){ return s + a.h; }, 0); };
        return { left: left, right: right, bg: p.resume ? C.PALE : (k % 2 ? C.ALT : C.WHITE), needH: Math.max(sum(left), sum(right), mm(ST.body.lh)) + 2 * pad };
      });
      // 2) le bandeau reste avec le début de la 1re ligne (ligne entière si elle tient sur une page)
      var firstNeed = Math.min(rows[0].needH, fullRoom, 30);
      if(y + 6 + firstNeed > PAGE_H - BOTTOM){ newPage(); tableHead(); }
      band(p.title);
      rows.forEach(function(r){
        var left = r.left, right = r.right, li = 0, ri = 0;
        // une ligne qui tient sur une page entière n'est jamais coupée : on la passe en bloc à la page suivante
        if(y + r.needH > PAGE_H - BOTTOM && r.needH <= fullRoom){ newPage(); tableHead(); }
        while(li < left.length || ri < right.length){
          var room = PAGE_H - BOTTOM - y - 2 * pad;
          if(room < mm(ST.body.lh) * 1.2){ newPage(); tableHead(); room = PAGE_H - BOTTOM - y - 2 * pad; }
          var hl = 0, hr = 0, l0 = li, r0 = ri;
          while(li < left.length && hl + left[li].h <= room){ hl += left[li].h; li++; }
          while(ri < right.length && hr + right[ri].h <= room){ hr += right[ri].h; ri++; }
          if(li === l0 && ri === r0){                                   // atome plus haut que la page : on le force
            if(li < left.length){ hl += left[li].h; li++; } else { hr += right[ri].h; ri++; }
          }
          var rh = Math.max(hl, hr, mm(ST.body.lh)) + 2 * pad;
          fill(doc, r.bg); doc.rect(MX, y, CW, rh, 'F');
          stroke(doc, C.LINE, 0.25); doc.rect(MX, y, W1, rh, 'S'); doc.rect(MX + W1, y, W2, rh, 'S');
          var ly = y + pad; for(var a = l0; a < li; a++){ left[a].draw(MX + 4, ly); ly += left[a].h; }
          var ry = y + pad; for(var b = r0; b < ri; b++){ right[b].draw(MX + W1 + 4, ry); ry += right[b].h; }
          y += rh;
          if(li < left.length || ri < right.length){ newPage(); tableHead(); }
        }
      });
    });
    y += 5;

    // ---- note personnelle
    if(y + 22 > PAGE_H - BOTTOM) newPage();
    doc.setFont('MontXB', 'normal'); doc.setFontSize(8.2); doc.setTextColor(C.NAVY[0], C.NAVY[1], C.NAVY[2]);
    doc.text('Note personnelle', MX, y + 3);
    stroke(doc, C.LINE, 0.25);
    doc.line(MX, y + 10, MX + CW, y + 10); doc.line(MX, y + 17, MX + CW, y + 17);

    // ---- pied de page (la numérotation « Page X/Y » est posée ensuite par stampFicheFooter)
    var n = doc.getNumberOfPages();
    for(var pg = 1; pg <= n; pg++){
      doc.setPage(pg);
      stroke(doc, C.LINE, 0.25); doc.line(MX, PAGE_H - 11, PAGE_W - MX, PAGE_H - 11);
      doc.setFont('FiraM', 'normal'); doc.setFontSize(7.2); doc.setTextColor(C.SOFT[0], C.SOFT[1], C.SOFT[2]);
      doc.text('Réalisée via FicheProBot', MX, PAGE_H - 7.2);
      doc.text(clean('Fiche N° ' + (h.fn || '—') + ' · Séance ' + (h.seanceNumero || '—')), PAGE_W - MX, PAGE_H - 7.2, { align: 'right' });
    }
    return doc;
  }

  /* Ce moteur ne gère pas encore : fiche d'intégration, tableau libre. Dans ces cas l'appli garde l'ancien rendu. */
  function supports(f){
    if(!f || !f.header || !Array.isArray(f.phases) || !f.phases.length) return false;
    if(f.format === 'freeTable' || f.integration) return false;
    for(var i = 0; i < f.phases.length; i++){
      var its = f.phases[i].items || [];
      for(var j = 0; j < its.length; j++){ if(its[j]._integ) return false; }
    }
    return true;
  }

  global.FPBVector = { build: build, supports: supports, prepareImages: prepareImages, loadFonts: loadFonts, registerFonts: registerFonts, _clean: clean };
})(typeof window !== 'undefined' ? window : globalThis);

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
  var MX = 10.6, TOP = 10.6, BOTTOM = 17;  // marges (mm)
  var CW = PAGE_W - 2 * MX;
  var C = {
    DARK: [18, 51, 58], TEAL: [16, 124, 134], TEALD: [14, 107, 117], MINT: [228, 244, 243], PALE: [238, 248, 248], GOLD: [242, 177, 51],
    CREAM: [255, 244, 214], BEIGE: [246, 244, 236], GREY: [113, 119, 119], BLACK: [17, 17, 17], BROWN: [156, 105, 8],
    LINE: [219, 228, 230], INK: [18, 51, 58], NAVY: [18, 51, 58], WHITE: [255, 255, 255]
  };
  var FONT_FILES = {
    PopR: 'fonts/Poppins-Regular.ttf', PopB: 'fonts/Poppins-Bold.ttf', PopI: 'fonts/Poppins-Italic.ttf', Chorus: 'fonts/TeXGyreChorus.ttf'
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
    body:  { f: 'PopR', pt: 7.8, lh: 11.2, col: C.INK },
    label: { f: 'PopB', pt: 7.8, lh: 11.6, col: C.TEAL },
    info:  { f: 'PopB', pt: 7.8, lh: 10.6, col: C.TEALD },
    res:   { f: 'PopB', pt: 7.2, lh: 10, col: C.TEAL },
    resume:{ f: 'PopR', pt: 9.4, lh: 14, col: C.INK }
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
          if(bullet && k === 0){ fill(doc, C.TEAL); doc.circle(x + 0.8, y + lhMm / 2, 0.55, 'F'); }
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
        var parts = wrap(doc, r[ci] || '', ri === 0 ? { f: 'PopB', pt: small.pt - 0.6, lh: small.lh, col: C.NAVY } : small, cw - 2 * pad);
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
          if(ri === 0){ fill(doc, C.PALE); doc.rect(cx, cy, cw, r.h, 'F'); }
          stroke(doc, C.LINE, 0.2); doc.rect(cx, cy, cw, r.h, 'S');
          setStyle(doc, ri === 0 ? { f: 'PopB', pt: small.pt - 0.6, lh: small.lh, col: C.NAVY } : small);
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

    function txt(t, x, yy, f, pt, col, opt){ doc.setFont(f, 'normal'); doc.setFontSize(pt); doc.setTextColor(col[0], col[1], col[2]); doc.text(t, x, yy, opt); }
    function box(x, yy, w, hh, r, fc, lc, lw){ if(fc) fill(doc, fc); if(lc) stroke(doc, lc, lw || 0.25); doc.roundedRect(x, yy, w, hh, r, r, fc && lc ? 'FD' : (fc ? 'F' : 'S')); }
    function lines(t, f, pt, w){ doc.setFont(f, 'normal'); doc.setFontSize(pt); return doc.splitTextToSize(t, w); }
    var mid = PAGE_W / 2;

    // ---- en-tête crème souligné d'or
    var tl = lines(clean('FICHE DE PRÉPARATION DE ' + String(h.matiere || 'LA MATIÈRE').toUpperCase()), 'PopB', 15.5, CW - 10);
    var hh = 24 + (tl.length - 1) * 6.5;
    box(MX, y + 1.4, CW, hh, 3.5, C.GOLD); box(MX, y, CW, hh, 3.5, C.CREAM);
    tl.forEach(function(t, i){ txt(t, mid, y + 9.5 + i * 6.5, 'PopB', 15.5, C.DARK, { align: 'center' }); });
    if(clean(h.enseignant || '')) txt('Par : ' + clean(h.enseignant), MX + CW - 6, y + hh - 4.5, 'PopB', 9.5, C.DARK, { align: 'right' });
    y += hh + 4;

    // ---- cartouche
    var third = !o.hideDossier ? ['Dossier', h.dossier] : (!o.hideUnite ? ['Unité', h.theme] : null);
    var cells = [['Fiche N°', h.fn, 1], ['Cours', h.cours, 1], third && [third[0], third[1], 3], ['SA N°', h.saNumero, 1], ['Séance N°', h.seanceNumero, 1], ['Durée', h.duree, 1]].filter(Boolean);
    var tot = cells.reduce(function(a, c){ return a + c[2]; }, 0), cx = MX;
    box(MX, y, CW, 11.6, 2, C.BEIGE);
    cells.forEach(function(c, i){
      var w = CW * c[2] / tot, val = lines(clean(c[1] || '—'), 'PopB', 8.6, w - 3).slice(0, 2);
      if(i){ stroke(doc, C.LINE, 0.25); doc.line(cx, y + 1.5, cx, y + 10.1); }
      txt(c[0].toUpperCase(), cx + w / 2, y + 3.8, 'PopB', 5.8, C.GREY, { align: 'center' });
      val.forEach(function(v, k){ txt(v, cx + w / 2, y + (val.length > 1 ? 7.2 + k * 3.1 : 8.8), 'PopB', val.length > 1 ? 8 : 9, C.DARK, { align: 'center' }); });
      cx += w;
    });
    y += 14.4;

    // ---- titre
    var tt = lines('TITRE : ' + clean(h.titre || '').toUpperCase(), 'PopB', 11.5, CW - 10), th = 9.7 + (tt.length - 1) * 5;
    box(MX, y, CW, th, 2.5, C.CREAM, C.GOLD, 0.45);
    tt.forEach(function(t, i){ txt(t, mid, y + 6.3 + i * 5, 'PopB', 11.5, C.DARK, { align: 'center' }); });
    y += th + 2.9;

    // ---- informations pédagogiques
    var infoRows = [['Compétence disciplinaire', h.competenceDisciplinaire], ['Compétences TV-CTD', h.competencesTvCtd],
      ['Connaissances et techniques', h.connaissancesTechniques], ["Stratégies d’Ens/App/Eval", h.strategies], ['Matériel', h.materiel]];
    if(h.objectif) infoRows.push(['Objectif(s) de la séquence', h.objectif]);
    if(h.resultatsAttendus) infoRows.push(['Résultats attendus', h.resultatsAttendus]);
    var LW = 49.4, top = y;
    infoRows.forEach(function(r, i){
      var val = textAtoms(doc, r[1], ST.body, CW - LW - 7);
      var hv = val.reduce(function(a, b){ return a + b.h; }, 0), rh = Math.max(hv, mm(ST.body.lh)) + 3.2;
      if(need(rh)) top = y;
      fill(doc, C.PALE); doc.rect(MX, y, LW, rh, 'F');
      stroke(doc, C.LINE, 0.25); doc.rect(MX, y, LW, rh, 'S'); doc.rect(MX + LW, y, CW - LW, rh, 'S');
      txt(r[0], MX + 3, y + rh / 2 + 1, 'PopB', 7.6, C.TEALD);
      var vy = y + 1.6; val.forEach(function(a){ a.draw(MX + LW + 3.5, vy); vy += a.h; });
      y += rh;
    });
    y += 2;

    // ---- Déroulement
    need(30);
    txt('Déroulement', mid, y + 8, 'Chorus', 21, C.DARK, { align: 'center' });
    y += 11.5;

    var W2 = 28, W1 = CW - W2;
    function edge(yy, hh){ fill(doc, C.TEAL); doc.rect(MX - 0.9, yy, 0.5, hh, 'F'); doc.rect(MX, yy, 0.5, hh, 'F'); }
    function tableHead(){
      fill(doc, C.BLACK); doc.rect(MX, y, CW, 9.4, 'F');
      txt('CONSIGNES', MX + W1 / 2, y + 5.8, 'PopB', 7.4, C.WHITE, { align: 'center' });
      txt('RÉSULTATS', MX + W1 + W2 / 2, y + 4, 'PopB', 6.4, C.WHITE, { align: 'center' });
      txt('ATTENDUS', MX + W1 + W2 / 2, y + 7.2, 'PopB', 6.4, C.WHITE, { align: 'center' });
      y += 9.4;
    }
    function band(label, sub){
      var bh = sub ? 6.4 : 7.2;
      fill(doc, sub ? C.MINT : C.TEAL); doc.rect(MX, y, CW, bh, 'F');
      txt(label, mid, y + bh / 2 + 1.1, 'PopB', sub ? 7.2 : 8.6, sub ? C.TEALD : C.WHITE, { align: 'center' });
      y += bh;
    }

    var phases = [], resumes = [];
    (f.phases || []).forEach(function(p){
      var items = [];
      (p.items || []).forEach(function(it){ (it.label === 'Résumé' ? resumes : items).push(it); });
      if(items.length) phases.push({ title: clean(p.phase || '').toUpperCase() + (p.titre && String(p.titre).trim() ? ' : ' + clean(String(p.titre).trim()) : ''), items: items });
    });

    // texte d'étude : encadré arrondi
    function textBox(title, body, width){
      var st = { f: 'PopI', pt: 7.8, lh: 11, col: C.INK }, ls = lines(clean(body), 'PopI', 7.8, width - 8), lh = mm(st.lh), hb = ls.length * lh + 8;
      return { h: hb + 2, draw: function(x, yy){
        box(x, yy + 1, width, hb, 2, C.PALE, C.TEAL, 0.3);
        txt(title.toUpperCase(), x + 4, yy + 5, 'PopB', 6.4, C.TEAL);
        ls.forEach(function(t, i){ txt(t, x + 4, yy + 8.6 + i * lh, 'PopI', 7.8, C.INK); });
      } };
    }
    function consignes(text, width){
      var ex = String(text || '').match(/^([\s\S]*?)(?:^|\n)[ \t]*(?:✓[ \t]*)?Extrait proposé[ \t]*:\s*«\s*([\s\S]*?)\s*»[ \t]*(?=\n|$)([\s\S]*)$/);
      if(ex) return (ex[1].trim() ? consignes(ex[1], width) : []).concat([textBox('Extrait proposé', '« ' + ex[2] + ' »', width)], ex[3].trim() ? consignes(ex[3], width) : []);
      var m = String(text || '').match(/^([\s\S]*?)(?:^|\n)[ \t]*(texte de départ|texte d[’']étude|extrait de texte)[ \t]*:?[ \t]*\n+([^\n•|]+)([\s\S]*)$/i);
      if(!m) return textAtoms(doc, text, ST.body, width);
      return textAtoms(doc, m[1], ST.body, width).concat([textBox(m[2], m[3], width)], consignes(m[4], width));
    }

    function sum(a){ return a.reduce(function(t, b){ return t + b.h; }, 0); }
    need(30);
    tableHead();
    var pad = 1.8, fullRoom = PAGE_H - BOTTOM - TOP - 9.4 - 2;
    phases.forEach(function(p){
      var rows = p.items.map(function(it){
        var label = clean(it.label || ''), sub = /^ACTIVIT/.test(label) && label === label.toUpperCase(), left = [];
        if(label && !sub) wrap(doc, label, ST.label, W1 - 7).forEach(function(t){
          left.push({ h: mm(ST.label.lh), draw: function(x, yy){ setStyle(doc, ST.label); doc.text(t, x, baseline(yy, mm(ST.label.lh), ST.label.pt * PT)); } });
        });
        left = left.concat(consignes(it.consignes, W1 - 7));
        if(it.images && it.images.length) left = left.concat(imageAtoms(doc, it.images, W1 - 7, o.images));
        if(!left.length) left = textAtoms(doc, '—', ST.body, W1 - 7);
        var res = lines(clean(it.resultats || '').trim() || '—', 'PopB', 7.2, W2 - 7);
        return { sub: sub ? label : '', left: left, res: res, needH: Math.max(sum(left), res.length * mm(ST.res.lh) + 3) + 2 * pad };
      });
      if(y + 7.2 + Math.min(rows[0].needH, 30) > PAGE_H - BOTTOM){ newPage(); tableHead(); }
      band(p.title);
      rows.forEach(function(r){
        var left = r.left, li = 0, first = true;
        if(r.sub){ if(y + 6.4 + Math.min(r.needH, 25) > PAGE_H - BOTTOM){ newPage(); tableHead(); } band(r.sub, true); }
        if(y + r.needH > PAGE_H - BOTTOM && r.needH <= fullRoom){ newPage(); tableHead(); }
        while(li < left.length){
          var room = PAGE_H - BOTTOM - y - 2 * pad, used = 0, l0 = li;
          while(li < left.length && used + left[li].h <= room){ used += left[li].h; li++; }
          if(li === l0){ if(room < 20){ newPage(); tableHead(); continue; } used += left[li].h; li++; }
          var pill = first ? r.res.length * mm(ST.res.lh) + 2.2 : 0;
          var rh = Math.max(used, pill, mm(ST.body.lh)) + 2 * pad;
          stroke(doc, C.LINE, 0.25); doc.rect(MX, y, W1, rh, 'S'); doc.rect(MX + W1, y, W2, rh, 'S'); edge(y, rh);
          var ly = y + pad; for(var a = l0; a < li; a++){ left[a].draw(MX + 3.5, ly); ly += left[a].h; }
          if(first){
            var py = y + (rh - pill) / 2, vide = r.res.join('') === '—';
            if(!vide) box(MX + W1 + 2.2, py, W2 - 4.4, pill, 2.4, C.MINT);
            r.res.forEach(function(t, i){ txt(t, MX + W1 + W2 / 2, py + 3.3 + i * mm(ST.res.lh), 'PopB', 7.2, C.TEAL, { align: 'center' }); });
            first = false;
          }
          y += rh;
          if(li < left.length){ newPage(); tableHead(); }
        }
      });
    });

    // ---- RÉSUMÉ
    if(resumes.length){
      var atoms = [];
      resumes.forEach(function(it){
        atoms = atoms.concat(textAtoms(doc, it.consignes, ST.resume, CW - 24));
        if(it.images && it.images.length) atoms = atoms.concat(imageAtoms(doc, it.images, CW - 24, o.images));
      });
      var i0 = 0, suite = false;
      y += 4;
      while(i0 < atoms.length || !suite){
        var total = sum(atoms.slice(i0));
        if(y + Math.min(total + 25, 60) > PAGE_H - BOTTOM) newPage();
        var avail = PAGE_H - BOTTOM - y - 22, u = 0, i1 = i0;
        while(i1 < atoms.length && u + atoms[i1].h <= avail){ u += atoms[i1].h; i1++; }
        if(i1 === i0 && i0 < atoms.length){ u += atoms[i1].h; i1++; }
        var bh = u + 22;
        box(MX, y, CW, bh, 4, C.CREAM, C.GOLD, 0.45);
        txt('RÉSUMÉ', mid, y + 6, 'PopB', 11.5, C.BROWN, { align: 'center' });
        txt('à copier', mid, y + 10, 'PopI', 7.6, C.BROWN, { align: 'center' });
        box(MX + 5, y + 13, CW - 10, u + 5, 2.5, C.WHITE, C.LINE);
        var yy = y + 15.5; for(var k = i0; k < i1; k++){ atoms[k].draw(MX + 11, yy); yy += atoms[k].h; }
        y += bh; i0 = i1; suite = true;
        if(i0 < atoms.length) newPage();
      }
    }

    // ---- pied de page
    var n = doc.getNumberOfPages();
    for(var pg = 1; pg <= n; pg++){
      doc.setPage(pg);
      txt('Généré via FicheProBot · Page ' + pg, PAGE_W - MX, PAGE_H - 6, 'PopR', 6.6, C.GREY, { align: 'right' });
      fill(doc, C.TEAL); doc.rect(0, 294.7, PAGE_W, 2.3, 'F');
      fill(doc, C.GOLD); doc.rect(42, 294.7, 25.2, 2.3, 'F');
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

// Calcule l'EN-TÊTE FIXE de chaque (classe, matière) à partir des fiches prêtes (ready-data/*.js) :
// compétence disciplinaire (cd), compétences TV-CTD (ct), stratégies (st) = valeur la plus fréquente de la matière
// (un champ qui varie trop — moins du seuil — n'est pas copié et reste à saisir).
// Résultat : outils/header-defaults.json, à copier dans index.html (constante HEADER_DEFAULTS).
// Usage : node outils/build_header_defaults.js [seuil %, défaut 50]
const fs = require('fs');
const THRESH = Number(process.argv[2] || 50);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const normLabel = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
// matières de l'appli (SUBJECTS dans index.html) : libellé -> clé
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const SUBJECTS = {');
const block = html.slice(start, html.indexOf('\n};', start));
const labels = { 'EDUCATION PHYSIQUE ET SPORTIVE (EPS)': 'eps', 'EDUCATION SCIENTIFIQUE ET TECHNOLOGIQUE (EST)': 'est' };
for (const m of block.matchAll(/^\s{2}([A-Za-z0-9_]+):\s*\{\s*label:\s*'([^']+)'/gm)) labels[normLabel(m[2])] = m[1];
global.window = {};
const out = {}, report = [];
for (const cl of ['CM1', 'CM2']) {
  require('../ready-data/' + cl + '.js');
  const R = global.window.READY_FICHES_FULL[cl], by = {}, skipped = {};
  for (const mk of Object.keys(R)) for (const f of R[mk].fiches) {
    const h = f.header, lab = normLabel(h.matiere), after = lab.includes(':') ? normLabel(lab.split(':').pop()) : '';
    const sk = labels[lab] || labels[after];
    if (!sk) { skipped[h.matiere] = (skipped[h.matiere] || 0) + 1; continue; }
    (by[sk] = by[sk] || []).push({ cd: h.competenceDisciplinaire, ct: h.competencesTvCtd, st: h.strategies });
  }
  out[cl] = {};
  for (const s of Object.keys(by)) {
    const rs = by[s], rec = {}, line = { cl, s, n: rs.length };
    for (const k of ['cd', 'ct', 'st']) {
      const groups = new Map();
      rs.forEach(r => { const n = norm(r[k]); if (!n) return; const g = groups.get(n) || { text: String(r[k]).trim(), c: 0 }; g.c++; groups.set(n, g); });
      const best = [...groups.values()].sort((a, b) => b.c - a.c)[0];
      const share = best ? Math.round(100 * best.c / rs.length) : 0;
      line[k] = share;
      if (best && share >= THRESH) rec[k] = best.text;
    }
    out[cl][s] = rec; report.push(line);
  }
  console.log(cl, 'matières sans correspondance dans l\'appli :', JSON.stringify(skipped));
}
fs.writeFileSync('outils/header-defaults.json', JSON.stringify(out));
report.forEach(l => console.log(l.cl, l.s.padEnd(30), 'n=' + String(l.n).padStart(3), 'cd', l.cd + '%', 'ct', l.ct + '%', 'st', l.st + '%'));

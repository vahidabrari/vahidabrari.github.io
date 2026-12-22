// One set of blocks that rebuilds itself into eight objects as the page scrolls:
// 0 scales, 1 code braces, 2 neural network, 3 colonnade, 4 book, 5 globe, 6 chip, 7 gavel
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let strikeAt = -9;

// ---------- Ask: short answers written by hand, each tied to the section that proves it ----------
// say: text, where {1} marks a source; src: [label, section]; shape: what the blocks turn into; keys: words that lead here
const answers = [
  { q: 'What do you research?', shape: 2, keys: 'research study topic interest liability governance regulation act gdpr mica eu evaluate ai artificial', say: 'Who is responsible when an AI system causes harm, how legal AI should be tested, and what the EU AI Act still leaves open.{1} My latest paper compares civil liability for AI training data in the United States and Canada.{2}', src: [['Research', 'research'], ['Berlin, accepted 2026', 'publications']] },
  { q: 'Any real court cases?', shape: 7, keys: 'case cases court litigation federal experience work job clerk practice trial judge matters practical', say: 'Yes. More than 200 matters before the Federal Court of Canada as a law clerk,{1} and before that more than 750 litigation and debt-recovery matters for a banking group in Tehran.{2}', src: [['Law Clerk, 2026', 'experience'], ['Ayandeh Bank group, 2022', 'experience']] },
  { q: 'Can you build?', shape: 6, keys: 'build built product tech technology smart contract conta code project automation clio tool startup make innovation weighmycase weigh agents', say: 'I designed Conta, a smart-contract platform that came first in Iran and reached the top 10 of more than 8,000 ideas worldwide.{1} At my firm I introduced document automation in Clio.{2} Now I am building WeighMyCase, AI agents that prepare a dispute for court.{3}', src: [['Make It Bright, 2021', 'experience'], ['Law Clerk, 2026', 'experience'], ['WeighMyCase', 'building']] },
  { q: 'What is published?', shape: 4, keys: 'publish published paper papers article write writing author scholar conference blockchain book', say: 'Seven conference papers, published or accepted, in Berlin, Munich, London, Budapest, Izmir and Iran. They cover AI liability, smart contracts, arbitration and transport law.{1}', src: [['Publications', 'publications']] },
  { q: 'How did you get here?', shape: 5, keys: 'where from iran journey story live city move country america usa united states visa eb-1a eb1a green card larestan tehran rome geneva toronto vancouver los angeles who are you about background', say: 'From Larestan to Tehran, Geneva, Rome, Toronto, Vancouver and now Los Angeles.{1} USCIS classified me as an individual of extraordinary ability in law and technology in 2024.{2}', src: [['Journey', 'path'], ['Honors', 'honors']] },
  { shape: 4, keys: 'education degree university school llb bachelor law graduate sapienza study studied training certificate oxford harvard course', say: 'A Bachelor of Laws in Iran, then graduate study in Tehran and at Sapienza University of Rome.{1} Recent courses include AI, Justice, and the Rule of Law at Oxford and Contract Law at HarvardX.{2}', src: [['Journey', 'path'], ['Training', 'training']] },
  { shape: 5, keys: 'language languages speak english french persian farsi', say: 'Persian, English and French.{1}', src: [['Training and languages', 'training']] },
  { shape: 0, keys: 'award awards honor honors prize win won moot competition elite scholarship best', say: 'EB-1A in 2024, global top 10 at Make It Bright in 2021, first place in a national humanitarian-law moot court in 2020, and a merit scholarship in Rome.{1}', src: [['Honors', 'honors']] },
  { shape: 7, keys: 'contact email mail reach hire hiring available job write talk meet phone linkedin cv resume', say: 'Write to me by email. I am open to roles in law, legal technology and AI governance.{1}', src: [['Contact', 'contact']] }
];
const unknown = { shape: 0, say: 'I have no source for that, so I will not guess. Try one of the questions above, or write to me.{1}', src: [['Contact', 'contact']] };
let home = 0, askAt = () => { };
{
  const out = $('#answer'), typed = out.querySelector('.typed'), full = out.querySelector('.full'), src = out.querySelector('.src'), box = $('#ask input'); let run = 0;
  $('#qs').innerHTML = answers.filter(a => a.q).map(a => `<button type="button">${a.q}</button>`).join('');
  const show = a => {
    const id = ++run, parts = a.say.split(/(\{\d\})/), plain = a.say.replace(/\{\d\}/g, ''), t0 = performance.now(); full.textContent = plain + ' Sources: ' + a.src.map(x => x[0]).join(', '); out.classList.remove('done');
    src.innerHTML = a.src.map(([l, i], n) => `<a href="#${i}"><b>${n + 1}</b>${l}</a>`).join('');
    const draw = k => { let left = k, h = ''; for (const p of parts) { if (left <= 0) break; const m = p.match(/^\{(\d)\}$/); if (m) h += `<sup>${m[1]}</sup>`; else { h += p.slice(0, left); left -= p.length; } } typed.innerHTML = h; };
    if (still) draw(1e4); else { const step = now => { if (id != run) return; const k = Math.floor((now - t0) / 13); draw(k); if (k < plain.length + 1) requestAnimationFrame(step); else out.classList.add('done'); }; requestAnimationFrame(step); }
    if (still) out.classList.add('done'); askAt(a.shape); if (a.shape == 7) strikeAt = performance.now() / 1000 + 1.7;
  };
  const words = t => t.toLowerCase().replace(/[^a-z0-9\- ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !/^(what|do|does|did|you|your|is|the|an?|of|in|to|how|have|has|he|his|him|can|on|for|and|me|my|are|which|when|why|with|any|tell|about)$/.test(w));
  const find = t => { const w = words(t); let best = null, top = 0; for (const a of answers) { const k = a.keys.split(' '), n = w.reduce((x, y) => x + (k.includes(y) ? 2 : k.some(z => z.length > 3 && y.length > 3 && (z.startsWith(y) || y.startsWith(z))) ? 1 : 0), 0); if (n > top) { top = n; best = a; } } return best || (/\b(who|about)\b/i.test(t) && /\b(you|vahid|he)\b/i.test(t) ? answers[4] : unknown); };
  $$('#qs button').forEach((b, i) => b.onclick = () => { box.value = b.textContent; $$('#qs button').forEach(x => x.classList.toggle('on', x == b)); show(answers.filter(a => a.q)[i]); });
  $('#ask').onsubmit = e => { e.preventDefault(); if (!box.value.trim()) return; $$('#qs button').forEach(x => x.classList.toggle('on', x.textContent == box.value)); show(find(box.value)); };
}


// Copies the contact line shown on the page; works even where 3D does not
$('#copy').onclick = async e => {
  strikeAt = performance.now() / 1000;
  const b = e.currentTarget, label = b.dataset.label ||= b.textContent;
  try { await navigator.clipboard.writeText($('#contact .mail').textContent.trim()); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#contact .mail')); b.textContent = 'Selected, press copy'; }
  setTimeout(() => b.textContent = label, 2200);
};

const small = innerWidth < 900;
const N = small ? 8000 : 20000;
const TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- shape kit: every helper pushes [x,y,z,colour,size,part] ----------
// colours: 0 ivory, 1 amber (glows), 2 electric blue, 3 slate, 4 pale blue
const palette = ['#f4f2ec', '#ffab3a', '#2c58ff', '#47557f', '#8db2ff'];
let P = [];
const put = (x, y, z, c, s, part = 0) => P.push([x, y, z, c, s, part]);
const kit = h => ({
  disc(x, y, z, r, c, part) { for (let q = r; q > 0; q -= h) { const n = Math.max(1, Math.round(TAU * q / h)); for (let i = 0; i < n; i++) { const a = i / n * TAU; put(x + Math.cos(a) * q, y, z + Math.sin(a) * q, c, h * .8, part); } } },
  tube(x, y0, y1, z, r, c, part, ax = 'y') { const n = Math.max(5, Math.round(TAU * r / h)), m = Math.max(1, Math.round((y1 - y0) / h)); for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, t = mix(y0, y1, j / m), u = Math.cos(a) * r, v = Math.sin(a) * r; ax == 'y' ? put(x + u, t, z + v, c, h * .8, part) : put(t, x + u, z + v, c, h * .8, part); } },
  line(a, b, c, s = .8, gap = 1, part) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.max(1, Math.round(L / h / gap)); for (let i = 0; i <= m; i++) { const t = i / m; put(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), c, h * s, part); } },
  ball(x, y, z, r, c, part) { const n = Math.max(8, Math.round(4 * Math.PI * r * r / h / h)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996; put(x + Math.cos(a) * q * r, y + v * r, z + Math.sin(a) * q * r, c, h * .8, part); } },
  box(x0, x1, y0, y1, z0, z1, c, part) { const f = (a, b) => Math.max(1, Math.round((b - a) / h)), X = f(x0, x1), Y = f(y0, y1), Z = f(z0, z1); for (let i = 0; i <= X; i++) for (let j = 0; j <= Y; j++) for (let k = 0; k <= Z; k++) if (i == 0 || i == X || j == 0 || j == Y || k == 0 || k == Z) put(mix(x0, x1, i / X), mix(y0, y1, j / Y), mix(z0, z1, k / Z), c, h * .82, part); }
});

const cities = [['Larestan', 54.34, 27.68], ['Tehran', 51.39, 35.69], ['Geneva', 6.14, 46.2], ['Rome', 12.5, 41.9], ['Toronto', -79.38, 43.65], ['Vancouver', -123.12, 49.28], ['Los Angeles', -118.24, 34.05]];
const R = 2.75;
const onGlobe = (lon, lat, r = R) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)]; };

// the section sign, drawn from the browser's own serif and sampled to a grid
const glyph = (() => { const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.font = 'bold 58px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('§', S / 2, S / 2 + 2); const d = g.getImageData(0, 0, S, S).data; return (u, v) => { const x = Math.round(u * (S - 1)), y = Math.round((1 - v) * (S - 1)); return d[(y * S + x) * 4 + 3] > 110; }; })();

// a curly brace, sampled the same way from the page's own typeface
const brace = (() => { const S = 160, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.font = '500 150px "Courier New",Menlo,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('{', S / 2, S / 2); const d = g.getImageData(0, 0, S, S).data; let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 110) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return (u, v) => d[(Math.round(y1 - v * (y1 - y0)) * S + Math.round(x0 + u * (x1 - x0))) * 4 + 3] > 110; })();

const build = [
h => { // scales: law on one pan, code on the other
  const k = kit(h);
  k.tube(0, -3, -2.85, 0, 1.3, 2); k.disc(0, -2.8, 0, 1.3, 2); k.tube(0, -2.8, -2.6, 0, .8, 0); k.disc(0, -2.55, 0, .8, 0);
  k.tube(0, -2.5, 2, 0, .15, 0); k.ball(0, -.6, 0, .28, 0); k.ball(0, 2.62, 0, .3, 1);
  for (let x = -2.5; x <= 2.5; x += h * .9) for (let a = 0; a < 5; a++) put(x, 2.1 + .22 * Math.cos(x / 2.5 * Math.PI / 2) + Math.cos(a / 5 * TAU) * .09, Math.sin(a / 5 * TAU) * .09, 0, h * .8, 1);
  [[-2.5, 2], [2.5, 3]].forEach(([x, p]) => {
    k.ball(x, 2.1, 0, .16, 1, p);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; k.line([x, 2, 0], [x + Math.cos(a) * 1.12, -.55, Math.sin(a) * 1.12], 0, .5, .8, p); }
    for (let q = 1.12; q > 0; q -= h) { const n = Math.max(1, Math.round(TAU * q / h)); for (let i = 0; i < n; i++) { const a = i / n * TAU; put(x + Math.cos(a) * q, -.55 - .42 * (1 - (q / 1.12) ** 2), Math.sin(a) * q, 0, h * .82, p); } }
  });
  k.box(-3.08, -1.92, -.72, -.46, -.42, .42, 2, 2); k.box(-2.98, -2.02, -.42, -.22, -.36, .36, 0, 2); k.box(-3.02, -1.98, -.18, 0, -.4, .4, 4, 2);
  // a processor on the other pan
  k.box(1.98, 3.02, -.6, -.3, -.5, .5, 2, 3); k.box(2.22, 2.78, -.28, -.14, -.28, .28, 1, 3); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const t = -.42 + i * .168; k.line([2.5 + t, -.45, e * .52], [2.5 + t, -.45, e * .72], 0, .7, 1, 3); k.line([2.5 + e * .54, -.45, t], [2.5 + e * .74, -.45, t], 0, .7, 1, 3); }
},
h => { // a pair of code braces; the person stands between them
  for (const e of [-1, 1]) for (let x = 0; x <= 1.5; x += h) for (let y = 0; y <= 6.3; y += h) if (brace(x / 1.5, y / 6.3)) for (let z = 0; z < .62; z += h) { const rim = z < h * .5 || z > .62 - h * 1.1; if (rim || !brace(Math.min(1, x / 1.5 + h / 1.5), y / 6.3) || !brace(Math.max(0, x / 1.5 - h / 1.5), y / 6.3) || !brace(x / 1.5, Math.min(1, (y + h) / 6.3)) || !brace(x / 1.5, Math.max(0, (y - h) / 6.3))) put(e * (3.45 - x), y - 3.15, z - .3, e < 0 ? 0 : 2, h * .94); }
},
h => { // network
  const k = kit(h), L = [5, 7, 7, 4].map((n, l) => [...Array(n)].map((_, i) => [-3.1 + l * 2.07, (i - (n - 1) / 2) * (n > 5 ? .92 : 1.15), Math.sin(i * 2.1 + l) * 1.1]));
  L.flat().forEach((p, i) => k.ball(...p, .25, i % 5 == 2 ? 1 : i % 3 ? 0 : 4));
  for (let l = 0; l < 3; l++) L[l].forEach((a, i) => L[l + 1].forEach((b, j) => { if ((i * 3 + j * 5 + l) % 5 < 3) k.line(a, b, 3, .42, 1.15); }));
},
h => { // a colonnade, walked through along z
  h *= 2; const k = kit(h);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const x = s * 2.9, z = 1 - i * 4.4; k.tube(x, -2.5, 2.3, z, .46, 0); for (const y of [-2.75, 2.55]) { const n = Math.round(1.5 / h); for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) if (!a || !b || a == n || b == n) put(x - .75 + a / n * 1.5, y, z - .75 + b / n * 1.5, i % 2 ? 2 : 3, h * .9); } }
  for (const s of [-1, 1]) for (const y of [2.95, 3.25]) for (let z = 2; z > -40; z -= h) put(s * 2.9, y, z, y > 3 ? 2 : 0, h * .85);
  for (let x = -4.2; x <= 4.2; x += h * 2) for (let z = 3; z > -41; z -= h * 2) put(x, -3, z, Math.abs(x) < h ? 1 : (Math.round(x / h / 2) + Math.round(z / h / 2)) % 4 ? 3 : 2, h * (Math.abs(x) < h ? .3 : .7));
  for (let i = 0; i < 10; i++) for (let x = -2.9; x <= 2.9; x += h) for (const y of [3.5, 3.5 + h]) put(x, y, 1 - i * 4.4, y > 3.5 && i % 2 ? 1 : 0, h * .88);
  for (let u = 0; u < 1; u += .035) for (let v = 0; v < 1; v += .035) if (glyph(u, v)) put((u - .5) * 6, (v - .5) * 6, -42, 1, .2);
},
h => { // open book, pages lifting
  const k = kit(h), top = x => .5 * Math.sin(Math.min(1, Math.abs(x) / 2.9) * Math.PI * .92) + .12;
  for (let x = -3; x <= 3; x += h) { let r = 0; for (let z = -2; z <= 2; z += h, r++) { const a = Math.abs(x), txt = r % 3 == 1 && a > .4 && a < 2.55 && Math.abs(z) < 1.75 && !(r % 12 == 10 && a > 1.5); put(x, top(x) + (txt ? h * .25 : 0), z, txt ? (r % 12 == 4 && x > 0 ? 1 : 2) : 0, h * .84); } }
  for (let x = -3; x <= 3; x += h) for (const z of [-2, 2]) for (let y = 0; y < top(x); y += h) put(x, y, z, 0, h * .7);
  for (let x = -3.2; x <= 3.2; x += h) for (let z = -2.2; z <= 2.2; z += h) if (Math.abs(x) > 2.95 || Math.abs(z) > 1.95) put(x, -.12, z, 4, h * .9);
  for (const a0 of [.75, 1.35, 2.1]) for (let q = .1; q <= 2.8; q += h) for (let z = -1.9; z <= 1.9; z += h) { const a = a0 + Math.sin(q / 2.8 * 2.6) * .28; put(Math.cos(a) * q, .15 + Math.sin(a) * q, z, 0, h * .55); }
},
h => { // globe
  const L = window.LAND || [], step = small ? 2 : 1;
  for (let i = 0; i < L.length; i += 2 * step) put(...onGlobe(L[i] / 100, L[i + 1] / 100), 0, small ? .095 : .078);
  const n = small ? 900 : 2600; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996; put(Math.cos(a) * q * R, v * R, Math.sin(a) * q * R, 3, .034); }
  cities.forEach((c, i) => { for (let r = 0; r < 5; r++) put(...onGlobe(c[1], c[2], R + r * .06), 1, .085); if (!i) return; const A = onGlobe(cities[i - 1][1], cities[i - 1][2], 1), B = onGlobe(c[1], c[2], 1), d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1)), m = Math.round(d * R / .06); for (let j = 1; j < m; j++) { const t = j / m, s0 = Math.sin((1 - t) * d) / Math.sin(d), s1 = Math.sin(t * d) / Math.sin(d), r = R * (1 + .045 + Math.sin(t * Math.PI) * d * .22); put((A[0] * s0 + B[0] * s1) * r, (A[1] * s0 + B[1] * s1) * r, (A[2] * s0 + B[2] * s1) * r, 1, .045); } });
},
h => { // chip with the section sign on its die
  const k = kit(h), D = 1.5;
  for (let x = -3.3; x <= 3.31; x += h * 2.2) for (let y = -3.3; y <= 3.31; y += h * 2.2) if (Math.abs(x) > D || Math.abs(y) > D) put(x, y, -.1, 3, h * .6);
  for (let x = -D; x <= D; x += h) for (let y = -D; y <= D; y += h) { const g = glyph((x / D + 1) / 2, (y / D + 1) / 2); put(x, y, g ? .62 : .45, g ? 1 : 2, h * .88); }
  for (let z = 0; z < .45; z += h) for (let t = -D; t <= D; t += h) { put(t, D, z, 2, h * .88); put(t, -D, z, 2, h * .88); put(D, t, z, 2, h * .88); put(-D, t, z, 2, h * .88); }
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const a = s * Math.PI / 2, c = Math.cos(a), d = Math.sin(a), rot = (x, y) => [x * c - y * d, x * d + y * c, .02], t = (i - 4) * .33, e = (i - 4) * .7, b = 2.05 + (4 - Math.abs(i - 4)) * .05; k.line(rot(D + .05, t), rot(b, t), 0, 1); k.line(rot(b, t), rot(b + Math.abs(e - t) * .55, e), 0, .5); k.line(rot(b + Math.abs(e - t) * .55, e), rot(3.35, e), 0, .5); const v = rot(3.4, e); k.box(v[0] - .09, v[0] + .09, v[1] - .09, v[1] + .09, 0, .1, i % 3 == 1 ? 1 : 0); }
},
h => { // gavel
  const k = kit(h), X = -1.1;
  k.tube(X, -.85, .85, 0, .68, 2, 1); for (const s of [-1, 1]) { k.tube(X, Math.min(s * .85, s * 1.1), Math.max(s * .85, s * 1.1), 0, .8, 0, 1); k.disc(X, s * 1.12, 0, .8, 0, 1); k.disc(X, s * .84, 0, .8, 0, 1); }
  k.tube(X, -.07, .07, 0, .72, 1, 1);
  k.tube(0, X + .7, 3.1, 0, .16, 0, 1, 'x'); k.tube(0, 2.5, 3.2, 0, .23, 2, 1, 'x'); k.ball(3.3, 0, 0, .27, 0, 1);
  k.tube(X, -1.75, -1.25, 0, 1.35, 2); for (let x = -1.35; x <= 1.35; x += h) for (let z = -1.35; z <= 1.35; z += h) if (Math.hypot(x, z) < 1.33) put(X + x, -1.2, z, Math.abs(Math.hypot(x, z) - .8) < h ? 1 : 0, h * .86); k.tube(X, -1.98, -1.8, 0, 1.6, 0);
  for (let r = 1.9; r < 5; r += h * 2) { const n = Math.round(TAU * r / h / 1.6); for (let i = 0; i < n; i++) put(X + Math.cos(i / n * TAU) * r, -2.05, Math.sin(i / n * TAU) * r, 3, h * .7, 2); }
}];

// find the finest grid that fits the block budget, then fill the rest with drifting dust
const shapes = build.map((f, s) => {
  let h = small ? .092 : .062;
  do { P = []; f(h); h *= 1.05; } while (P.length > N * .97 && h < .4);
  if (P.length > N) P.length = N; const lit = P.length;
  while (P.length < N) { const a = rnd() * TAU, r = 3.5 + rnd() * 5; put(Math.cos(a) * r, (rnd() - .5) * 9, s == 3 ? -rnd() * 40 : -2.5 - rnd() * 7, rnd() < .1 ? 1 : 3, P.length - lit < (small ? 260 : 620) ? .016 + rnd() * .03 : .0004); }
  P.sort((a, b) => a[1] + a[0] * .5 - b[1] - b[0] * .5);
  const pos = new Float32Array(N * 4), part = new Float32Array(N);
  P.forEach((p, i) => { pos[i * 4] = p[0]; pos[i * 4 + 1] = p[1]; pos[i * 4 + 2] = p[2]; pos[i * 4 + 3] = p[3] + Math.min(.95, p[4]); part[i] = p[5] || 0; });
  return { pos, part };
});

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { }
if (renderer) {
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .3, 90), group = new THREE.Group(); scene.add(group);
  const box = new THREE.BoxGeometry(1, 1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = box.index; geo.setAttribute('position', box.attributes.position); geo.setAttribute('normal', box.attributes.normal); geo.instanceCount = N;
  shapes.forEach(s => { s.a = new THREE.InstancedBufferAttribute(s.pos, 4); s.p = new THREE.InstancedBufferAttribute(s.part, 1); });
  const r4 = new Float32Array(N * 4); for (let i = 0; i < r4.length; i++) r4[i] = rnd(); geo.setAttribute('aR', new THREE.InstancedBufferAttribute(r4, 4));
  const U = { uC: { value: palette.map(c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); }) }, uF: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uT: { value: 0 }, uTilt: { value: 0 }, uUp: { value: .5 }, uWave: { value: 9 }, uPtr: { value: new THREE.Vector2(99, 99) }, uFog: { value: new THREE.Vector2(14, 34) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
attribute vec4 aA,aB,aR; attribute float aPA,aPB;
uniform float uF,uA,uB,uT,uTilt,uUp,uWave; uniform vec2 uPtr,uFog; uniform vec3 uC[5];
varying vec3 vN,vC,vL; varying mat3 vM; varying float vG,vFog,vK,vS; varying vec3 vV;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 act(vec3 p,float part,float sh){
  if(sh<.5&&part>.5){vec2 v=vec2(0.,2.1);
    if(part<1.5)p.xy=rot(p.xy-v,uTilt)+v; else {vec2 e=vec2(part<2.5?-2.5:2.5,0.);p.xy+=rot(e,uTilt)-e;}}
  if(sh>6.5){ if(part>.5&&part<1.5){vec2 v=vec2(3.3,0.);p.xy=rot(p.xy-v,-uUp)+v;}
    else if(part>1.5){float d=length(p.xz-vec2(-1.1,0.))-1.6-uWave*4.; p.y+=.55*exp(-d*d*5.)*exp(-uWave*1.4);} }
  return p;}
vec3 col(float c){return uC[int(c+.5)];}
void main(){
  float st=aR.x*.42, t=smoothstep(st,st+.58,uF), k=sin(t*3.14159);
  vec3 a=act(aA.xyz,aPA,uA), b=act(aB.xyz,aPB,uB), p=mix(a,b,t);
  p+=(aR.yzw-.5)*k*5.; p.xz=rot(p.xz,k*(aR.y-.3)*1.6);
  float s=mix(fract(aA.w),fract(aB.w),t)*(1.+k*.35);
  float ca=floor(aA.w),cb=floor(aB.w); vC=mix(col(ca),col(cb),t);
  float g=mix(ca==1.?1.:ca>3.5?.15:0.,cb==1.?1.:cb>3.5?.15:0.,t);
  float net=(uA==2.?1.-t:0.)+(uB==2.?t:0.);
  if(net>.0){float w=fract(p.x*.16-uT*.28+aR.y*.06); float pulse=smoothstep(.9,1.,w)*net*((ca==3.||cb==3.)?1.:.25); vC=mix(vC,vec3(1.,.78,.42),pulse); g=max(g,pulse); s*=1.+pulse*.9;}
  float an=k*(4.+aR.z*6.); vec3 q=position*s,n=normal;
  q.xy=rot(q.xy,an);q.yz=rot(q.yz,an*.7);n.xy=rot(n.xy,an);n.yz=rot(n.yz,an*.7);
  vec4 c=modelViewMatrix*vec4(p,1.);
  vec2 d=c.xy/(-c.z)-uPtr; float f=exp(-dot(d,d)*260.); c.xyz+=vec3(normalize(d+1e-4)*f*.38,f*.7);
  float near=smoothstep(.8,3.2,-c.z);
  vec4 v=c+modelViewMatrix*vec4(q*near,0.);
  vN=normalize(normalMatrix*n); vL=position; vM=normalMatrix; vK=k; vS=s; vV=v.xyz; vG=g; vFog=smoothstep(uFog.x,uFog.y,-c.z);
  gl_Position=projectionMatrix*v;}`, fragmentShader: `
varying vec3 vN,vC,vL,vV; varying mat3 vM; varying float vG,vFog,vK,vS;
void main(){
  vec3 edge=sign(vL)*smoothstep(.3,.5,abs(vL)); vec3 n=normalize(normalize(vN)+vM*edge*.75*(1.-vK)*smoothstep(.02,.06,vS)), e=normalize(-vV);
  vec3 L=normalize(vec3(.45,.75,.6)), hv=normalize(L+e); float key=max(dot(n,L),0.), rim=max(dot(n,normalize(vec3(-.85,-.1,.25))),0.), sp=pow(max(dot(n,hv),0.),48.), fr=pow(1.-max(dot(n,e),0.),3.);
  vec3 c=vC*(.16+.92*key)+vec3(.16,.34,1.)*rim*.42+vec3(.75,.85,1.)*(sp*.5+fr*.16);
  c=mix(c,vC*(.8+.4*key)+vec3(1.,.9,.7)*sp*.4,vG);
  gl_FragColor=vec4(mix(c,vec3(.03,.05,.13),vFog*(1.-vG)),1.); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.93,.82),vFog*vG*.8);}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);
  const core = new THREE.Mesh(new THREE.SphereGeometry(R - .06, 48, 32), new THREE.MeshBasicMaterial({ color: 0x070b1c })); group.add(core);

  $('#cities').innerHTML = cities.map(c => `<span>${c[0]}</span>`).join('');
  const tags = $$('#cities span'), stops = $$('.stops li'), secs = $$('section'), me = $('#me'), sl = $('#sl'), sr = $('#sr');
  const starts = [1, 2, 3, 4, 5, 6, 7].map(k => secs.find(s => +s.dataset.s == k));
  // pose of each object: tilt x, turn y, lift y, side (1 = right of the text), scale
  const pose = [[.1, -.35, 0, 1, .85], [0, 0, -.1, 1, .8], [.05, .25, 0, 1, .92], [0, 0, 0, 1, 1], [.85, -.3, -.6, -1, .8], [0, 0, 0, 1, .95], [-.5, .42, 0, -1, .76], [.22, -.38, .1, 1, .84]];
  let W, H, wide, prog = 0, turn = 0, walk = 0, seg = -1, ptr = { x: 0, y: 0, on: 0 }, sm = { x: 0, y: 0 }, slow = 0, last = 0, struck = false, hop = null, spin = 0, spinV = 0, grab = null;
  askAt = n => { const from = hop ? (hop.f > .5 ? hop.to : hop.from) : home; if (from != n && prog < .3) hop = { from, to: n, f: 0 }; };
  // take hold of the object and turn it
  addEventListener('pointerdown', e => { if (e.pointerType != 'mouse' || e.button || e.target.closest('a,button,input,p,h1,h2,h3,li,dialog,img,header,.col')) return; grab = e.clientX; e.preventDefault(); document.body.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (grab === null) return; spinV = (e.clientX - grab) * .0075; spin += spinV; grab = e.clientX; });
  addEventListener('pointerup', () => { grab = null; document.body.style.cursor = ''; });
  const size = () => { W = innerWidth; H = innerHeight; wide = W > 900; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; };
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { if (e.pointerType == 'touch') return; ptr = { x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2, on: 1 }; });
  document.documentElement.addEventListener('pointerleave', () => ptr.on = 0);
  const through = el => { const r = el.getBoundingClientRect(); return clamp((H * .45 - r.top) / Math.max(1, r.height - H * .35)); };
  const v3 = new THREE.Vector3();

  const frame = ms => {
    requestAnimationFrame(frame);
    const now = ms / 1000, dt = Math.min(.1, now - last || .016); last = now;
    if (dt > .034) { if (++slow == 50 && dpr > 1) { dpr = 1; size(); } } else slow = Math.max(0, slow - 1);
    const ease = still ? 1 : 1 - Math.exp(-dt * 7), T = still ? 0 : now;

    let goal = 0; for (const s of starts) goal += smooth((H * .98 - s.getBoundingClientRect().top) / (H * .72));
    if (still) goal = Math.round(goal);
    prog = mix(prog, goal, ease); if (Math.abs(prog - goal) < 5e-4) prog = goal;
    // on the first screen the blocks can also turn into the object of the current answer
    if (prog > 1.02 && (home || hop)) { home = 0; hop = null; }
    if (hop) { hop.f = still ? 1 : Math.min(1, hop.f + dt / 1.25); if (hop.f >= 1 || prog > .02) { home = hop.to; hop = null; } }
    const at0 = prog < 1, i = Math.min(6, Math.floor(prog)), ia = hop ? hop.from : at0 ? home : i, ib = hop ? hop.to : at0 ? 1 : i + 1, f = hop ? hop.f : prog - i, w = k => (ia == k ? 1 - f : 0) + (ib == k ? f : 0);
    if (ia + ib * 10 != seg) { seg = ia + ib * 10; geo.setAttribute('aA', shapes[ia].a); geo.setAttribute('aB', shapes[ib].a); geo.setAttribute('aPA', shapes[ia].p); geo.setAttribute('aPB', shapes[ib].p); U.uA.value = ia; U.uB.value = ib; }
    U.uF.value = f; U.uT.value = T;
    sm.x = mix(sm.x, ptr.x * ptr.on, ease * .5); sm.y = mix(sm.y, ptr.y * ptr.on, ease * .5);

    // scales tip toward the pointer
    U.uTilt.value = Math.sin(T * .9) * .06 - sm.x * .2;
    // gavel falls when its section arrives, and again on the copy button
    if (prog > 6.93 && !struck) { struck = true; strikeAt = performance.now() / 1000 + .25; } if (prog < 6.5) struck = false;
    const q = performance.now() / 1000 - strikeAt; let up = .5 + Math.sin(T * 1.2) * .03;
    if (!still && q > 0 && q < 1.5) up = q < .16 ? .5 * (1 - (q / .16) ** 2) : q < .42 ? .02 : .5 * smooth((q - .42) / 1.05);
    U.uUp.value = up; U.uWave.value = q > .16 && !still ? q - .16 : 9;

    const right = p => at0 ? [p[0], p[1], p[2], 1, p[4]] : p, A = right(pose[ia]), B = right(pose[ib]), e = smooth(f), po = A.map((a, j) => mix(a, B[j], e));
    const hall = w(3), gl = w(5), D = Math.PI / 180;
    walk = mix(walk, through(starts[2]), ease); 
    // the globe follows whichever stop is being read
    const line = H * (wide ? .5 : .74), tops = stops.map(s => s.getBoundingClientRect().top); let go = 0; for (let n = 0; n < 6; n++) go += clamp((line - tops[n + 1]) / (H * .22) + 1);
    if (at0) go = still ? 0 : 3 - 3 * Math.cos(T * .22);
    turn = mix(turn, go, ease);
    if (grab === null) { spinV *= Math.exp(-dt * 2.2); spin += spinV * dt * 60 * .5; spin = mix(spin, Math.round(spin / TAU) * TAU, 1 - Math.exp(-dt * .7)); }
    const at = turn, n0 = Math.min(5, Math.floor(at)), ct = smooth(at - n0), lon = mix(cities[n0][1], cities[n0 + 1][1], ct), lat = mix(cities[n0][2], cities[n0 + 1][2], ct);
    const sway = still ? 0 : Math.sin(T * .35) * .16;
    group.rotation.set(mix(po[0], lat * D * .8, smooth(gl)) - sm.y * .1 * (1 - hall), mix(po[1] + (sway + sm.x * .16) * (1 - hall), -lon * D, smooth(gl)), 0);
    group.rotation.y += spin * (1 - hall);
    group.position.set(-sm.x * hall * .5, po[2] + (still ? 0 : Math.sin(T * .7) * .07) * (1 - hall), hall * mix(-9, 32, walk));
    group.scale.setScalar(po[4]);
    core.visible = gl > .55; core.scale.setScalar(Math.max(.001, smooth((gl - .55) / .45)));

    const fit = Math.max(wide ? 11.2 : 15, (wide ? 6.4 : 3.75) / (.3153 * cam.aspect)), dist = mix(fit, 11, hall);
    cam.position.set(0, 0, dist); U.uFog.value.set(dist + mix(2, 4, hall), dist + mix(13, 34, hall));
    const ox = wide ? -.225 * po[3] * W : 0, oy = wide ? 0 : H * .2, tan = .3153; cam.setViewOffset(W, H, ox, oy, W, H);
    U.uPtr.value.set(ptr.on ? (ptr.x * W / 2 + ox) / (H / 2) * tan : 99, ptr.on ? (ptr.y * H / 2 - oy) / (H / 2) * tan : 99);
    sl.style.opacity = clamp(.5 + po[3] / 2); sr.style.opacity = clamp(.5 - po[3] / 2);
    if (wide && !still) me.style.transform = `translate3d(${sm.x * -16}px,${sm.y * 8}px,0)`;

    const now5 = Math.round(at); stops.forEach((s, n) => s.classList.toggle('on', n <= now5));
    group.updateMatrixWorld(); cam.updateMatrixWorld();
    tags.forEach((t, n) => {
      v3.set(...onGlobe(cities[n][1], cities[n][2], R * 1.12)).applyMatrix4(group.matrixWorld); const front = v3.z > (n == now5 ? .3 : 1.3);
      v3.project(cam); const show = gl > .92 && front && (n == now5 || Math.abs(n - now5) == 1 && !(n + now5 == 1) && !(n + now5 == 5));
      t.style.opacity = show ? 1 : 0; t.className = n == now5 ? 'on' : '';
      if (show) t.style.transform = `translate(${(v3.x * .5 + .5) * W + 10}px,${(.5 - v3.y * .5) * H - 30}px)`;
    });
    renderer.render(scene, cam);
  };
  requestAnimationFrame(frame);
}

// Documents: arrows move the row, a click opens the page full size
{
  const row = $('#shelf'), box = $('#view'), img = box.querySelector('img'), cap = box.querySelector('p');
  const go = d => row.scrollBy({ left: d * (row.firstElementChild.offsetWidth + 20), behavior: still ? 'auto' : 'smooth' });
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
  row.onkeydown = e => { if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') { e.preventDefault(); go(e.key == 'ArrowRight' ? 1 : -1); } };
  row.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = b.querySelector('img'); img.src = i.src; img.alt = i.alt; cap.textContent = b.querySelector('h3').textContent; box.showModal(); };
  box.onclick = e => { if (e.target != img) box.close(); };
}

// Training cards lean toward the pointer
if (!still && matchMedia('(hover:hover)').matches) $$('.certs li').forEach(c => {
  c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${((e.clientY - r.top) / r.height - .5) * -14}deg)`; };
  c.onpointerleave = () => c.style.transform = '';
});
}

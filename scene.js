// One set of blocks that rebuilds itself into nine objects as the page scrolls:
// 0 Simurgh with the scales, 1 shamseh rosette, 2 network of stars, 3 arcade, 4 Cyrus Cylinder, 5 globe, 6 star chip, 7 the nine colours, 8 gavel
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let strikeAt = -9;

// Copies the contact line shown on the page; works even where 3D does not
$('#copy').onclick = async e => {
  strikeAt = performance.now() / 1000;
  const b = e.currentTarget, label = b.dataset.label ||= b.textContent;
  try { await navigator.clipboard.writeText($('#contact .mail').textContent.trim()); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#contact .mail')); b.textContent = 'Selected, press copy'; }
  setTimeout(() => b.textContent = label, 2200);
};

// Introduction: each legal sentence is rewritten, letter by letter, into the code below it
if (!still && window.IntersectionObserver) {
  const seen = new IntersectionObserver(es => es.forEach(({ isIntersecting, target: c }) => {
    if (!isIntersecting) return; seen.unobserve(c);
    const end = c.textContent, from = c.previousElementSibling.textContent, t0 = performance.now(), marks = '01{}();=<>§'; c.setAttribute('aria-label', end);
    const step = now => { const k = (now - t0) / 1500 * (end.length + 12); let o = ''; for (let i = 0; i < end.length; i++) o += i < k - 12 ? end[i] : i < k ? marks[Math.floor(Math.random() * marks.length)] : from[i] || ' '; c.textContent = o; if (k < end.length + 12) requestAnimationFrame(step); else c.textContent = end; };
    requestAnimationFrame(step);
  }), { rootMargin: '0px 0px -28% 0px' });
  $$('.gap code').forEach(c => seen.observe(c));
}

const small = innerWidth < 900;
const N = small ? 7000 : 14000;
const TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- shape kit: every helper pushes [x,y,z,colour,size,part] ----------
// colours: 0 white, 1 saffron (glows), 2 lapis, 3 dusk; then the Persian tile colours
// 4 Persian green, 5 plum, 6 medium Persian blue, 7 Persian blue, 8 indigo, 9 pink, 10 rose, 11 orange, 12 red, 13 land
const palette = ['#f8f5f0', '#ffa63d', '#2450d8', '#5b6fb4', '#00b8a3', '#8d2430', '#0a86d1', '#3f5fe0', '#6a4fd0', '#ee3a95', '#f08bbb', '#e89a58', '#d8282e', '#7488c8'];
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

// the eight-fold rosette of Iranian girih tilework: polygons in the first position, then turned
const turn4 = (p, k) => p.map(([x, y]) => k == 0 ? [x, y] : k == 1 ? [y, -x] : k == 2 ? [-x, -y] : [-y, x]);
const kite = [[-43, 139], [0, 157], [43, 139], [43, 111], [0, 83]], corner = [[58, 58], [58, 130], [100, 126], [126, 100], [130, 58]];
const tri = [[43, 65], [43, 94], [14, 65]], tri2 = tri.map(([x, y]) => [-x, y]);
const star = [...Array(16)].map((_, i) => { const a = i * Math.PI / 8, q = i % 2 ? 46.5 : 60.5; return [Math.sin(a) * q, Math.cos(a) * q]; });
const tiles = [[star, 4]]; [5, 6, 7, 8, 9, 10, 11, 12].forEach((c, i) => tiles.push([turn4(i % 2 ? corner : kite, i >> 1), c]));
for (let i = 0; i < 4; i++) tiles.push([turn4(tri, i), 1], [turn4(tri2, i), 1]);
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y != p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const edge = (p, x, y) => { let m = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); }); return m; };

const build = [
h => { // Simurgh, wings beating, holding the scales: law on one pan, code on the other
  const k = kit(h), f = h * .86;
  // body with feather scales, neck, head, beak, crest
  const skin = (y, a) => [4, 6, 4, 2][(Math.round(y / h / 1.6) + (Math.round(a / TAU * 10) % 2 ? 1 : 0) + 400) % 4];
  for (let y = -.75; y <= .95; y += h) { const q = .52 * Math.sqrt(Math.max(0, 1 - ((y - .05) / .92) ** 2)), n = Math.max(3, Math.round(TAU * q / h)); for (let i = 0; i < n; i++) { const a = i / n * TAU; put(Math.cos(a) * q, y, Math.sin(a) * q, skin(y, a), f); } }
  const nx = t => -Math.sin(t * 2.2) * .34;
  for (let t = 0; t <= 1; t += h / 1.25) { const q = mix(.36, .19, t), n = Math.round(TAU * q / h), y = .68 + t * 1.2; for (let i = 0; i < n; i++) { const a = i / n * TAU; put(nx(t) + Math.cos(a) * q, y, .12 + t * .2 + Math.sin(a) * q, t < .12 || t > .9 ? 1 : skin(y, a), f); } }
  k.ball(-.36, 2.06, .32, .3, 0);
  for (const [q, c] of [[.1, 1], [.05, 5]]) for (let i = 0; i < 9; i++) put(-.44 + Math.cos(i * TAU / 9) * q, 2.12 + Math.sin(i * TAU / 9) * q, .62 + (c == 5 ? .03 : 0), c, f * .8);
  for (let t = 0; t <= 1; t += .055) { const q = .17 * Math.pow(1 - t, .8); for (let i = 0; i < 9; i++) put(-.6 - t * .5, 2.03 - t * t * .3 + Math.sin(i * TAU / 9) * q, .34 + Math.cos(i * TAU / 9) * q, 1, f * .9); }
  for (let c = 0; c < 5; c++) for (let t = 0; t <= 1; t += h / 1.2) { const a = 1.75 - c * .42 - t * .55, q = .25 + t * (.95 - c * .05); put(-.34 + Math.cos(a) * q, 2.08 + Math.sin(a) * q, .28 - t * .2, t > .84 ? 1 : [9, 4, 12, 7, 11][c], f * (t > .84 ? 1.7 : .85)); }
  // wings: arm, flight feathers, two rows of coverts
  for (const e of [-1, 1]) {
    const arm = u => [.34 + u * 1.75, .62 + Math.sin(u * 2.3) * .95, -.12 - u * .2];
    for (let u = 0; u <= 1; u += h / 2.4) { const [x, y, z] = arm(u); for (let i = 0; i < 6; i++) put(e * x, y + Math.cos(i * TAU / 6) * .1, z + Math.sin(i * TAU / 6) * .1, 1, f, 4); }
    const row = (n, len, wid, dz, tint) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), [x, y, z] = arm(u), a = mix(-1.5, .62, Math.pow(u, 1.25)), L = len(u); for (let q = 0; q <= L; q += h) { const t = q / L, w = wid * Math.sqrt(Math.max(0, Math.min(1, (1 - t) * 3.2))) * mix(.75, 1, t), b = a - t * t * .22; for (let v = -w; v <= w + .001; v += h) put(e * (x + Math.cos(b) * q - Math.sin(b) * v), y + Math.sin(b) * q + Math.cos(b) * v, z + dz + i * .012, tint(t, Math.abs(v) < h * .5, i), f, 4); } } };
    row(13, u => mix(1.05, 2.15, Math.sin(u * 1.75)), .17, 0, (t, mid, i) => t > .88 ? 1 : mid ? 0 : t > .62 ? 4 : i % 2 ? 2 : 6);
    row(10, u => mix(.6, 1.05, u), .15, .1, (t, mid, i) => t > .8 ? 0 : mid ? 1 : i % 2 ? 9 : 12);
    row(8, u => mix(.35, .55, u), .13, .19, (t, mid, i) => t > .72 ? 1 : i % 2 ? 4 : 11);
  }
  // tail plumes ending in eyes
  for (let c = -3; c <= 3; c++) { const X = c * .82, Y = -3.25 + Math.abs(c) * .34; let x, y; for (let t = 0; t <= 1; t += h / 3.1) { x = X * Math.pow(t, 1.35) + Math.sin(t * 5) * .1 * Math.sign(c); y = mix(-.6, Y, t); for (let v = -1; v <= 1; v++) if (!v || t > .12) put(x + v * h * (1 + t * .7), y - Math.abs(v) * h * .7, -.45 - t * .25, v ? (c % 2 ? 7 : 8) : 0, f * .8, 5); } for (let q = .22; q > 0; q -= h) for (let i = 0, n = Math.max(1, Math.round(TAU * q / h)); i < n; i++) put(x + Math.cos(i / n * TAU) * q, y - .1 + Math.sin(i / n * TAU) * q * 1.25, -.68, q > .16 ? 1 : q > .08 ? 4 : 5, f, 5); }
  // talons and scales
  for (const e of [-1, 1]) { k.line([e * .2, -.65, .15], [e * .16, -1.05, .5], 1, 1); k.line([e * .16, -1.05, .5], [e * .32, -1.12, .72], 1, .8); k.line([e * .16, -1.05, .5], [e * .03, -1.12, .74], 1, .8); }
  for (let x = -1.3; x <= 1.3; x += h * .8) for (let i = 0; i < 4; i++) put(x, -1.15 + Math.cos(i * TAU / 4) * .05, .62 + Math.sin(i * TAU / 4) * .05, 0, f, 1);
  [[-1.3, 2], [1.3, 3]].forEach(([x, p]) => { k.ball(x, -1.15, .62, .1, 1, p); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; k.line([x, -1.2, .62], [x + Math.cos(a) * .58, -2.1, .62 + Math.sin(a) * .58], 0, .5, .8, p); } for (let q = .6; q > 0; q -= h) for (let i = 0, n = Math.max(1, Math.round(TAU * q / h)); i < n; i++) put(x + Math.cos(i / n * TAU) * q, -2.1 - .24 * (1 - (q / .6) ** 2), .62 + Math.sin(i / n * TAU) * q, 0, f, p); });
  k.box(-1.58, -1.02, -2.17, -2.02, .4, .84, 4, 2); k.box(-1.53, -1.07, -1.98, -1.88, .43, .81, 0, 2); k.box(1.08, 1.52, -2.18, -1.74, .4, .84, 1, 3);
},
h => { // rosette: white straps raised around coloured tiles
  const S = 53, rim = tiles.slice(1, 9).map(t => t[0]);
  for (let x = -3.4; x <= 3.4; x += h) for (let y = -3.4; y <= 3.4; y += h) {
    const X = x * S, Y = y * S; let hit = null, near = 1e9;
    for (const t of tiles) { if (inside(t[0], X, Y)) { hit = t; break; } near = Math.min(near, edge(t[0], X, Y)); }
    if (hit) put(x, y, hit[1] == 4 ? .3 : hit[1] == 1 ? .1 : .16, hit[1], h * .92);
    else if (near > h * S * .55 && (Math.hypot(X, Y) < 118 || rim.some(p => edge(p, X, Y) < 14))) { put(x, y, .34, 0, h * .9); if (near > 10 || Math.hypot(X, Y) > 150) put(x, y, .34 - h, 0, h * .9); }
  }
},
h => { // network
  const k = kit(h), L = [5, 7, 7, 4].map((n, l) => [...Array(n)].map((_, i) => [-3.1 + l * 2.07, (i - (n - 1) / 2) * (n > 5 ? .92 : 1.15), Math.sin(i * 2.1 + l) * 1.1]));
  L.flat().forEach((p, i) => { const c = i % 5 == 2 ? 1 : i % 3 ? 0 : 4; for (let x = -.42; x <= .42; x += h) for (let y = -.42; y <= .42; y += h) if (inside(star, x * 144, y * 144)) for (const z of [-h, 0, h]) if (z || edge(star, x * 144, y * 144) < h * 144) put(p[0] + x, p[1] + y, p[2] + z, z && Math.hypot(x, y) < .13 ? (c == 1 ? 0 : 1) : c, h * .9); });
  for (let l = 0; l < 3; l++) L[l].forEach((a, i) => L[l + 1].forEach((b, j) => { if ((i * 3 + j * 5 + l) % 5 < 3) k.line(a, b, 3, .42, 1.15); }));
},
h => { // courthouse colonnade under Persian arches, walked through along z
  h *= 2; const k = kit(h);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const x = s * 2.9, z = 1 - i * 4.4; k.tube(x, -2.5, 2.3, z, .46, 0); for (const y of [-2.75, 2.55]) { const n = Math.round(1.5 / h); for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) if (!a || !b || a == n || b == n) put(x - .75 + a / n * 1.5, y, z - .75 + b / n * 1.5, i % 2 ? 2 : 4, h * .9); } }
  for (const s of [-1, 1]) for (const y of [2.95, 3.25]) for (let z = 2; z > -40; z -= h) put(s * 2.9, y, z, y > 3 ? 2 : 0, h * .85);
  for (let x = -4.2; x <= 4.2; x += h * 2) for (let z = 3; z > -41; z -= h * 2) put(x, -3, z, Math.abs(x) < h ? 1 : (Math.round(x / h / 2) + Math.round(z / h / 2)) % 4 ? 3 : 4, h * (Math.abs(x) < h ? .3 : .7));
  const arch = u => 2.05 * (Math.pow(1 - Math.pow(u, 2.3), .62) * .78 + (1 - u) * .22);
  for (let i = 0; i < 10; i++) for (let x = -2.9; x <= 2.9; x += h * .55) { const y = 3.4 + arch(Math.abs(x) / 2.9), z = 1 - i * 4.4; put(x, y, z, 0, h * .85); put(x * 1.09, y + .32, z, i % 2 ? 1 : 4, h * .85); if (i % 3 == 0) put(x * 1.09, y + .32, z - h, 4, h * .85); }
  for (let x = -4; x <= 4; x += h) for (let y = 3.6; y <= 6.6; y += h) { const u = Math.abs(x) / 3.16, rim = y > 6.6 - h * 1.5 || Math.abs(x) > 4 - h * 1.5; if (rim || u >= 1 || y > 3.95 + arch(u)) { const g = (Math.round(x / h) + Math.round(y / h)) % 4, q = (Math.round(x / h) - Math.round(y / h) + 400) % 4; put(x, y, 1.6, rim ? 0 : g == 0 && q == 0 ? 1 : g == 0 || q == 0 ? 4 : 2, h * .88); } }
  for (let u = 0; u < 1; u += .035) for (let v = 0; v < 1; v += .035) if (glyph(u, v)) put((u - .5) * 6, (v - .5) * 6, -42, 1, .2);
},
h => { // Cyrus Cylinder: wedge marks on clay at one end, ones and zeros on lapis at the other
  const wedge = [['10000', '11100', '11111', '11100', '10000'], ['11111', '01110', '00100', '00100', '00100'], ['10101', '11111', '10101', '00100', '00100'], ['00011', '00111', '11110', '00111', '00011'], ['11011', '11011', '01010', '01010', '00000']], bit = [['01110', '10001', '10001', '10001', '01110'], ['00100', '01100', '00100', '00100', '01110']];
  const len = 2.95, rad = x => 1.42 * (1 - .34 * Math.pow(Math.abs(x) / len, 2.4)), rows = Math.max(8, Math.round(TAU * 1.42 / h / 7)) * 7, hash = (a, b) => ((Math.sin(a * 12.99 + b * 78.23) * 43758.5) % 1 + 1) % 1;
  for (let i = 0, n = Math.round(len * 2 / h); i <= n; i++) { const x = -len + i * h, R1 = rad(x); for (let j = 0; j < rows; j++) { const a = j / rows * TAU, row = Math.floor(j / 7), yy = j % 7 - 1, col = Math.floor(i / 6), xx = i % 6, code = x + (hash(i, j) - .5) * 1.1 > .15; let on = false; if (yy >= 0 && yy < 5 && xx < 5 && Math.abs(x) < len - .15) { const g = code ? bit[hash(col, row) > .5 ? 1 : 0] : wedge[Math.floor(hash(col, row) * wedge.length)]; on = g[4 - yy][xx] == '1'; } const q = R1 + (on ? (code ? .05 : -.07) : 0); put(x, Math.cos(a) * q, Math.sin(a) * q, code ? (on ? 1 : 2) : on ? 5 : 11, h * Math.min(1, R1 / 1.25) * (on && !code ? .8 : .92)); } }
  for (const e of [-1, 1]) for (let q = rad(len); q > 0; q -= h) for (let i = 0, n = Math.max(1, Math.round(TAU * q / h)); i < n; i++) put(e * (len + (rad(len) - q) * .12), Math.cos(i / n * TAU) * q, Math.sin(i / n * TAU) * q, e < 0 ? 11 : 2, h * .9);
},
h => { // globe, with one landmark per city (part = city number); landmarks are built upright and placed by the shader
  const q = small ? .105 : .068, f = q * .88, mark = (n, fn) => fn((x, y, z, c, s = f) => put(x, y, z, c, s, n));
  const grid = (a, b, fn) => { for (let v = a; v <= b + 1e-6; v += q) fn(v); };
  const ring = (p, y, rad, c, zr = rad) => { const n = Math.max(3, Math.round(TAU * rad / q)); for (let i = 0; i < n; i++) p(Math.cos(i / n * TAU) * rad, y, Math.sin(i / n * TAU) * zr, c); };
  mark(1, p => { // Larestan: windcatcher and domed cistern
    grid(0, 1.35, y => grid(-.2, .2, x => grid(-.2, .2, z => { if (Math.abs(x) > .13 || Math.abs(z) > .13) p(x + .42, y, z, y > .78 && y < 1.22 && Math.abs(Math.round(x / q)) % 2 == 1 ? 5 : y > 1.25 ? 0 : 11); })));
    grid(0, .3, y => ring(p, y, .5, y > .22 ? 0 : 11)); grid(0, 1.5, a => ring((x, y, z, c) => p(x - .3, y, z, c), .33 + Math.sin(a) * .46, Math.max(.03, Math.cos(a) * .5), a > 1.2 ? 1 : 4)); });
  mark(2, p => grid(0, 1.45, y => { // Tehran: Azadi Tower
    const o = .27 + .55 * Math.exp(-y * 2.5) + Math.max(0, y - 1) * .12, a = y < .62 ? .4 * Math.sqrt(1 - (y / .62) ** 2) : 0, d = .2 + .16 * Math.exp(-y * 2.5);
    grid(-o, o, x => { if (Math.abs(x) < a) return; for (const z of [-d, d]) p(x, y, z, a && Math.abs(x) - a < q ? 4 : y > .66 && y < 1.2 && Math.abs(x) < .1 ? 6 : y > 1.38 ? 4 : 0); }); for (const e of [-1, 1]) grid(-d, d, z => p(e * o, y, z, 0)); }));
  mark(3, p => { // Geneva: the Jet d'Eau
    ring(p, 0, .7, 6, .4); ring(p, 0, .5, 7, .28); grid(0, 1.75, y => { p(0, y, 0, 0); p(.04 + y * .03, y, .05, 0); });
    for (let i = 0; i < 230; i++) { const t = rnd(), k = rnd(), y = 1.8 - t * t * 1.7; p(.03 + t * (.25 + k * .55), y - k * .1, (rnd() - .5) * t * .4, k > .5 ? 0 : 6, f * mix(.95, .45, t)); } });
  mark(4, p => { // Rome: the Colosseum
    const n = Math.round(TAU * .82 / q); grid(0, .92, y => { const row = Math.round(y / q); for (let i = 0; i < n; i++) { const a = i / n * TAU, cut = Math.sin(a - .5) > .1 ? .92 : .6; if (y > cut) continue; const lvl = row % 4; for (const [k, c] of [[1, lvl == 3 ? 0 : i % 3 == 1 ? 5 : 11], [.72, 11]]) if (k == 1 || y < .5) p(Math.cos(a) * .95 * k, y, Math.sin(a) * .7 * k, c); } }); });
  mark(5, p => { // Toronto: the CN Tower
    grid(0, 1.3, y => ring(p, y, .08 + .13 * Math.exp(-y * 1.7), 0)); for (const [y, a, c] of [[1.22, .16, 0], [1.29, .27, 0], [1.36, .31, 12], [1.43, .27, 6], [1.5, .15, 0]]) for (let e = a; e > 0; e -= q) ring(p, y, e, c); grid(1.56, 2.25, y => { p(0, y, 0, y > 2.18 ? 12 : 0, f * (y > 1.85 ? .7 : 1.1)); }); ring(p, 1.74, .09, 0); });
  mark(6, p => { // Vancouver: Lions Gate Bridge under the North Shore mountains
    for (const [mx, H, w] of [[-.42, 1.35, .62], [.36, 1.62, .7]]) grid(.12, H, y => { const o = w * (1 - (y - .12) / (H - .12)); grid(-o, o, x => p(mx + x, y, -.42 - (H - y) * .05, y > H * .66 + Math.sin(x * 19) * .07 ? 0 : Math.round((x + y) / q) % 3 ? 7 : 6)); });
    grid(-1.05, 1.05, x => { for (const z of [.02, .22]) { p(x, .3, z, 4); if (Math.abs(x) < .56) { const y = .36 + .68 * (x / .55) ** 2; p(x, y, z, 1, f * .8); } else p(x, 1.04 - (Math.abs(x) - .55) * 1.45, z, 1, f * .8); } if (Math.round(x / q) % 3 == 0 && Math.abs(x) < .5) grid(.36, .36 + .68 * (x / .55) ** 2, y => p(x, y, .22, 0, f * .45)); });
    for (const e of [-1, 1]) for (const z of [.02, .22]) grid(0, 1.12, y => p(e * .56, y, z, 4, f * 1.15)); grid(-.95, .95, x => grid(-.1, .5, z => { if (Math.round((x + z) / q) % 2) p(x, 0, z, 6, f * .8); })); });
  mark(7, p => { // Los Angeles: palms and the evening sun
    for (let e = .46; e > 0; e -= q) { const n = Math.max(1, Math.round(TAU * e / q)); for (let i = 0; i < n; i++) { const y = .62 + Math.sin(i / n * TAU) * e; if (y > .05) p(.05 + Math.cos(i / n * TAU) * e, y, -.3, y < .45 && Math.round(y / q) % 2 ? 12 : 1); } }
    for (const [bx, H, l] of [[-.42, 1.5, .16], [.4, 1.12, -.12]]) { grid(0, H, y => { const x = bx + Math.sin(y / H * 1.5) * l; p(x, y, .1, 11); p(x + q * .6, y, .1, Math.round(y / q) % 3 ? 11 : 5); }); const tx = bx + Math.sin(1.5) * l; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (let t = .05; t < .58; t += q * .75) for (const w of [-.5, .5]) p(tx + Math.cos(a) * t - Math.sin(a) * w * q * (1 - t), H + .12 + t * .35 - t * t * 1.5, .1 + Math.sin(a) * t + Math.cos(a) * w * q * (1 - t), i % 2 ? 4 : 6); } }
    for (let e = .75; e > .1; e -= q * 1.3) ring(p, 0, e, 11, e * .5); });
  const L = window.LAND || [], step = small ? 2 : 1;
  for (let i = 0; i < L.length; i += 2 * step) put(...onGlobe(L[i] / 100, L[i + 1] / 100), 13, small ? .095 : .078);
  const n = small ? 900 : 2600; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996; put(Math.cos(a) * q * R, v * R, Math.sin(a) * q * R, 3, .034); }
  cities.forEach((c, i) => { for (let r = 0; r < 5; r++) put(...onGlobe(c[1], c[2], R + r * .06), 1, .085); if (!i) return; const A = onGlobe(cities[i - 1][1], cities[i - 1][2], 1), B = onGlobe(c[1], c[2], 1), d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1)), m = Math.round(d * R / .06); for (let j = 1; j < m; j++) { const t = j / m, s0 = Math.sin((1 - t) * d) / Math.sin(d), s1 = Math.sin(t * d) / Math.sin(d), r = R * (1 + .045 + Math.sin(t * Math.PI) * d * .22); put((A[0] * s0 + B[0] * s1) * r, (A[1] * s0 + B[1] * s1) * r, (A[2] * s0 + B[2] * s1) * r, 1, .045); } });
},
h => { // processor cut as an eight-pointed star, section sign on its die
  const k = kit(h), S = 60 / 1.95, die = (x, y) => inside(star, x * S, y * S);
  for (let x = -3.3; x <= 3.31; x += h * 2.2) for (let y = -3.3; y <= 3.31; y += h * 2.2) if (!die(x, y)) put(x, y, -.1, 3, h * .6);
  for (let x = -2; x <= 2; x += h) for (let y = -2; y <= 2; y += h) if (die(x, y)) { const g = glyph((x / 1.2 + 1) / 2, (y / 1.2 + 1) / 2) && Math.abs(x) < 1.2 && Math.abs(y) < 1.2, e = edge(star, x * S, y * S) / S; put(x, y, g ? .64 : .46, g ? 1 : e < .13 ? 0 : e < .28 ? 4 : 2, h * .9); if (e < h) for (let z = 0; z < .44; z += h) put(x, y, z, 2, h * .9); }
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const a = s * Math.PI / 2, c = Math.cos(a), d = Math.sin(a), rot = (x, y) => [x * c - y * d, x * d + y * c, .02], t = (i - 4) * .33, e = (i - 4) * .7, b = 2.12 + (4 - Math.abs(i - 4)) * .05; k.line(rot(1.35, t), rot(b, t), 0, 1); k.line(rot(b, t), rot(b + Math.abs(e - t) * .55, e), 0, .5); k.line(rot(b + Math.abs(e - t) * .55, e), rot(3.35, e), 0, .5); const v = rot(3.4, e); k.box(v[0] - .09, v[0] + .09, v[1] - .09, v[1] + .09, 0, .1, i % 3 == 1 ? 1 : i % 3 ? 4 : 0); }
},
h => { // patterns of growth: loose tiles find their place in the frame; one is still on its way
  const S = 53, rim = tiles.slice(1, 9).map(t => t[0]);
  for (let x = -3.4; x <= 3.4; x += h) for (let y = -3.4; y <= 3.4; y += h) {
    const X = x * S, Y = y * S; let hit = null, near = 1e9; for (const t of tiles) { if (inside(t[0], X, Y)) { hit = t; break; } near = Math.min(near, edge(t[0], X, Y)); }
    if (hit && hit[1] == 1) put(x, y, .05, 1, h * .9);
    else if (hit) { const e = edge(hit[0], X, Y) / S; for (const z of [.12, .4]) if (z > .2 || e < h) put(x, y, z, e < h * 1.1 && z > .2 ? 0 : hit[1], h * .92, hit[1]); }
    else if (near > h * S * .55 && (Math.hypot(X, Y) < 118 || rim.some(p => edge(p, X, Y) < 14))) put(x, y, .1, 3, h * .85);
  }
},
h => { // gavel
  const k = kit(h), X = -1.1;
  k.tube(X, -.85, .85, 0, .68, 2, 1); for (const s of [-1, 1]) { k.tube(X, Math.min(s * .85, s * 1.1), Math.max(s * .85, s * 1.1), 0, .8, 0, 1); k.disc(X, s * 1.12, 0, .8, 0, 1); k.disc(X, s * .84, 0, .8, 0, 1); }
  k.tube(X, -.07, .07, 0, .72, 1, 1);
  k.tube(0, X + .7, 3.1, 0, .16, 0, 1, 'x'); k.tube(0, 2.5, 3.2, 0, .23, 2, 1, 'x'); k.ball(3.3, 0, 0, .27, 0, 1);
  k.tube(X, -1.75, -1.25, 0, 1.35, 2); for (let x = -1.35; x <= 1.35; x += h) for (let z = -1.35; z <= 1.35; z += h) if (Math.hypot(x, z) < 1.33) put(X + x, -1.2, z, inside(star, x * 62, z * 62) ? 4 : 0, h * .86); k.tube(X, -1.98, -1.8, 0, 1.6, 0);
  for (let r = 1.9; r < 5; r += h * 2) { const n = Math.round(TAU * r / h / 1.6); for (let i = 0; i < n; i++) put(X + Math.cos(i / n * TAU) * r, -2.05, Math.sin(i / n * TAU) * r, 3, h * .7, 2); }
}];

// find the finest grid that fits the block budget, then fill the rest with drifting dust
const shapes = build.map((f, s) => {
  let h = small ? .1 : .075;
  do { P = []; f(h); h *= 1.05; } while (P.length > N * .97 && h < .4);
  if (P.length > N) P.length = N;
  while (P.length < N) { const a = rnd() * TAU, r = 3.5 + rnd() * 5; put(Math.cos(a) * r, (rnd() - .5) * 9, s == 3 ? -rnd() * 40 : -2.5 - rnd() * 7, rnd() < .12 ? 1 : 3, .02 + rnd() * .035); }
  P.sort((a, b) => a[1] + a[0] * .5 - b[1] - b[0] * .5);
  const pos = new Float32Array(N * 4), part = new Float32Array(N);
  P.forEach((p, i) => { pos[i * 4] = p[0]; pos[i * 4 + 1] = p[1]; pos[i * 4 + 2] = p[2]; pos[i * 4 + 3] = p[3] + Math.min(.95, p[4]); part[i] = p[5] || 0; });
  return { pos, part };
});

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { }
if (!renderer || still) $('#mosaic').classList.add('flat');
if (renderer) {
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .3, 90), group = new THREE.Group(); scene.add(group);
  const box = new THREE.BoxGeometry(1, 1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = box.index; geo.setAttribute('position', box.attributes.position); geo.setAttribute('normal', box.attributes.normal); geo.instanceCount = N;
  shapes.forEach(s => { s.a = new THREE.InstancedBufferAttribute(s.pos, 4); s.p = new THREE.InstancedBufferAttribute(s.part, 1); });
  const r4 = new Float32Array(N * 4); for (let i = 0; i < r4.length; i++) r4[i] = rnd(); geo.setAttribute('aR', new THREE.InstancedBufferAttribute(r4, 4));
  const U = { uC: { value: palette.map(c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); }) }, uF: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uT: { value: 0 }, uTilt: { value: 0 }, uUp: { value: .5 }, uWave: { value: 9 }, uPick: { value: -9 }, uJoin: { value: 1 }, uHide: { value: 0 }, uOff: { value: palette.map((_, i) => { const t = tiles.slice(1, 9).find(t => t[1] == i); if (!t) return new THREE.Vector2(); const m = t[0].reduce((a, q) => [a[0] + q[0] / 5, a[1] + q[1] / 5], [0, 0]), l = Math.hypot(...m); return new THREE.Vector2(m[0] / l * 1.15, m[1] / l * 1.15); }) }, uPtr: { value: new THREE.Vector2(99, 99) }, uFog: { value: new THREE.Vector2(14, 34) }, uMist: { value: new THREE.Vector3(.06, .1, .3) }, uGrow: { value: cities.map(() => 0) }, uBase: { value: cities.map(c => new THREE.Vector3(...onGlobe(c[1], c[2], R + .04))) },
    uCity: { value: cities.map(c => { const n = new THREE.Vector3(...onGlobe(c[1], c[2], 1)), e = new THREE.Vector3(0, 1, 0).cross(n).normalize(), u = n.clone().cross(e).multiplyScalar(.93).addScaledVector(n, .37).normalize(), z = e.clone().cross(u), k = 1.12; return new THREE.Matrix3().set(e.x * k, u.x * k, z.x * k, e.y * k, u.y * k, z.y * k, e.z * k, u.z * k, z.z * k); }) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
attribute vec4 aA,aB,aR; attribute float aPA,aPB;
uniform float uF,uA,uB,uT,uTilt,uUp,uWave,uPick,uJoin,uHide; uniform vec2 uOff[14]; uniform mat3 uCity[7]; uniform vec3 uBase[7]; uniform float uGrow[7]; uniform vec2 uPtr,uFog; uniform vec3 uC[14];
varying vec3 vN,vC; varying float vG,vFog;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 act(vec3 p,float part,float sh){
  if(sh<.5&&part>.5){vec2 v=vec2(0.,-1.15);
    if(part<1.5)p.xy=rot(p.xy-v,uTilt)+v; else if(part<3.5){vec2 e=vec2(part<2.5?-1.3:1.3,0.);p.xy+=rot(e,uTilt)-e;}
    else if(part<4.5){float s=sign(p.x),d=max(abs(p.x)-.34,0.),b=sin(uT*2.1-d*.55); vec2 o=vec2(s*.34,.7); p.xy=rot(p.xy-o,s*b*.2)+o; p.y+=b*d*d*.045; p.z+=cos(uT*2.1-d*.7)*d*.16;}
    else {float d=max(-.6-p.y,0.); p.x+=sin(uT*1.4+d*1.3)*d*.07; p.z+=cos(uT*1.1+d)*d*.06;}}
  if(sh>4.5&&sh<5.5&&part>.5){int c=int(part-.5);p=uBase[c]+uCity[c]*(p*uGrow[c]);}
  if(sh>3.5&&sh<4.5)p.yz=rot(p.yz,uT*.22);
  if(sh>6.5&&sh<7.5){float on=max(0.,1.-abs(part-uPick)); p.z+=on*.9; vec2 o=uOff[int(part+.5)]; float j=part>4.5&&part<5.5?max(uJoin,.62+.08*sin(uT*.9)):uJoin; p.xy+=o*j; if(part>3.5)p.z+=j*(.5+.5*sin(uT*.9+part*1.7))*.7;}
  if(sh>.5&&sh<1.5)p.xy=rot(p.xy,uT*.09);
  if(sh>7.5){ if(part>.5&&part<1.5){vec2 v=vec2(3.3,0.);p.xy=rot(p.xy-v,-uUp)+v;}
    else if(part>1.5){float d=length(p.xz-vec2(-1.1,0.))-1.6-uWave*4.; p.y+=.55*exp(-d*d*5.)*exp(-uWave*1.4);} }
  return p;}
vec3 col(float c){return uC[int(c+.5)];}
void main(){
  float st=aR.x*.42, t=smoothstep(st,st+.58,uF), k=sin(t*3.14159);
  vec3 a=act(aA.xyz,aPA,uA), b=act(aB.xyz,aPB,uB), p=mix(a,b,t);
  p+=(aR.yzw-.5)*k*5.; p.xz=rot(p.xz,k*(aR.y-.3)*1.6);
  float s=mix(fract(aA.w),fract(aB.w),t)*(1.+k*.35);
  s*=1.-smoothstep(aR.z*.6,aR.z*.6+.4,uHide);
  float ga=uA==5.&&aPA>.5?uGrow[int(aPA-.5)]:1.,gb=uB==5.&&aPB>.5?uGrow[int(aPB-.5)]:1.; s*=mix(ga,gb,t);
  float ca=floor(aA.w),cb=floor(aB.w); vC=mix(col(ca),col(cb),t);
  float g=mix(ca==1.?1.:ca>3.5?.45:0.,cb==1.?1.:cb>3.5?.45:0.,t);
  float net=(uA==2.?1.-t:0.)+(uB==2.?t:0.);
  if(net>.0){float w=fract(p.x*.16-uT*.28+aR.y*.06); float pulse=smoothstep(.9,1.,w)*net*((ca==3.||cb==3.)?1.:.25); vC=mix(vC,vec3(1.,.78,.42),pulse); g=max(g,pulse); s*=1.+pulse*.9;}
  float ros=(uA==1.?1.-t:0.)+(uB==1.?t:0.);
  if(ros>.0&&ca+cb<9.){float w=fract(length(p.xy)*.2-uT*.2+aR.y*.03),pulse=smoothstep(.86,1.,w)*ros*((uA==1.?ca:cb)<.5?1.:0.); vC=mix(vC,vec3(1.,.72,.3),pulse); g=max(g,pulse);}
  float an=k*(4.+aR.z*6.); vec3 q=position*s,n=normal;
  q.xy=rot(q.xy,an);q.yz=rot(q.yz,an*.7);n.xy=rot(n.xy,an);n.yz=rot(n.yz,an*.7);
  vec4 c=modelViewMatrix*vec4(p,1.);
  vec2 d=c.xy/(-c.z)-uPtr; float f=exp(-dot(d,d)*260.); c.xyz+=vec3(normalize(d+1e-4)*f*.38,f*.7);
  float near=smoothstep(.8,3.2,-c.z);
  vec4 v=c+modelViewMatrix*vec4(q*near,0.);
  vN=normalize(normalMatrix*n); vG=g; vFog=smoothstep(uFog.x,uFog.y,-c.z);
  gl_Position=projectionMatrix*v;}`, fragmentShader: `
uniform vec3 uMist; varying vec3 vN,vC; varying float vG,vFog;
void main(){vec3 n=normalize(vN);
  float key=max(dot(n,normalize(vec3(.45,.75,.55))),0.), rim=max(dot(n,normalize(vec3(-.8,-.25,.2))),0.);
  vec3 c=vC*(.2+.95*key)+vec3(.25,.55,1.)*rim*.4+vec3(.9,.45,.12)*max(-n.y,0.)*.3;
  c=mix(c,vC*(.85+.35*key),vG);
  gl_FragColor=vec4(mix(c,uMist,vFog*(1.-vG)),1.); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.93,.82),vFog*vG*.8);}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);
  const core = new THREE.Mesh(new THREE.SphereGeometry(R - .06, 48, 32), new THREE.MeshBasicMaterial({ color: 0x0d1646 })); group.add(core);

  const dome = makeDome(small, still), D7 = dome.U, mo = $('#mosaic'), arms = $$('.arms li'); let dp = 0, armHover = -9; scene.add(dome.mesh);
  arms.forEach((l, n) => { const a = l.firstElementChild; a.onpointerenter = a.onfocus = () => armHover = n; a.onpointerleave = a.onblur = () => armHover = -9; });
  $('#cities').innerHTML = cities.map(c => `<span>${c[0]}</span>`).join('');
  const tags = $$('#cities span'), stops = $$('.stops li'), secs = $$('section'), me = $('#me'), sl = $('#sl'), sr = $('#sr');
  const starts = [1, 2, 3, 4, 5, 6, 7, 8].map(k => secs.find(s => +s.dataset.s == k));
  // pose of each object: tilt x, turn y, lift y, side (1 = right of the text), scale
  const pose = [[.02, -.22, -.1, 1, .83], [0, -.1, .2, 1, .92], [.05, .25, 0, 1, .92], [0, 0, 0, 1, 1], [.12, .42, 0, -1, .95], [0, 0, 0, 1, .95], [-.5, .42, 0, -1, .76], [-.2, .28, -.32, 1, .74], [.22, -.38, .1, 1, .84]];
  const names = ['The Simurgh, carrying the scales of justice', '', 'A neural network of eight-pointed stars', 'A Persian arcade leading to the section sign', 'The Cyrus Cylinder, turning from cuneiform into code', 'Seven cities, from Iran to America', 'A processor cut as an eight-pointed star', 'The pattern, with one tile still on its way', 'The gavel and the star'], cap = $('#cap');
  const hues = $$('.hues li'); let hover = null, pick = -9, join = 1; hues.forEach(l => { l.onpointerenter = e => { if (e.pointerType == 'mouse') hover = l; }; l.onpointerleave = () => hover = null; });
  let W, H, wide, prog = 0, turn = 0, walk = 0, seg = -1, ptr = { x: 0, y: 0, on: 0 }, sm = { x: 0, y: 0 }, slow = 0, last = 0, struck = false;
  const size = () => { W = innerWidth; H = innerHeight; wide = W > 900; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; };
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { if (e.pointerType == 'touch') return; ptr = { x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2, on: 1 }; });
  document.documentElement.addEventListener('pointerleave', () => ptr.on = 0);
  const through = el => { const r = el.getBoundingClientRect(); return clamp((H * .45 - r.top) / Math.max(1, r.height - H * .35)); };
  const v3 = new THREE.Vector3(), glow = new THREE.Color('#2a5be0'), tone = new THREE.Color(), deep = new THREE.Color(), fog = new THREE.Color(), night = new THREE.Color('#090d2b'), back = $('.back');

  const frame = ms => {
    requestAnimationFrame(frame);
    const now = ms / 1000, dt = Math.min(.1, now - last || .016); last = now;
    if (dt > .034) { if (++slow == 50 && dpr > 1) { dpr = 1; size(); } } else slow = Math.max(0, slow - 1);
    const ease = still ? 1 : 1 - Math.exp(-dt * 7), T = still ? 0 : now;

    let goal = 0; for (const s of starts) goal += smooth((H * .98 - s.getBoundingClientRect().top) / (H * .72));
    if (still) goal = Math.round(goal);
    prog = mix(prog, goal, ease); if (Math.abs(prog - goal) < 5e-4) prog = goal;
    const i = Math.min(7, Math.floor(prog)), f = prog - i, w = k => clamp(1 - Math.abs(prog - k));
    if (i != seg) { seg = i; geo.setAttribute('aA', shapes[i].a); geo.setAttribute('aB', shapes[i + 1].a); geo.setAttribute('aPA', shapes[i].p); geo.setAttribute('aPB', shapes[i + 1].p); U.uA.value = i; U.uB.value = i + 1; }
    U.uF.value = f; U.uT.value = T;
    sm.x = mix(sm.x, ptr.x * ptr.on, ease * .5); sm.y = mix(sm.y, ptr.y * ptr.on, ease * .5);

    join = mix(join, 1 - smooth((through(starts[6]) - .12) / .5), ease); U.uJoin.value = join;
    let hue = hover; if (!hue) for (const l of hues) if (l.getBoundingClientRect().top < H * .62) hue = l;
    const want = hue ? +hue.dataset.k : -9; hues.forEach(l => l.classList.toggle('on', l == hue)); if (want != pick) { pick = want; U.uPick.value = want; }

    // scales tip toward the pointer
    U.uTilt.value = Math.sin(T * .9) * .06 - sm.x * .2;
    // gavel falls when its section arrives, and again on the copy button
    if (prog > 7.93 && !struck) { struck = true; strikeAt = performance.now() / 1000 + .25; } if (prog < 7.5) struck = false;
    const q = performance.now() / 1000 - strikeAt; let up = .5 + Math.sin(T * 1.2) * .03;
    if (!still && q > 0 && q < 1.5) up = q < .16 ? .5 * (1 - (q / .16) ** 2) : q < .42 ? .02 : .5 * smooth((q - .42) / 1.05);
    U.uUp.value = up; U.uWave.value = q > .16 && !still ? q - .16 : 9;

    const A = pose[i], B = pose[i + 1], e = smooth(f), po = A.map((a, j) => mix(a, B[j], e));
    // each chapter has its own tile: its colour lights the room and its piece fills the mark in the header
    let here = secs[0]; secs.forEach(s => { const t = s.getBoundingClientRect().top; if (t < H * .6) here = s; if (s.dataset.k && s.piece !== t < H * .6) { s.piece = t < H * .6; $('#mark [data-k="' + s.dataset.k + '"]').classList.toggle('on', s.piece); } });
    glow.lerp(tone.set(here.dataset.g || '#2a5be0'), still ? 1 : ease * .35);
    deep.copy(night).lerp(glow, .42); back.style.setProperty('--gx', (wide ? 50 + 20 * po[3] : 50) + '%'); back.style.setProperty('--g1', '#' + glow.getHexString()); back.style.setProperty('--g2', '#' + deep.getHexString()); fog.copy(night).lerp(glow, .3); U.uMist.value.set(fog.r, fog.g, fog.b); core.material.color.copy(night).lerp(glow, .12);

    const at7 = Math.round(prog), line7 = here.id == 'documents' ? '' : here.id == 'mosaic' ? `An Iranian tiled dome, ${dome.count.toLocaleString('en')} separate pieces` : names[at7]; if (cap.textContent != line7) { cap.textContent = line7; cap.className = pose[at7][3] < 0 ? 'l' : ''; }
    const hall = w(3), gl = w(5), D = Math.PI / 180;
    walk = mix(walk, through(starts[2]), ease); 
    // the globe follows whichever stop is being read
    const line = H * (wide ? .5 : .74), tops = stops.map(s => s.getBoundingClientRect().top); let go = 0; for (let n = 0; n < 6; n++) go += clamp((line - tops[n + 1]) / (H * .22) + 1);
    turn = mix(turn, go, ease);
    const at = turn, n0 = Math.min(5, Math.floor(at)), ct = smooth(at - n0), lon = mix(cities[n0][1], cities[n0 + 1][1], ct), lat = mix(cities[n0][2], cities[n0 + 1][2], ct);
    const sway = still ? 0 : Math.sin(T * .35) * .16;
    group.rotation.set(mix(po[0], lat * D * .92 + .16, smooth(gl)) - sm.y * .1 * (1 - hall), mix(po[1] + (sway + sm.x * .16) * (1 - hall), -lon * D, smooth(gl)), 0);
    group.position.set(-sm.x * hall * .5, po[2] + (still ? 0 : Math.sin(T * .7) * .07) * (1 - hall), hall * mix(-9, 32, walk));
    group.scale.setScalar(po[4]);
    core.visible = gl > .55; core.scale.setScalar(Math.max(.001, smooth((gl - .55) / .45)));

    const fit = Math.max(wide ? 11.2 : 15, (wide ? 6.4 : 3.75) / (.3153 * cam.aspect)), dist = mix(fit, 11, hall);
    cam.position.set(0, 0, dist); U.uFog.value.set(dist + mix(2, 4, hall), dist + mix(13, 34, hall));
    const ox = wide ? -.225 * po[3] * W : 0, oy = wide ? 0 : H * .2, tan = .3153; cam.setViewOffset(W, H, ox, oy, W, H);
    U.uPtr.value.set(ptr.on ? (ptr.x * W / 2 + ox) / (H / 2) * tan : 99, ptr.on ? (ptr.y * H / 2 - oy) / (H / 2) * tan : 99);
    sl.style.opacity = clamp(.5 + po[3] / 2); sr.style.opacity = clamp(.5 - po[3] / 2);
    if (wide && !still) me.style.transform = `translate3d(${sm.x * -16}px,${sm.y * 8}px,0)`;

    // the tiled dome: assembled by the scroll, taken apart when the next chapter arrives
    const mr = mo.getBoundingClientRect(), dIn = smooth((H * .95 - mr.top) / (H * .7)), dOut = smooth((H * .98 - mr.bottom) / (H * .75));
    dp = mix(dp, still ? 1 : clamp((H * .35 - mr.top) / (mr.height - H * .85)), ease); U.uHide.value = dIn * (1 - dOut); mesh.visible = U.uHide.value < .999;
    dome.mesh.visible = dIn > 0 && dOut < .999; arms.forEach((l, n) => l.classList.toggle('on', dp > .1 + n * .083));
    if (dome.mesh.visible) {
      D7.uP.value = dp; D7.uIn.value = dIn; D7.uOut.value = still ? +(dOut > .5) : dOut; D7.uT.value = T; D7.uHov.value = armHover; D7.uPtr.value.copy(U.uPtr.value);
      const lamp = ptr.on; D7.uL.value.set(mix(Math.sin(T * .4) * 3, ptr.x * 4.5, lamp), mix(1.6 + Math.cos(T * .31) * 1.6, ptr.y * 3.4, lamp), -dist * .72);
      const back0 = smooth(dp * 1.15); dome.mesh.rotation.set(mix(-.34, -.1, back0) - sm.y * .13, mix(.5, .1, back0) + sm.x * .16, T * .025 + dp * .9); dome.mesh.position.set(0, 0, mix(3.4, wide ? -.6 : -1, back0) - (dist - 11.2) * 0);
    }

    const now5 = Math.round(at); stops.forEach((s, n) => s.classList.toggle('on', n <= now5));
    U.uGrow.value.forEach((g, n) => U.uGrow.value[n] = mix(g, n == now5 ? 1 : n < now5 ? .24 : 0, still ? 1 : ease * .55));
    group.updateMatrixWorld(); cam.updateMatrixWorld();
    tags.forEach((t, n) => {
      v3.set(...onGlobe(cities[n][1], cities[n][2], R * 1.02)).applyMatrix4(group.matrixWorld); const front = v3.z > (n == now5 ? .3 : 1.3);
      v3.project(cam); const show = gl > .92 && front && (n == now5 || Math.abs(n - now5) == 1 && !(n + now5 == 1) && !(n + now5 == 5));
      t.style.opacity = show ? 1 : 0; t.className = n == now5 ? 'on' : '';
      if (show) t.style.transform = `translate(${(v3.x * .5 + .5) * W - (n == now5 ? 40 : -12)}px,${(.5 - v3.y * .5) * H + (n == now5 ? 12 : -14)}px)`;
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

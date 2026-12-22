// The Simurgh: every feather is its own glazed, curved piece. The shader beats the wings, moves the tail and lets the feathers fly in and out.
window.makeSimurgh = (small, still) => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const C = Object.fromEntries(Object.entries({ cream: '#fbf3e2', gold: '#ffb545', amber: '#f0872f', red: '#d8282e', plum: '#8d2440', pink: '#ee3a95', rose: '#f59ac6', teal: '#06b39f', aqua: '#35dcd0', sky: '#1398ea', blue: '#2f5cf0', lapis: '#1a3bb4', night: '#0f2168', violet: '#6c4fe0' }).map(([k, v]) => [k, rgb(v)]));
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const A = { position: [], normal: [], aSide: [], aC: [], aR: [], aA: [], aB: [], aD: [], aUv: [], aK: [] }, idx = []; let n = 0;
  const vert = (p, nn, sd, c, r, a, b, d, u, v, k, part) => { A.position.push(p.x, p.y, p.z); A.normal.push(nn.x, nn.y, nn.z); A.aSide.push(sd.x, sd.y, sd.z); A.aC.push(c.x, c.y, c.z); A.aR.push(...r); A.aA.push(...a); A.aB.push(...b); A.aD.push(...d); A.aUv.push(u, v); A.aK.push(k, part); return n++; };
  // kinds: 0 body scale, 1 flight feather, 2 plume with an eye, 3 solid. parts: 0 body, 1 wing, 2 tail, 3 beam, 4 and 5 pans, 6 head
  const feather = (root, dir, nor, L, W, o) => {
    const { bend = 0, sweep = 0, cup = .35, kind = 0, part = 0, a = C.teal, b = C.lapis, d = C.gold, nu = kind == 2 ? 26 : kind ? 9 : 5, path } = o, nv = 4, r = [rnd(), rnd(), rnd()], base = n, tw = .94 + rnd() * .12;
    dir = dir.clone().normalize(); const side = V().crossVectors(dir, nor).normalize(); nor = V().crossVectors(side, dir).normalize(); const mid = path ? path(.5) : root.clone().addScaledVector(dir, L * .5), sh = c => c.map(v => Math.min(255, v * tw));
    for (let i = 0; i <= nu; i++) {
      const t = i / nu; let c, T = dir, S = side, Nn = nor;
      if (path) { c = path(t); T = path(Math.min(1, t + .01)).sub(path(Math.max(0, t - .01))).normalize(); S = V().crossVectors(T, nor).normalize(); Nn = V().crossVectors(S, T).normalize(); }
      else { c = root.clone().addScaledVector(dir, L * t).addScaledVector(nor, bend * L * t * t).addScaledVector(side, sweep * L * t * t); Nn = nor.clone().addScaledVector(dir, -2 * bend * t).normalize(); }
      const w = kind == 2 ? W * (t < .7 ? mix(.3, .42, t / .7) : .42 + .95 * Math.sin((t - .7) / .3 * Math.PI) ** .8) * Math.min(1, t * 9 + .25) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 40))) : W * Math.min(1, Math.pow(t * 5 + .05, .55)) * Math.sqrt(Math.max(0, 1 - Math.pow(t, kind ? 5 : 3.2)));
      for (let j = 0; j <= nv; j++) { const v = j / nv * 2 - 1, p = c.clone().addScaledVector(S, v * w).addScaledVector(Nn, -cup * w * v * v); vert(p, Nn.clone().addScaledVector(S, 2 * cup * v).normalize(), S, mid, r, sh(a), sh(b), d, t, v, kind, part); }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = base + i * (nv + 1) + j; idx.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); }
  };
  const solid = (g, c, part, m, at) => { if (m) g.applyMatrix4(m); g.computeBoundingSphere(); const p = g.attributes.position, q = g.attributes.normal, base = n, r = [rnd(), rnd(), rnd()], cc = at || g.boundingSphere.center; for (let i = 0; i < p.count; i++) { const N = V().fromBufferAttribute(q, i); vert(V().fromBufferAttribute(p, i), N, V(N.y, N.z, N.x), cc, r, c, c, c, .5, 0, 3, part); } const ix = g.index ? [...g.index.array] : [...Array(p.count).keys()]; ix.forEach(i => idx.push(base + i)); };
  const T = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
  const tube = (pts, r, c, part, seg = 24, at) => solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 7), c, part, null, at);

  // ---- body: a curved spine clothed in overlapping scales, from the tail up to the head
  const spine = new THREE.CatmullRomCurve3([V(.3, -.98, -.42), V(.16, -.55, -.16), V(.03, -.02, .06), V(-.02, .5, .16), V(.1, .98, .12), V(.16, 1.38, .2), V(.02, 1.76, .38), V(-.2, 1.96, .52)]);
  const rad = t => { const k = [[0, .1], [.12, .25], [.3, .43], [.47, .45], [.6, .3], [.75, .175], [.9, .15], [1, .16]]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return mix(k[i - 1][1], k[i][1], u * u * (3 - 2 * u)); } return .16; };
  { const seg = 40, ring = 18, base = n, r = [.5, .5, .5]; for (let i = 0; i <= seg; i++) { const t = i / seg, c = spine.getPoint(t), tan = spine.getTangent(t), s = V().crossVectors(tan, V(0, 0, 1)).normalize(), f = V().crossVectors(s, tan).normalize(); for (let j = 0; j <= ring; j++) { const a = j / ring * TAU, N = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(f, Math.sin(a)); vert(c.clone().addScaledVector(N, rad(t) * .93), N, tan, c, r, C.night, C.night, C.night, .5, 0, 3, 0); } } for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const q = base + i * (ring + 1) + j; idx.push(q, q + 1, q + ring + 1, q + 1, q + ring + 2, q + ring + 1); } }
  const step = small ? .062 : .046; let row = 0;
  for (let s = .02; s < .985; row++) {
    const t = s, r = rad(t), c = spine.getPoint(t), tan = spine.getTangent(t), S = V().crossVectors(tan, V(0, 0, 1)).normalize(), F = V().crossVectors(S, tan).normalize(), size = mix(.085, .165, Math.min(1, r / .42)), m = Math.max(6, Math.round(TAU * r / (size * 1.12)));
    for (let i = 0; i < m; i++) {
      const a = (i + (row % 2) / 2) / m * TAU, N = S.clone().multiplyScalar(Math.cos(a)).addScaledVector(F, Math.sin(a)), front = Math.sin(a), k = (i + row) % 2;
      let a1, b1; if (t > .8) { a1 = k ? C.violet : C.blue; b1 = C.pink; } else if (t > .62) { a1 = k ? C.sky : C.blue; b1 = C.violet; } else if (front > .35 && t > .14) { a1 = t > .42 ? (k ? C.aqua : C.teal) : t > .28 ? (k ? C.gold : C.amber) : (k ? C.amber : C.red); b1 = t > .42 ? C.sky : C.red; } else { a1 = k ? C.teal : C.sky; b1 = C.lapis; }
      feather(c.clone().addScaledVector(N, r * .97 + .014), tan.clone().negate().addScaledVector(N, .3), N, size * 2.05, size * .62, { bend: -.12, a: a1, b: b1, d: t > .62 || front > .35 ? C.gold : C.cream });
    }
    s += step * mix(.62, 1.1, Math.min(1, r / .4));
  }

  // ---- wings
  const lerpP = (pts, u) => { const k = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)); return pts[i].clone().lerp(pts[i + 1], k - i); };
  for (const e of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([V(e * .26, .56, .02), V(e * .78, 1.02, -.16), V(e * 1.32, 1.52, -.2), V(e * 1.86, 1.82, -.1), V(e * 2.2, 1.84, 0)]), up = V(e * .12, .1, 1).normalize();
    const ang = u => mix(-1.62, .5, Math.pow(u, 1.75)), dirAt = u => V(e * Math.cos(ang(u)), Math.sin(ang(u)), -.1 - .1 * (1 - u));
    const layer = (m, len, wid, z, off, col, o = {}) => { for (let i = 0; i < m; i++) { const u = (i + .5) / m, p = arm.getPoint(u); p.z += z - i * .0035; const [a, b, d] = col(i, u); feather(p.addScaledVector(dirAt(u), off), dirAt(u), up, len(u), wid(u), { kind: 1, part: 1, bend: o.bend || -.07, sweep: e * (o.sweep || .07), cup: .22, a, b, d, nu: o.nu || 9 }); } };
    layer(small ? 20 : 26, u => mix(1.25, 2.02, Math.sin(Math.min(1, u * 1.12) * 1.5)), u => mix(.15, .125, u), -.1, 0, (i, u) => [i % 2 ? C.lapis : C.blue, i % 2 ? C.sky : C.aqua, C.gold], { nu: 14, sweep: .1 });
    layer(small ? 18 : 23, u => mix(.92, 1.24, u), () => .125, -.03, 0, (i, u) => [i % 2 ? C.teal : C.aqua, C.teal, C.cream]);
    layer(small ? 16 : 21, u => mix(.66, .84, u), () => .12, .03, 0, (i, u) => [i % 2 ? C.pink : C.violet, i % 2 ? C.plum : C.lapis, C.gold]);
    layer(small ? 15 : 20, u => mix(.44, .55, u), () => .11, .08, 0, (i, u) => [i % 2 ? C.amber : C.red, C.red, C.gold], { nu: 7 });
    layer(small ? 15 : 20, u => mix(.27, .33, u), () => .1, .12, 0, (i, u) => [i % 2 ? C.sky : C.teal, C.lapis, C.cream], { nu: 6 });
    layer(small ? 16 : 24, () => .19, () => .075, .15, -.03, (i, u) => [i % 2 ? C.gold : C.cream, C.amber, C.gold], { nu: 5 });
    tube([0, .25, .5, .75, 1].map(u => arm.getPoint(u).add(V(0, .035, .1))), .042, C.gold, 1, 30);
    // shoulder: small scales hide the joint
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const p = arm.getPoint(j * .055).add(V(e * (i - 2) * .02, (2 - i) * .1 + .02, .17 - Math.abs(i - 2) * .035)); feather(p, V(e * .55, -.85, 0), V(e * .25, .1, 1), .24, .085, { a: (i + j) % 2 ? C.teal : C.sky, b: C.lapis, d: C.gold }); }
  }

  // ---- tail: long plumes that sweep out and end in eyes
  const root = V(.28, -.9, -.4);
  for (let i = 0; i < 11; i++) {
    const s = (i - 5) / 5, q = Math.abs(s), long = 2.75 - q * .55 + (i % 2) * .2, X = Math.sign(s) * Math.pow(q, .8) * 2.35, Y = -.95 - long * mix(.93, .52, q * q), P = new THREE.CatmullRomCurve3([root.clone().add(V(s * .1, 0, -.02 * i)), V(.28 + X * .18, -1.45 + q * .12, -.55 - q * .1), V(.2 + X * .52, mix(-1.45, Y, .5) - q * .22, -.72), V(.14 + X * .88, Y - .03, -.55), V(.13 + X * 1.1, Y - .26 + q * .62, -.42)]);
    feather(root, V(0, -1, 0), V(0, .15, 1), 3, i % 2 ? .3 : .34, { kind: 2, part: 2, a: i % 2 ? C.teal : C.blue, b: [C.pink, C.amber, C.violet][i % 3], d: C.gold, path: t => P.getPoint(t), nu: small ? 36 : 56, cup: .15 });
  }
  for (let i = 0; i < 16; i++) { const s = (i - 7.5) / 7.5; feather(root.clone().add(V(s * .12, .1, .1 - Math.abs(s) * .1 + (i % 2) * .03)), V(s * .95, -1, -.1), V(0, .1, 1), .78 - Math.abs(s) * .2 + (i % 2) * .22, .1, { kind: 1, part: 2, a: [C.amber, C.sky][i % 2], b: [C.red, C.lapis][i % 2], bend: -.1 }); }

  // ---- head
  const H = V(-.3, 2.03, .58), B = V(-.86, -.12, .5).normalize(), Up = V(-.1, 1, .05).normalize(), Sd = V().crossVectors(Up, B).normalize(), at = (b, u, s) => H.clone().addScaledVector(B, b).addScaledVector(Up, u).addScaledVector(Sd, s);
  solid(new THREE.SphereGeometry(.185, 20, 14), C.night, 6, T(H.x, H.y, H.z), H);
  for (let i = 0; i < 110; i++) { const v = 1 - 2 * (i + .5) / 110, q = Math.sqrt(1 - v * v), a = i * 2.39996, N = B.clone().multiplyScalar(v).addScaledVector(Up, q * Math.cos(a)).addScaledVector(Sd, q * Math.sin(a)); if (v > .82) continue; const d = B.clone().negate().addScaledVector(N, .25); feather(H.clone().addScaledVector(N, .18), d, N, .13, .046, { part: 6, a: v > .35 ? C.cream : i % 2 ? C.aqua : C.sky, b: v > .35 ? C.gold : C.violet, d: C.gold, bend: -.2 }); }
  const cone = (pts, r0, c) => { const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, 18, 1, 10), p = g.attributes.position; for (let i = 0; i <= 18; i++) { const o = cv.getPointAt(i / 18), r = r0 * Math.pow(1 - i / 18, .75) + .002; for (let j = 0; j <= 10; j++) { const k = i * 11 + j, w = V().fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, w.x, w.y, w.z); } } solid(g, c, 6, null, H); };
  cone([at(.12, .02, 0), at(.27, .04, 0), at(.38, -.02, 0), at(.42, -.14, 0)], .088, C.gold); cone([at(.12, -.05, 0), at(.24, -.065, 0), at(.31, -.1, 0)], .05, C.amber);
  for (const s of [-1, 1]) { const E = at(.095, .055, s * .135), N = E.clone().sub(H).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), N), M = new THREE.Matrix4().makeRotationFromQuaternion(Q); solid(new THREE.SphereGeometry(.05, 14, 10), C.cream, 6, T(E.x, E.y, E.z), H); solid(new THREE.TorusGeometry(.052, .012, 8, 20), C.gold, 6, M.clone().setPosition(E.clone().addScaledVector(N, .012)), H); const I = E.clone().addScaledVector(N, .028); solid(new THREE.SphereGeometry(.029, 12, 8), [16, 14, 40], 6, T(I.x, I.y, I.z), H); feather(at(.16, .1, s * .12), B.clone().negate().addScaledVector(Up, .35), N, .3, .035, { part: 6, a: C.red, b: C.gold, d: C.gold, bend: .1 }); }
  // crown of plumes, and the flame-like beard of the old miniatures
  for (let i = 0; i < 7; i++) { const s = i / 6, L = .95 + Math.sin(s * 3.1) * .42, P = new THREE.CatmullRomCurve3([at(-.02 - s * .1, .15 - s * .04, (i % 2 ? .03 : -.03)), at(.02 - s * .34, .15 + L * .42 - s * .12, (i % 2 ? .06 : -.06)), at(-.16 - s * .62, .15 + L * .78 - s * .34, (i % 2 ? .12 : -.12)), at(-.42 - s * .72, .15 + L * .86 - s * .6, (i % 2 ? .16 : -.16))]); feather(H, Up, V(-.3, .1, 1), L, .125, { kind: 2, part: 6, a: [C.sky, C.pink, C.teal, C.amber, C.violet, C.red, C.aqua][i], b: [C.pink, C.gold, C.amber, C.red, C.gold, C.sky, C.violet][i], d: C.gold, path: t => P.getPoint(t), nu: 32, cup: .2 }); }
  for (let i = 0; i < 5; i++) feather(at(.1 - i * .05, -.12, (i % 2 ? .05 : -.05)), V(-.25 + i * .14, -1, .2), V(-.3, 0, 1), .34 - Math.abs(i - 1.5) * .05, .042, { part: 6, a: i % 2 ? C.red : C.amber, b: C.gold, d: C.gold, sweep: i % 2 ? .3 : -.3 });

  // ---- talons and the scales of justice
  const bar = -1.36, Z = .5;
  for (const e of [-1, 1]) { tube([V(.06 + e * .17, -.42, .14), V(.02 + e * .19, -.85, .36), V(e * .18, -1.2, Z - .02)], .045, C.gold, 0, 14); for (let k = -1; k <= 1; k++) tube([V(e * .18, -1.19, Z), V(e * .18 + k * .07, -1.25, Z + .11), V(e * .18 + k * .09, bar - .03, Z + .1), V(e * .18 + k * .08, bar - .09, Z + .02)], .02, C.gold, 0, 10); for (let i = 0; i < 9; i++) feather(V(.06 + e * .17 + (i % 3 - 1) * .06, -.44 - Math.floor(i / 3) * .1, .22 + (i % 3 == 1 ? .04 : 0) + Math.floor(i / 3) * .05), V(0, -1, .28), V(0, .2, 1), .23, .06, { a: i % 2 ? C.amber : C.gold, b: C.red, d: C.gold }); }
  solid(new THREE.CylinderGeometry(.034, .034, 2.7, 12), C.gold, 3, T(0, bar, Z, 0, 0, Math.PI / 2), V(0, bar, Z)); for (const e of [-1, 1]) solid(new THREE.SphereGeometry(.075, 14, 10), C.gold, 3, T(e * 1.35, bar, Z)); solid(new THREE.TorusGeometry(.1, .025, 8, 20), C.gold, 3, T(0, bar, Z));
  [[-1.3, 4], [1.3, 5]].forEach(([x, p]) => {
    const c = V(x, bar - .5, Z), y = bar - .98; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; tube([V(x, bar - .06, Z), V(x + Math.cos(a) * .25, (bar + y) / 2, Z + Math.sin(a) * .25), V(x + Math.cos(a) * .5, y, Z + Math.sin(a) * .5)], .011, C.cream, p, 6, c); }
    solid(new THREE.LatheGeometry([[0, -.2], [.16, -.19], [.33, -.14], [.46, -.05], [.53, .03], [.555, .035], [.545, .01], [.47, -.08], [.33, -.17], [.16, -.225], [0, -.235]].map(q => new THREE.Vector2(...q)), 36), C.gold, p, T(x, y, Z), c);
    if (p == 4) { solid(new THREE.BoxGeometry(.52, .1, .36), C.plum, p, T(x, y - .08, Z, .1, .3, 0), c); solid(new THREE.BoxGeometry(.48, .075, .33), C.cream, p, T(x + .012, y - .01, Z + .01, .1, .3, 0), c); solid(new THREE.BoxGeometry(.52, .035, .36), C.red, p, T(x, y + .045, Z, .1, .3, 0), c); solid(new THREE.BoxGeometry(.44, .11, .3), C.blue, p, T(x, y + .115, Z, .1, -.15, 0), c); }
    else { const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? .215 : .285; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } [[1, C.aqua, -.02], [.62, C.gold, .13]].forEach(([k, col, dy]) => solid(new THREE.ExtrudeGeometry(s, { depth: .1, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }), col, p, T(x, y + dy, Z, Math.PI / 2 - .45, 0, 0).multiply(new THREE.Matrix4().makeScale(k, k, 1)), c)); }
  });

  const g = new THREE.BufferGeometry(), set = (k, s, Ty, norm, f = 1) => g.setAttribute(k, new THREE.BufferAttribute(f == 1 ? new Ty(A[k]) : Ty.from(A[k], v => v * f), s, norm));
  set('position', 3, Float32Array); set('normal', 3, Int8Array, true, 127); set('aSide', 3, Int8Array, true, 127); set('aC', 3, Float32Array); set('aR', 3, Uint8Array, true, 255); for (const k of ['aA', 'aB', 'aD']) set(k, 3, Uint8Array, true); set('aUv', 2, Float32Array); set('aK', 2, Float32Array); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  const U = { uIn: { value: 0 }, uOut: { value: 0 }, uT: { value: 0 }, uTilt: { value: 0 }, uLook: { value: new THREE.Vector2() }, uPtr: { value: new THREE.Vector2(99, 99) }, uL: { value: V() }, uH: { value: H } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `
attribute vec3 aSide,aC,aR,aA,aB,aD; attribute vec2 aUv,aK; uniform float uIn,uOut,uT,uTilt; uniform vec2 uLook,uPtr; uniform vec3 uH;
varying vec3 vN,vS,vV,vA,vB,vD; varying vec2 vUv; varying float vK,vLit,vSeed;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 spin(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
vec3 bone(vec3 p,float w){ float k=aK.y;
  if(k>.5&&k<1.5){ float s=sign(p.x),d=max(abs(p.x)-.28,0.),b=sin(uT*1.9-d*.75); vec3 o=vec3(s*.28,.6,0.); p-=o*w; p.xy=rot(p.xy,s*(b*.17+.02)*(.55+d*.24)); p.zx=rot(p.zx,-s*(sin(uT*1.9-d*.75-1.1)*.24+.1)*(.4+d*.3)); p+=o*w; }
  else if(k>1.5&&k<2.5){ float d=max(-.9-p.y,0.); p.x+=(sin(uT*1.15+d*1.5+aR.x*1.5)*.085*d)*w; p.z+=cos(uT*.95+d*1.2+aR.y*2.)*.1*d*w; }
  else if(k>2.5&&k<5.5){ vec2 v=vec2(0.,-1.36),e=vec2(k<4.5?-1.3:1.3,0.); if(k<3.5) p.xy=rot(p.xy-v*w,uTilt)+v*w; else p.xy+=(rot(e,uTilt)-e)*w; }
  else if(k>5.5){ p-=uH*w; p.zx=rot(p.zx,uLook.x); p.yz=rot(p.yz,-uLook.y); p+=uH*w; }
  p.y+=sin(uT*1.9-1.4)*.05*w; return p; }
void main(){
  vec3 c=bone(aC,1.), l=bone(position,1.)-c, n=bone(position+normal*.02,1.)-bone(position,1.), s=bone(position+aSide*.02,1.)-bone(position,1.);
  float t=clamp((uIn*1.75-aR.x*.45-length(aC-vec3(0.,.6,0.))*.09)/.7,0.,1.), e=1.-pow(1.-t,3.), away=1.-e; vec3 ax=normalize(aR-.5+vec3(.01));
  vec3 far=c*1.7+vec3((aR.xy-.5)*vec2(9.,7.),mix(-3.,6.,aR.z)); vec3 q=mix(c,far,away); q.xy=mix(q.xy,rot(q.xy,1.6*away),away);
  q+=(normalize(vec3(aC.xy,1.+aR.z*3.))*(2.+aR.x*7.)+(aR.yzx-.5)*3.)*uOut*uOut; q.xz=rot(q.xz,uOut*uOut*(aR.y+.3)*1.6);
  float a=away*(4.+aR.y*6.)+uOut*(2.+aR.y*6.), size=smoothstep(0.,.25,uIn-aR.z*.2)*(1.-smoothstep(.55,1.,uOut));
  vec4 cv=modelViewMatrix*vec4(q,1.); vec2 d=cv.xy/(-cv.z)-uPtr; float f=exp(-dot(d,d)*330.)*step(aK.x,2.5)*step(.5,aK.x+step(aR.y,.45)); a+=f*(aR.x-.5)*.9; cv.z+=f*.12;
  vec4 v=cv+modelViewMatrix*vec4(spin(l,ax,a)*size,0.);
  vN=normalize(normalMatrix*spin(n,ax,a)); vS=normalize(normalMatrix*spin(s,ax,a)); vV=v.xyz; vA=aA; vB=aB; vD=aD; vUv=aUv; vK=aK.x; vSeed=aR.x; vLit=f*.35+t*(1.-t); gl_Position=projectionMatrix*v; }`, fragmentShader: `
uniform vec3 uL; uniform float uT; varying vec3 vN,vS,vV,vA,vB,vD; varying vec2 vUv; varying float vK,vLit,vSeed;
void main(){ vec3 n=normalize(vN),e=normalize(-vV),S=normalize(vS); if(dot(n,e)<0.)n=-n; float u=vUv.x,v=vUv.y,av=abs(v),metal=step(2.5,vK); vec3 c=vA; float gold=metal;
  if(vK<2.5){ float aa=max(fwidth(v),.02), barb=sin((u*(vK>1.5?150.:vK>.5?62.:26.)-av*(vK>.5?9.:4.)));
    n=normalize(n+S*(barb*.1*(1.-smoothstep(.15,.6,fwidth(u)*60.))+sign(v)*exp(-av*av*90.)*.5));
    if(vK<.5){ c=mix(vB*.75,vA,smoothstep(.1,.75,u)); gold=smoothstep(.8-aa,.8+aa,max(av,smoothstep(.72,1.,u)*.98)); c=mix(c,vD,gold*.9); }
    else if(vK<1.5){ c=mix(vA,vB,smoothstep(.3,.72,u+av*.12)); float ch=u-av*-.09; c=mix(c,vec3(.98,.95,.87),smoothstep(.012,.0,abs(ch-.79)-.012)); gold=smoothstep(.86,.875,ch); c=mix(c,vD,gold); float edge=smoothstep(.86-aa,.86+aa,av); c=mix(c,vD*.92,edge*.7); float r=smoothstep(.09+aa,.09,av)*step(u,.9); c=mix(c,vD,r); gold=max(gold,max(r,edge*.6)); }
    else { c=mix(vA,vB,.5+.5*sin(u*46.+av*3.)); c=mix(c,vA*.8,smoothstep(.2,.9,av)*step(u,.68)); vec2 o=vec2((u-.862)*8.2,v*.92); float d=length(o); if(u>.7){ c=mix(vB,vA,smoothstep(1.02,.8,d)); c=mix(c,vD,smoothstep(.79,.76,d)); c=mix(c,vec3(.05,.62,.62),smoothstep(.6,.57,d)); c=mix(c,vec3(.98,.95,.87),smoothstep(.42,.39,d)); c=mix(c,vec3(.06,.1,.38),smoothstep(.31,.28,d)); gold=smoothstep(.79,.76,d)*smoothstep(.57,.6,d); } float r=smoothstep(.16+aa,.16,av)*step(u,.74); c=mix(c,vD,r); float edge=smoothstep(.84-aa,.84+aa,av); c=mix(c,vD,edge); gold=max(gold,max(r,edge)); }
    c*=.72+.28*smoothstep(0.,.35,u); }
  vec3 L=uL-vV; float D=length(L); L/=D; vec3 h=normalize(L+e),r=reflect(-e,n); float dif=max(dot(n,L),0.),sp=pow(max(dot(n,h),0.),70.),sh=pow(max(dot(n,h),0.),12.),fr=pow(1.-max(dot(n,e),0.),3.),fill=max(dot(n,normalize(vec3(-.6,.7,.4))),0.);
  vec3 sheen=.5+.5*cos(6.283*(vec3(0.,.33,.6)+fr*.9+dot(n,e)*.6)); vec3 sky=mix(vec3(.05,.08,.28),vec3(.5,.74,1.),smoothstep(-.2,.9,r.y));
  vec3 o=c*(.4+.72*dif+.26*fill)+sky*(.05+fr*.5)+vec3(1.,.87,.64)*(sp*(.5+gold*.7)+sh*(.1+gold*.3))+sheen*c*fr*.55*(1.-gold)+c*vLit*.5+vD*gold*(1.-metal)*.1;
  gl_FragColor=vec4(o,1.); }` }));
  mesh.frustumCulled = false; return { mesh, U, tris: idx.length / 3 };
};

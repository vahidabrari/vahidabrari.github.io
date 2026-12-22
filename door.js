// The last chapter: a tiled Iranian doorway with its two knockers, the ring and the bar. It knocks, then opens onto light.
window.makeDoor = small => {
  const TAU = Math.PI * 2, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), C = Object.fromEntries(Object.entries({ cream: '#f8f0de', gold: '#ffb545', brass: '#e59a2c', teal: '#07b09c', aqua: '#33d6cc', sky: '#1494e4', blue: '#2f5ced', lapis: '#1a3bb4', night: '#0f2168', wood: '#8a4a26', oak: '#a8602f', dark: '#54290f', red: '#cf2d30', pink: '#ee3a95', orange: '#ee8a34', violet: '#6c4fe0', mist: '#0a6f7c' }).map(([k, v]) => [k, rgb(v)]));
  let seed = 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pos = [], nor = [], cen = [], ran = [], col = [], mat = [];
  const push = (p, n, c, r, k, part, metal) => { pos.push(...p); nor.push(n[0] * 127, n[1] * 127, n[2] * 127); cen.push(...c); ran.push(...r); col.push(...k); mat.push(part, metal); };
  // a cut piece with a bevelled edge, lying in the plane of the door
  const piece = (pts, z, h, c, part = 0, bev = .028, gap = .012) => {
    const n = pts.length, g = [0, 1].map(k => pts.reduce((a, p) => a + p[k], 0) / n), r = [rnd() * 255, rnd() * 255, rnd() * 255], s = .93 + rnd() * .14, k = c.map(v => Math.min(255, v * s)), q = pts.map(p => [p[0] - g[0], p[1] - g[1]]), pull = (p, d) => { const l = Math.hypot(...p) || 1, f = 1 - Math.min(.55, d / l); return [p[0] * f, p[1] * f]; }, o = [g[0], g[1], z + h];
    const area = pts.reduce((a, p, i) => { const b = pts[(i + 1) % n]; return a + p[0] * b[1] - b[0] * p[1]; }, 0); if (area < 0) q.reverse(); const hi = q.map(p => pull(p, gap + bev)), lo = q.map(p => pull(p, gap)), A = (p, zz, nn) => push([p[0], p[1], zz], nn, o, r, k, part, 0);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ex = hi[j][1] - hi[i][1], ey = hi[i][0] - hi[j][0], l = Math.hypot(ex, ey) || 1, N = [ex / l * .78, ey / l * .78, .62], F = [0, 0, 1]; A([0, 0], 0, F); A(hi[i], 0, F); A(hi[j], 0, F); A(hi[i], 0, N); A(lo[i], -h, N); A(lo[j], -h, N); A(hi[i], 0, N); A(lo[j], -h, N); A(hi[j], 0, N); }
  };
  const solid = (g, c, part, x, y, z, metal = 0, at) => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, q = g.attributes.normal, o = at || [x, y, z], r = [rnd() * 255, rnd() * 255, rnd() * 255]; for (let i = 0; i < p.count; i++) push([p.getX(i) + x - o[0], p.getY(i) + y - o[1], p.getZ(i) + z - o[2]], [q.getX(i), q.getY(i), q.getZ(i)], o, r, c, part, metal); };
  const rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const star = (x, y, r, k = .72, off = 0) => [...Array(16)].map((_, i) => { const a = i / 16 * TAU + off, q = i % 2 ? r * k : r; return [x + Math.sin(a) * q, y + Math.cos(a) * q]; });

  const HW = 1.42, BASE = -3.05, SP = .5, RISE = 1.72, rise = u => RISE * (Math.pow(1 - Math.pow(u, 2.3), .62) * .74 + (1 - u) * .26), top = x => SP + rise(Math.min(1, Math.abs(x) / HW)), OX = 2.42, OY = 3.0;
  // the opening's outline, walked from the foot of one side over the arch to the other
  const line = []; for (let y = BASE; y < SP; y += .05) line.push([-HW, y]); for (let i = 0; i <= 90; i++) { const x = -HW + i / 90 * HW * 2; line.push([x, top(x)]); } for (let y = SP; y > BASE; y -= .05) line.push([HW, y]);
  const len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const total = len[len.length - 1];
  const walk = d => { d = Math.max(0, Math.min(total - 1e-4, d)); let i = 1; while (len[i] < d) i++; const t = (d - len[i - 1]) / (len[i] - len[i - 1]), a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const off = (d, w) => { const p = walk(d); return [p[0] + p[2] * w, p[1] + p[3] * w]; };
  const band = (w0, w1, n, z, h, tint) => { for (let i = 0; i < n; i++) { const a = i / n * total, b = (i + 1) / n * total; piece([off(a, w0), off(b, w0), off(b, w1), off(a, w1)], z, h, tint(i), 0, .016, .006); } };

  // ---- frame: a dark bed, star-and-cross tiles, and bands that follow the arch
  { const s = new THREE.Shape(); s.moveTo(-OX, BASE); s.lineTo(OX, BASE); s.lineTo(OX, OY); s.lineTo(-OX, OY); s.lineTo(-OX, BASE); const hole = new THREE.Path(); line.forEach((p, i) => hole[i ? 'lineTo' : 'moveTo'](p[0], Math.max(p[1], BASE + .001))); s.holes.push(hole); solid(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), C.night, 0, 0, 0, -.3); }
  const T = small ? .46 : .4, clear = (x, y, m) => Math.abs(x) < OX - .2 - m && y < OY - .2 - m && y > BASE + .1 && (y < SP ? Math.abs(x) - HW > .3 + m : (() => { let d = 9; for (let i = 0; i < line.length; i += 2) d = Math.min(d, Math.hypot(line[i][0] - x, line[i][1] - y)); return d > .3 + m && (y > top(x) || Math.abs(x) > HW); })());
  const nx = Math.ceil(OX / T) + 1, hue = [C.teal, C.sky, C.blue, C.orange, C.pink, C.violet];
  for (let i = -nx; i <= nx; i++) for (let j = -12; j <= 12; j++) {
    const x = i * T, y = .2 + j * T; if (clear(x, y, -.02)) { const c = hue[((i * i + j * 2) % 6 + 6) % 6]; piece(star(x, y, T * .52, .765), .0, .09, C.cream); piece(star(x, y, T * .42, .765), .05, .09, c, 0, .02, 0); piece(star(x, y, T * .17, .72, .2), .11, .06, C.gold, 0, .012, 0); }
    const a = x + T / 2, b = y + T / 2; if (clear(a, b, -.02)) { const h = T * .5, w = T * .2, X = [[0, h], [w, w], [h, 0], [w, -w], [0, -h], [-w, -w], [-h, 0], [-w, w]].map(p => [a + p[0] * .96, b + p[1] * .96]); piece(X, .0, .07, C.lapis); piece([[0, h * .5], [h * .5, 0], [0, -h * .5], [-h * .5, 0]].map(p => [a + p[0], b + p[1]]), .05, .06, C.aqua, 0, .02, 0); }
  }
  band(.03, .1, small ? 60 : 96, .02, .2, i => i % 2 ? C.gold : C.cream); band(.11, .24, small ? 40 : 60, .02, .14, i => i % 3 == 0 ? C.orange : i % 3 == 1 ? C.teal : C.lapis); band(.25, .3, small ? 60 : 96, .02, .18, () => C.cream);
  for (const [w, t, z] of [[.13, C.teal, .16], [.05, C.gold, .2]]) { const x = OX - (w == .13 ? .08 : .185), y = OY - (w == .13 ? .08 : .185), m = 17, k = 26; for (let i = 0; i < m; i++) piece(rect(-x + (i + .5) / m * x * 2, y, x * 2 / m, w), .0, z, i % 2 ? t : w == .13 ? C.blue : C.cream, 0, .016, .006); for (const s of [-1, 1]) for (let i = 0; i < k; i++) piece(rect(s * x, BASE + (i + .5) / k * (y - BASE), w, (y - BASE) / k), .0, z, i % 2 ? t : w == .13 ? C.blue : C.cream, 0, .016, .006); }
  for (const [y, w, d, c] of [[BASE - .09, 5.1, .75, C.cream], [BASE - .26, 5.6, 1.15, C.lapis]]) for (let i = 0; i < 9; i++) solid(new THREE.BoxGeometry(w / 9 - .02, .15, d), i % 2 ? c : c.map(v => v * .86), 0, -w / 2 + (i + .5) * w / 9, y, d / 2 - .4);

  // ---- two leaves of carved wood, with panels, studs and the knockers
  const kn = [];
  for (const e of [-1, 1]) {
    const part = e < 0 ? 1 : 2, X0 = .012, X1 = HW - .015, mid = e * (X0 + X1) / 2, s = new THREE.Shape(), Q = x => x * e; s.moveTo(Q(X0), BASE + .02); s.lineTo(Q(X1), BASE + .02); s.lineTo(Q(X1), SP); for (let i = 30; i >= 0; i--) { const x = X0 + (X1 - X0) * i / 30; s.lineTo(Q(x), top(x) - .015); }
    solid(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }), C.wood, part, 0, 0, -.24, 0, [mid, -.7, -.12]);
    const Z = -.12, w = X1 - X0;
    for (const [x, ww] of [[e * (X0 + .06), .1], [e * (X1 - .06), .1]]) for (let i = 0; i < 9; i++) { const y0 = BASE + .06, y1 = Math.min(top(x) - .1, Math.abs(x) > 1 ? SP + .55 : 2.05), h = (y1 - y0) / 9; piece(rect(x, y0 + (i + .5) * h, ww, h), Z, .06, i % 2 ? C.oak : C.wood, part, .014, .003); }
    const panels = [[-2.4, .98], [-.95, .98], [.42, .98]]; panels.forEach(([y, h], p) => {
      const W = w - .3; for (const k of [-1, 1]) { piece(rect(mid, y + k * (h / 2 - .035), W, .07), Z, .1, C.gold, part, .014, .003); piece(rect(mid + k * (W / 2 - .035), y, .07, h - .14), Z, .1, C.gold, part, .014, .003); }
      piece(rect(mid, y, W - .14, h - .14), Z, .03, [C.mist, C.lapis, C.mist][p], part, .02, .002);
      const R = .4; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, pt = (r, d) => [mid + Math.sin(a + d) * r, y + Math.cos(a + d) * r]; piece([pt(R * .52, 0), pt(R * .82, .24), pt(R * 1.04, 0), pt(R * .82, -.24)], Z + .03, .06, i % 2 ? C.aqua : C.cream, part, .016, .002); const b = a + TAU / 16, qt = (r, d) => [mid + Math.sin(b + d) * r, y + Math.cos(b + d) * r]; piece([qt(R * .55, 0), qt(R * .8, .13), qt(R * .98, 0), qt(R * .8, -.13)], Z + .03, .045, [C.orange, C.red, C.pink][p], part, .012, .002); }
      piece(star(mid, y, R * .5, .72), Z + .04, .08, [C.teal, C.gold, C.sky][p], part, .024, .002); piece(star(mid, y, R * .22, .7), Z + .1, .05, C.cream, part, .014, 0);
      for (const cx of [-1, 1]) for (const cy of [-1, 1]) piece([[mid + cx * (W / 2 - .09), y + cy * (h / 2 - .09)], [mid + cx * (W / 2 - .27), y + cy * (h / 2 - .09)], [mid + cx * (W / 2 - .09), y + cy * (h / 2 - .27)]], Z + .03, .05, C.orange, part, .014, 0);
    });
    piece([[mid - e * .36, 1.03], [mid + e * .36, 1.03], [mid + e * .28, 1.26], [mid - e * .36, 1.66]].map(p => p), Z, .06, C.lapis, part, .024, 0); piece(star(mid - e * .13, 1.24, .15, .72), Z + .05, .06, C.gold, part, .016, 0);
    // rows of studs between the panels
    for (const y of [-2.98 + .07, -1.68, -.22]) for (let i = 0; i < 5; i++) solid(new THREE.SphereGeometry(.058, 12, 8), C.brass, part, e * (X0 + .17 + i * (w - .34) / 4), y, Z + .02, 1);
    // knockers: a ring on one leaf, a heavy bar on the other
    const kx = e * .3, ky = -.22, kz = Z + .05; const K = e < 0 ? 3 : 4; kn.push([kx, ky + .1, kz + .1]);
    piece(star(kx, ky + .02, .24, .74), Z + .03, .07, C.gold, part, .02, 0); solid(new THREE.SphereGeometry(.075, 16, 12), C.gold, part, kx, ky + .1, kz + .07, 1); const o = [kx, ky + .1, kz + .1];
    if (e < 0) { solid(new THREE.TorusGeometry(.19, .034, 12, 40), C.brass, K, kx, ky - .09, kz + .11, 1, o); solid(new THREE.SphereGeometry(.058, 14, 10), C.gold, K, kx, ky - .28, kz + .11, 1, o); }
    else { solid(new THREE.CylinderGeometry(.04, .072, .42, 16), C.brass, K, kx, ky - .1, kz + .11, 1, o); solid(new THREE.SphereGeometry(.088, 16, 12), C.gold, K, kx, ky - .32, kz + .11, 1, o); solid(new THREE.TorusGeometry(.056, .016, 8, 20).rotateX(Math.PI / 2), C.gold, K, kx, ky - .06, kz + .11, 1, o); }
  }

  const g = new THREE.BufferGeometry(), A = (k, a, s, Ty, n) => g.setAttribute(k, new THREE.BufferAttribute(new Ty(a), s, n)); A('position', pos, 3, Float32Array); A('normal', nor, 3, Int8Array, true); A('aC', cen, 3, Float32Array); A('aR', ran, 3, Uint8Array, true); A('aCol', col, 3, Uint8Array, true); A('aM', mat, 2, Float32Array);
  const U = { uIn: { value: 0 }, uOpen: { value: 0 }, uKnock: { value: 0 }, uT: { value: 0 }, uPtr: { value: new THREE.Vector2(99, 99) }, uL: { value: new THREE.Vector3() }, uK: { value: kn.map(k => new THREE.Vector3(...k)) } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec3 aC,aR,aCol; attribute vec2 aM; uniform float uIn,uOpen,uKnock,uT; uniform vec2 uPtr; uniform vec3 uK[2]; varying vec3 vN,vC,vV; varying float vLit,vM,vWarm;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 spin(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
vec3 bone(vec3 p,float w){ float k=aM.x; if(k>2.5){ vec3 o=k<3.5?uK[0]:uK[1]; p-=o*w; p.yz=rot(p.yz,-uKnock); p+=o*w; } if(k>.5){ float s=(k<1.5||(k>2.5&&k<3.5))?-1.:1.; vec3 h=vec3(s*1.41,0.,-.2); p-=h*w; p.xz=rot(p.xz,-s*uOpen); p+=h*w; } return p; }
void main(){ vec3 c=bone(aC,1.),l=bone(position,0.),n=bone(normal,0.),ax=normalize(aR-.5+vec3(.01));
  float t=clamp((uIn*1.8-aR.x*.3-(aC.y+3.)*.085-step(.5,aM.x)*.12)/.55,0.,1.),e=1.-pow(1.-t,3.),away=1.-e; vec3 far=c*1.4+vec3((aR.xy-.5)*vec2(9.,7.),mix(-3.,5.,aR.z)); vec3 q=mix(c,far,away); float a=away*(3.+aR.y*6.),size=smoothstep(0.,.25,uIn-aR.z*.15);
  vec4 cv=modelViewMatrix*vec4(q,1.); vec2 d=cv.xy/(-cv.z)-uPtr; float f=exp(-dot(d,d)*300.)*(1.-step(.5,aM.y))*step(aM.x,.5)*step(length(l),.6); cv.z+=f*.22; a+=f*(aR.x-.5)*.8;
  vec4 v=cv+modelViewMatrix*vec4(spin(l,ax,a)*size,0.); vN=normalize(normalMatrix*(spin(n,ax,a)+(aR-.5)*.09*(1.-aM.y))); vC=aCol; vV=v.xyz; vM=aM.y; vLit=f*.35+t*(1.-t); vWarm=exp(-max(max(abs(q.x+l.x)-1.42,(q.y+l.y-1.5)*.55),0.)*2.4)*smoothstep(0.,.8,uOpen)*(aM.x<.5?1.:.45); gl_Position=projectionMatrix*v; }`, fragmentShader: `
uniform vec3 uL; varying vec3 vN,vC,vV; varying float vLit,vM,vWarm;
void main(){ vec3 n=normalize(vN),e=normalize(-vV); if(dot(n,e)<0.)n=-n; vec3 L=normalize(uL-vV),h=normalize(L+e),r=reflect(-e,n); float dif=max(dot(n,L),0.),sp=pow(max(dot(n,h),0.),80.),sh=pow(max(dot(n,h),0.),12.),fr=pow(1.-max(dot(n,e),0.),3.); vec3 sky=mix(vec3(.05,.09,.26),vec3(.5,.76,1.),smoothstep(-.2,.9,r.y));
  vec3 c=vC*(.38+.8*dif)+sky*(.03+fr*.4+vM*.12)+vec3(1.,.87,.62)*(sp*(.45+vM*.6)+sh*(.09+vM*.35))+vC*vLit*.5+(vC*.55+vec3(.22,.12,.03))*vWarm*.75; gl_FragColor=vec4(c,1.); }` }));
  // what is behind the door: light
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 6.25), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uOpen,uT; varying vec2 p; void main(){ vec2 o=p-vec2(-.35,-.1); float a=atan(o.x,o.y),d=length(o*vec2(1.15,.62)); float ray=.5+.5*sin(a*16.+uT*.25); vec3 c=mix(vec3(1.,.97,.86),vec3(1.,.72,.3),smoothstep(.05,1.15,d)); c=mix(c,vec3(.86,.36,.16),smoothstep(.95,2.1,d)); c+=vec3(.16,.1,.03)*ray*smoothstep(.25,.9,d); gl_FragColor=vec4(c*mix(.25,1.,smoothstep(0.,.5,uOpen)),1.); }` }));
  glow.position.set(.35, -.37, -1.75); mesh.add(glow); mesh.frustumCulled = glow.frustumCulled = false; return { mesh, U, glow };
};

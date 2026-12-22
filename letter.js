// The last chapter: one clean envelope in the colours of the portfolio. It opens and the letter slides out.
window.makeLetter = small => {
  const TAU = Math.PI * 2, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), C = Object.fromEntries(Object.entries({ cream: '#f8f0de', gold: '#ffb545', brass: '#e59a2c', teal: '#07b09c', aqua: '#33d6cc', sky: '#1494e4', blue: '#2f5ced', lapis: '#1a3bb4', night: '#0f2168', stone: '#d9a066', sand: '#edc58d', dark: '#a8683a', red: '#cf2d30', pink: '#ee3a95', rose: '#f08bbb', plum: '#8d2430', indigo: '#6a4fd0', white: '#fffdf7', paper: '#efe8da', fold: '#dfd6c4', orange: '#ee8a34', violet: '#6c4fe0', mist: '#0a6f7c' }).map(([k, v]) => [k, rgb(v)]));
  let seed = 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pos = [], nor = [], cen = [], ran = [], col = [], mat = [];
  const push = (p, n, c, r, k, part, metal) => { pos.push(...p); nor.push(n[0] * 127, n[1] * 127, n[2] * 127); cen.push(...c); ran.push(...r); col.push(...k); mat.push(part, metal); };
  // a cut piece with a bevelled edge, lying in the plane of the door
  const piece = (pts, z, h, c, part = 0, bev = .028, gap = .012, rr, at) => {
    const n = pts.length, g = [0, 1].map(k => pts.reduce((a, p) => a + p[k], 0) / n), r = rr || [rnd() * 255, rnd() * 255, rnd() * 255], s = .93 + rnd() * .14, k = c.map(v => Math.min(255, v * s)), q = pts.map(p => [p[0] - g[0], p[1] - g[1]]), pull = (p, d) => { const l = Math.hypot(...p) || 1, f = 1 - Math.min(.55, d / l); return [p[0] * f, p[1] * f]; }, o = at || [g[0], g[1], z + h], D = [g[0] - o[0], g[1] - o[1], z + h - o[2]];
    const area = pts.reduce((a, p, i) => { const b = pts[(i + 1) % n]; return a + p[0] * b[1] - b[0] * p[1]; }, 0); if (area < 0) q.reverse(); const hi = q.map(p => pull(p, gap + bev)), lo = q.map(p => pull(p, gap)), A = (p, zz, nn) => push([p[0] + D[0], p[1] + D[1], zz + D[2]], nn, o, r, k, part, 0);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ex = hi[j][1] - hi[i][1], ey = hi[i][0] - hi[j][0], l = Math.hypot(ex, ey) || 1, N = [ex / l * .78, ey / l * .78, .62], F = [0, 0, 1]; A([0, 0], 0, F); A(hi[i], 0, F); A(hi[j], 0, F); A(hi[i], 0, N); A(lo[i], -h, N); A(lo[j], -h, N); A(hi[i], 0, N); A(lo[j], -h, N); A(hi[j], 0, N); }
  };
  const solid = (g, c, part, x, y, z, metal = 0, at) => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, q = g.attributes.normal, o = at || [x, y, z], r = [rnd() * 255, rnd() * 255, rnd() * 255]; for (let i = 0; i < p.count; i++) push([p.getX(i) + x - o[0], p.getY(i) + y - o[1], p.getZ(i) + z - o[2]], [q.getX(i), q.getY(i), q.getZ(i)], o, r, c, part, metal); };
  const rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const star = (x, y, r, k = .72, off = 0) => [...Array(16)].map((_, i) => { const a = i / 16 * TAU + off, q = i % 2 ? r * k : r; return [x + Math.sin(a) * q, y + Math.cos(a) * q]; });

  // the rosette and the nine colours of the portfolio
  const turn = (p, k) => p.map(([x, y]) => [[x, y], [y, -x], [-x, -y], [-y, x]][k]), kite = [[-43, 139], [0, 157], [43, 139], [43, 111], [0, 83]], corner = [[58, 58], [58, 130], [100, 126], [126, 100], [130, 58]], ring = [C.plum, C.sky, C.blue, C.indigo, C.pink, C.rose, C.orange, C.red];
  const rosette = (x, y, z, r, part) => { const S = r / 157, at = p => p.map(q => [x + q[0] * S, y + q[1] * S]); ring.forEach((c, i) => piece(at(turn(i % 2 ? corner : kite, i >> 1)), z, .035, c, part, .02, 0)); piece(star(x, y, 60 * S, .77), z, .045, C.teal, part, .02, 0); };
  const W = 2.45, T = 1.45, B = -1.75, M = -.2, flat = (pts, z, c, part, h = .03) => piece(pts, z, h, c, part, .02, 0);
  // part 0 envelope, 1 flap, 2 letter, 3 loose tiles
  flat([[-W, B], [W, B], [W, T], [-W, T]], -.2, C.lapis, 0, .06);
  flat([[-W, T], [-W, B], [-.12, M - .06]], .0, C.paper, 0, .05); flat([[W, B], [W, T], [.12, M - .06]], .0, C.paper, 0, .05); flat([[-W, B], [W, B], [.16, M + .16], [-.16, M + .16]], .05, C.white, 0, .05);
  // the strip of tiles from the portfolio's cover
  const nine = [C.sky, C.blue, C.indigo, C.pink, C.rose, C.orange, C.red, C.plum, C.teal]; for (let i = 0; i < 9; i++) { const x = (i - 4) * .44, s = i % 2 ? -1 : 1, y = B + .3; flat([[-.2, .02], [0, .16], [.2, .02], [.2, -.07], [0, -.16], [-.2, -.07]].slice(0, 6).map((p, k) => k < 3 ? [x + p[0], y + s * p[1]] : k == 4 ? null : [x + p[0], y + s * p[1]]).filter(Boolean), .1, nine[i], 0, .04); }
  // flap: white outside, turquoise lining inside, closed with the green star
  flat([[-W, T], [0, M - .12], [W, T]], .1, C.white, 1, .03); flat([[-W * .93, T - .02], [W * .93, T - .02], [0, M + .04]], .04, C.teal, 1, .015); for (let i = 0; i < 5; i++) flat(star((i - 2) * .56, T - .3 - (i == 2 ? .1 : 0), .17, .75), .025, i % 2 ? C.aqua : C.gold, 1, .012); for (const e of [-1, 1]) flat(star(e * .3, T - .78, .15, .75), .025, C.aqua, 1, .012);
  flat(star(0, M + .1, .3, .78), .16, C.teal, 1, .06); flat(star(0, M + .1, .12, .74), .2, C.white, 1, .04);
  // letter
  flat([[-2.08, -1.55], [2.08, -1.55], [2.08, 1.02], [1.78, 1.32], [-2.08, 1.32]], -.07, C.white, 2, .03); rosette(-1.3, .62, -.03, .5, 2);
  [[.86, 1.75, C.blue, .1], [.6, 1.35, C.mist, .055], [.42, 1.6, C.mist, .055], [.24, 1.1, C.mist, .055]].forEach(([y, l, c, h]) => flat(rect(-.55 + l / 2, y, l, h), -.035, c, 2, .02));
  // a few tiles in the air around it
  nine.concat(nine.slice(0, small ? 1 : 5)).forEach((c, i) => { const r = [(i / 14) * 255, rnd() * 255, rnd() * 255], k = .16 + rnd() * .1; piece([[-k, .02], [0, k * .8], [k, .02], [k, -k * .45], [0, -k * 1.05], [-k, -k * .45]].filter((_, j) => j != 1), 0, .07, c, 3, .02, 0, r, [0, 0, 0]); });

  const g = new THREE.BufferGeometry(), A = (k, a, s, Ty, n) => g.setAttribute(k, new THREE.BufferAttribute(new Ty(a), s, n)); A('position', pos, 3, Float32Array); A('normal', nor, 3, Int8Array, true); A('aC', cen, 3, Float32Array); A('aR', ran, 3, Uint8Array, true); A('aCol', col, 3, Uint8Array, true); A('aM', mat, 2, Float32Array);
  const U = { uIn: { value: 0 }, uFlap: { value: 0 }, uRise: { value: 0 }, uT: { value: 0 }, uL: { value: new THREE.Vector3() } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec3 aC,aR,aCol; attribute vec2 aM; uniform float uIn,uFlap,uRise,uT; varying vec3 vN,vC,vV; varying float vLit,vM,vWarm;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 spin(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
void main(){ vec3 p=aC+position,n=normal,q; vWarm=0.; vM=0.; float e=1.;
  if(aM.x>2.5){ float a=aR.x*6.6+uT*.1,r=2.9+aR.y*.7; q=vec3(cos(a)*r,sin(a)*r*.86+.35,sin(a*2.+aR.z*6.)*.7); vec3 ax=normalize(aR-.5+vec3(.1)); float w=uT*(.25+aR.z*.3)+aR.y*6.; q+=spin(position,ax,w)*smoothstep(.5,.95,uIn); n=spin(normal,ax,w); }
  else { q=p; if(aM.x>1.5)q.y+=uRise*1.75-.02; else if(aM.x>.5){ q.y-=1.45; q.yz=rot(q.yz,uFlap*3.02); n.yz=rot(n.yz,uFlap*3.02); q.y+=1.45; }
    float t=clamp(uIn*1.5-aR.x*.25-length(aC.xy)*.05,0.,1.); e=1.-pow(1.-t,3.); q+=vec3((aR.xy-.5)*vec2(7.,5.),(aR.z-.3)*5.)*(1.-e); q=mix(aC,q,mix(smoothstep(0.,.4,t),1.,step(1.,t))); }
  vC=aCol; vec4 v=modelViewMatrix*vec4(q,1.); vV=v.xyz; vN=normalize(normalMatrix*n); vLit=0.; gl_Position=projectionMatrix*v; }`, fragmentShader: `
uniform vec3 uL; varying vec3 vN,vC,vV; varying float vLit,vM,vWarm;
void main(){ vec3 n=normalize(vN),e=normalize(-vV); if(dot(n,e)<0.)n=-n; vec3 L=normalize(uL-vV),h=normalize(L+e),r=reflect(-e,n); float dif=max(dot(n,L),0.),sp=pow(max(dot(n,h),0.),80.),sh=pow(max(dot(n,h),0.),12.),fr=pow(1.-max(dot(n,e),0.),3.); vec3 sky=mix(vec3(.05,.09,.26),vec3(.5,.76,1.),smoothstep(-.2,.9,r.y));
  vec3 c=vC*(.38+.8*dif)+sky*(.03+fr*.4+vM*.12)+vec3(1.,.87,.62)*(sp*(.45+vM*.6)+sh*(.09+vM*.35))+vC*vLit*.5+(vC*.55+vec3(.22,.12,.03))*vWarm*.75; gl_FragColor=vec4(c,1.); }` }));
  mesh.frustumCulled = false; return { mesh, U };
};

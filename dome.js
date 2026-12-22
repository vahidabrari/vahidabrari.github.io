// Iranian tilework: a dome of separately cut, glazed tiles. Every piece is its own small solid; the shader flies it to its place.
// Nine spiral arms, one for each part of the story; the last arm is left open on purpose.
window.makeDome = (small, still) => {
  const K = small ? 27 : 36, arm = K / 9, R = 3.95, Z = 1.14, unit = Math.PI / K, m0 = .1, rows = Math.floor((2.42 - m0) / unit / 1.5);
  const hue = [4, 8, 7, 9, 11, 10, 6, 12, 5], css = { 4: '#00b8a3', 8: '#6a4fd0', 7: '#3f6ff0', 9: '#ee3a95', 11: '#f0964a', 10: '#f493c0', 6: '#0a94e6', 12: '#e0322f', 5: '#a32b3c' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), cream = rgb('#f6efdf'), gold = rgb('#ffb545'), lapis = rgb('#16339c'), night = rgb('#0c1c5e'), teal = rgb('#0c9f9b');
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = [], nor = [], cen = [], ran = [], col = [], tag = []; let count = 0;
  // a point of the unrolled dome: a = angle, m = height on a Mercator scale, so every tile keeps its shape while it shrinks
  const at = (a, m, h) => { const f = Math.asin(Math.tanh(m)), c = Math.cos(f), s = Math.sin(f), l = Math.hypot(c, s / Z), n = [-c * Math.cos(a) / l, -c * Math.sin(a) / l, s / Z / l], k = h * R * c * unit; return { p: [R * c * Math.cos(a) + n[0] * k, R * c * Math.sin(a) + n[1] * k, -R * Z * s + n[2] * k], n }; };
  const piece = (pts, cx, cm, h, part, rowT, c, gap = .035, bevel = .055, tall = .16) => {
    let gx = 0, gy = 0; pts.forEach(p => { gx += p[0] / pts.length; gy += p[1] / pts.length; });
    const pull = (p, d) => { const x = p[0] - gx, y = p[1] - gy, l = Math.hypot(x, y) || 1, k = 1 - Math.min(.6, d / l); return [gx + x * k, gy + y * k]; }, W = (p, z) => at(cx + p[0] * unit, cm + p[1] * unit, z);
    const o = W([gx, gy], h), r = [rnd(), rnd(), rnd()], lo = pts.map(p => W(pull(p, gap), h - tall)), hi = pts.map(p => W(pull(p, gap + bevel), h)), n = pts.length;
    const shade = .9 + rnd() * .2, cc = c.map(v => Math.min(255, v * shade));
    const add = (v, nn) => { pos.push(v.p[0] - o.p[0], v.p[1] - o.p[1], v.p[2] - o.p[2]); nor.push(nn[0] * 127, nn[1] * 127, nn[2] * 127); cen.push(...o.p); ran.push(r[0] * 255, r[1] * 255, r[2] * 255); col.push(...cc); tag.push(part, rowT); };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, A = hi[i], B = hi[j], C = lo[i], D = lo[j]; add(o, o.n); add(A, o.n); add(B, o.n);
      const e = [(A.p[0] + B.p[0]) / 2 - o.p[0], (A.p[1] + B.p[1]) / 2 - o.p[1], (A.p[2] + B.p[2]) / 2 - o.p[2]], l = Math.hypot(...e) || 1, s = o.n.map((v, q) => v * .55 + e[q] / l * .83);
      add(A, s); add(C, s); add(D, s); add(A, s); add(D, s); add(B, s);
    }
    count++;
  };
  const lobe = (n, r0, r1, off = 0, sy = 1) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 + off, r = i % 2 ? r0 : r1; return [Math.sin(a) * r, Math.cos(a) * r * sy]; });
  const leaf = (a, r0, r1, w) => [[0, r0], [w * .75, r0 + (r1 - r0) * .3], [w, r0 + (r1 - r0) * .55], [w * .5, r0 + (r1 - r0) * .84], [0, r1], [-w * .5, r0 + (r1 - r0) * .84], [-w, r0 + (r1 - r0) * .55], [-w * .75, r0 + (r1 - r0) * .3]].map(([x, y]) => [(x * Math.cos(a) + y * Math.sin(a)) * .92, (y * Math.cos(a) - x * Math.sin(a)) * 1.22]);
  const mod = (a, b) => (a % b + b) % b, T = [0, 1.5], RT = [1, 0], B = [0, -1.5], L = [-1, 0], sc = (p, k) => [p[0] * k, p[1] * k];
  for (let j = 0; j < rows; j++) for (let i = 0; i < K; i++) {
    const x = i + (j % 2) / 2, a = mod(Math.round(x + j / 2), K), b = mod(Math.round(x - j / 2), K), k = Math.floor(a / arm), H = rgb(css[hue[k]]), cx = x * 2 * unit, cm = m0 + j * 1.5 * unit, q = (piece.bind(null)), t = j / rows, put = (pts, h, c, ...r) => piece(pts, cx, cm, h, k, t, c, ...r), odd = (b + a) % 2;
    const V = [T, RT, B, L]; V.forEach((v, n) => { const w = V[(n + 1) % 4]; put([v, w, sc(w, .9), sc(v, .9)], .2, odd ? cream : teal, .012, .025); });
    put(V.map(v => sc(v, .9)), .06, odd ? lapis : H.map(v => v * .5), .02, .03);
    if (odd) {
      for (let n = 0; n < 8; n++) put(leaf(n * Math.PI / 4, .15, n % 4 == 0 ? .98 : n % 2 == 0 ? .7 : .54, .15), .24, n % 2 ? cream : H, .006, .03);
      put(lobe(8, .13, .17), .34, gold, 0, .03);
    } else {
      put(lobe(small ? 16 : 24, .43, .53, 0, 1.3), .18, H, .01, .04); put(lobe(16, .2, .36, 0, 1.25), .3, cream, 0, .035); put(lobe(8, .12, .16), .4, k == 4 || k == 0 ? lapis : gold, 0, .03);
      for (const s of [1, -1]) put([[0, .78 * s], [.13, .95 * s], [0, 1.16 * s], [-.13, .95 * s]], .2, gold, 0, .03);
    }
  }
  // springing line: half cells, then two bands
  for (let i = 0; i < K; i++) { const x = i + .5, k = Math.floor(mod(Math.round(x - .5), K) / arm); piece([L, T, RT].map(p => [p[0], p[1] - 0]), x * 2 * unit, m0 - 1.5 * unit, .1, k, 0, rgb(css[hue[k]]), .05); }
  for (let i = 0; i < K * 2; i++) { const k = Math.floor(mod(i / 2, K) / arm), c = (i + .5) * unit; piece([[-.5, .4], [.5, .4], [.5, -.4], [-.5, -.4]], c, m0 - 2 * unit, .2, k, 0, i % 2 ? cream : lapis); piece([[-.5, .3], [.5, .3], [.5, -.3], [-.5, -.3]], c, m0 - 2.75 * unit, .2, k, 0, i % 2 ? teal : gold); }
  // crown: a sunburst
  const top = m0 + ((rows - 1) * 1.5 + 1.5) * unit, S = 18, ring = (n, r0, r1, c, h, off) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2, d = Math.PI / n, m = r => { const s = Math.sqrt(1 - r * r); return Math.atanh(s); }, mid = (r0 + r1) / 2; piece([[0, m(r1)], [d * .8, m(mid)], [0, m(r0)], [-d * .8, m(mid)]].map(([x, y]) => [x / unit, y / unit]), a, 0, h, 7, 1, c(i), .05, .12); } }, rr = 1 / Math.cosh(top) * 1.12;
  ring(S, rr * .42, rr, i => i % 2 ? gold : cream, .9, 0); ring(S, rr * .5, rr * 1.12, () => teal, .2, .5); ring(9, .012, rr * .5, i => rgb(css[hue[i]]), 1.6, 0);

  const g = new THREE.BufferGeometry(), A = (n, a, s, Ty, norm) => g.setAttribute(n, new THREE.BufferAttribute(new Ty(a), s, norm));
  A('position', pos, 3, Float32Array); A('normal', nor, 3, Int8Array, true); A('aC', cen, 3, Float32Array); A('aR', ran, 3, Uint8Array, true); A('aCol', col, 3, Uint8Array, true); A('aS', tag, 2, Float32Array);
  const U = { uP: { value: 0 }, uIn: { value: 0 }, uOut: { value: 0 }, uT: { value: 0 }, uHov: { value: -9 }, uPtr: { value: new THREE.Vector2(99, 99) }, uL: { value: new THREE.Vector3() } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec3 aC,aR,aCol; attribute vec2 aS; uniform float uP,uIn,uOut,uT,uHov; uniform vec2 uPtr; varying vec3 vN,vC,vV; varying float vLit;
vec3 spin(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
void main(){
  float s0=.02+aS.x*.083, t=clamp((uP-s0-aS.y*.075-aR.x*.045)/.115,0.,1.), e=1.-pow(1.-t,3.), away=1.-e;
  vec3 in3=normalize(vec3(-aC.xy,-aC.z*.6+.4)), ax=normalize(aR-.5+vec3(.01));
  // before its turn a piece drifts between the viewer and the dome
  vec3 far=vec3((aR.xy-.5)*vec2(11.,8.5),mix(-4.,3.2,aR.z)); far.xy+=vec2(sin(uT*.3+aR.z*40.),cos(uT*.26+aR.x*40.))*.25;
  vec3 c=mix(aC,far,away); float sw=away*e*2.4; c.xy=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*c.xy;
  float a=away*(5.+aR.y*5.+uT*.35), size=mix(.7+aR.y*.6,1.,e);
  float open=aS.x>7.5?e*(1.-smoothstep(.12,.6,aS.y))*step(.18,aR.y):0.;
  c+=in3*open*(.25+aR.z*.8+.12*sin(uT*.8+aR.x*30.)); a+=open*(.5+aR.x*.7)*sin(uT*.5+aR.y*20.);
  float hov=1.-step(.5,abs(aS.x-uHov)); c+=in3*hov*e*.28;
  c+=normalize(vec3(aC.xy,2.+aR.z*5.))*uOut*uOut*(4.+aR.x*8.); a+=uOut*(2.+aR.y*5.); size*=(1.-uOut)*smoothstep(aR.z*.6,aR.z*.6+.4,uIn);
  vec4 cv=modelViewMatrix*vec4(c,1.); vec2 d=cv.xy/(-cv.z)-uPtr; float f=exp(-dot(d,d)*210.)*e; cv.xyz+=normalize((modelViewMatrix*vec4(in3,0.)).xyz)*f*.5; a+=f*(aR.x-.5)*1.5;
  vec4 v=cv+modelViewMatrix*vec4(spin(position,ax,a)*size,0.);
  vN=normalize(normalMatrix*(spin(normal,ax,a)+(aR-.5)*.17)); vC=aCol; vV=v.xyz; vLit=hov*e+f*.6+t*(1.-t)*1.6; gl_Position=projectionMatrix*v;}`, fragmentShader: `
uniform vec3 uL; varying vec3 vN,vC,vV; varying float vLit;
void main(){vec3 n=normalize(vN),e=normalize(-vV); if(dot(n,e)<0.)n=-n;
  vec3 L=uL-vV; float D=length(L); L/=D; vec3 h=normalize(L+e), r=reflect(-e,n);
  float dif=max(dot(n,L),0.)/(1.+D*D*.012), sp=pow(max(dot(n,h),0.),90.), sh=pow(max(dot(n,h),0.),14.), fr=pow(1.-max(dot(n,e),0.),3.);
  vec3 sky=mix(vec3(.05,.08,.26),vec3(.5,.72,1.),smoothstep(-.1,.9,r.y));
  vec3 c=vC*(.42+1.*dif)+sky*(.07+fr*.45)+vec3(1.,.86,.62)*(sp*.95+sh*.17)+vC*vLit*.38;
  gl_FragColor=vec4(c,1.);}` }));
  mesh.frustumCulled = false; mesh.visible = false;
  return { mesh, U, count };
};

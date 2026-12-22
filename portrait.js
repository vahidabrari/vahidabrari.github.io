// The opening portrait: tiles gather into his photograph, in front of the rosette of his portfolio. The face stays a natural photograph; only the coat breaks into tiles.
window.makePortrait = () => {
  const raw = atob(window.FACE), u8 = Uint8Array.from(raw, c => c.charCodeAt(0)), dv = new DataView(u8.buffer), count = dv.getInt32(0, true), S = 1 / 108;
  const pos = [], nor = [], cen = [], ran = [], col = []; let o = 4, seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let q = 0; q < count; q++) {
    const c = [dv.getInt16(o, true) / 50 * S, dv.getInt16(o + 2, true) / 50 * S, dv.getInt16(o + 4, true) / 1e4], m = u8[o + 6], n = m & 63, kind = m >> 6, halo = kind == 1, facet = kind == 2, unit = halo ? 1.2 : facet ? 3 : 6, rgb = [u8[o + 7], u8[o + 8], u8[o + 9]], sx = dv.getInt8(o + 10) / 60, sy = dv.getInt8(o + 11) / 60; o += 12;
    const P = []; for (let i = 0; i < n; i++, o += 2) P.push([dv.getInt8(o) / unit * S, dv.getInt8(o + 1) / unit * S]); if (o % 2) o++;
    const r = [rnd(), rnd(), rnd()], rad = P.reduce((a, p) => a + Math.hypot(...p), 0) / n, g = halo ? .004 : facet ? .006 : rad * .035, bev = halo ? .03 : facet ? .02 : Math.min(.007, rad * .1), tall = halo ? .06 : facet ? .05 : Math.min(.022, rad * .35), l = Math.hypot(sx, sy, 1), N = [sx / l, sy / l, 1 / l];
    const pull = (p, d) => { const L = Math.hypot(...p) || 1, k = 1 - Math.min(.5, d / L); return [p[0] * k, p[1] * k]; }, top = P.map(p => pull(p, g + bev)), low = P.map(p => pull(p, g)), zz = p => -(sx * p[0] + sy * p[1]) * .7;
    const add = (x, y, z, a) => { pos.push(x, y, z); nor.push(a[0] * 127, a[1] * 127, a[2] * 127); cen.push(c[0], c[1], c[2], kind); ran.push(r[0] * 255, r[1] * 255, r[2] * 255); col.push(...(dim ? rgb.map(v => v * .74) : rgb)); };
    let dim = false;
    for (let i = 0; i < n; i++) { const a = top[i], b = top[(i + 1) % n], A = low[i], B = low[(i + 1) % n], ex = (a[0] + b[0]) / 2, ey = (a[1] + b[1]) / 2, el = Math.hypot(ex, ey) || 1, E = [N[0] * .6 + ex / el * .8, N[1] * .6 + ey / el * .8, N[2] * .6];
      add(0, 0, 0, N); add(a[0], a[1], zz(a), N); add(b[0], b[1], zz(b), N); add(a[0], a[1], zz(a), E); add(A[0], A[1], zz(A) - tall, E); add(B[0], B[1], zz(B) - tall, E); add(a[0], a[1], zz(a), E); add(B[0], B[1], zz(B) - tall, E); add(b[0], b[1], zz(b), E); }
    // grout: a slightly larger, darker bed of the same colour under each piece, so the face stays readable
    if (!kind) { dim = true; const bed = P.map(p => [p[0] * 1.22, p[1] * 1.22]); for (let i = 1; i < n - 1; i++) for (const p of [bed[0], bed[i], bed[i + 1]]) add(p[0], p[1], zz(p) - .02, N); }
  }
  const geo = new THREE.BufferGeometry(), set = (k, a, s, T, n) => geo.setAttribute(k, new THREE.BufferAttribute(new T(a), s, n)); set('position', pos, 3, Float32Array); set('normal', nor, 3, Int8Array, true); set('aC', cen, 4, Float32Array); set('aR', ran, 3, Uint8Array, true); set('aCol', col, 3, Uint8Array, true);
  const COV = 'float cov(vec2 p){return (1.-smoothstep(2.4,3.5,-p.y))*(1.-smoothstep(1.9,3.,abs(p.x))*smoothstep(-1.2,-2.2,p.y));}';
  const U = { uPhoto: { value: 0 }, uMap: { value: null }, uIn: { value: 0 }, uOut: { value: 0 }, uT: { value: 0 }, uPtr: { value: new THREE.Vector2(99, 99) }, uL: { value: new THREE.Vector3() } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec4 aC; attribute vec3 aR,aCol; uniform float uIn,uOut,uT,uPhoto; uniform vec2 uPtr; varying vec3 vN,vC,vV; varying float vLit,vHalo;
${COV}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 spin(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
void main(){ float facet=step(1.5,aC.w),halo=step(.5,aC.w)*(1.-facet); vec3 c=aC.xyz; if(aC.w<.5)c.z=0.; vec3 p=position,n=normal,ax=normalize(aR-.5+vec3(.01));
  if(halo>.5){float w=sin(uT*.12)*.16; c.xy=rot(c.xy,w); p.xy=rot(p.xy,w); n.xy=rot(n.xy,w); c.z+=sin(atan(c.x,c.y)*2.-uT*.8)*.07;}
  if(facet>.5){c.z+=.02+.03*sin(uT*.9+aR.x*20.); if(c.x>.95&&aR.y<.22){float k=fract(uT*.06+aR.z);c+=vec3(k*1.5,k*(aR.x*1.5-.2),k*.9);p*=(1.-k)*smoothstep(0.,.1,k);}}
  // gathering, from the face outwards
  float t=clamp((uIn*1.9-aR.x*.4-length(c.xy)*.13-halo*.15)/.6,0.,1.), e=1.-pow(1.-t,3.), away=1.-e;
  vec3 far=vec3(c.xy*1.5+(aR.xy-.5)*vec2(8.,6.),mix(-4.,6.,aR.z)); vec3 q=mix(c,far,away); q.xy=mix(q.xy,rot(q.xy,1.3*away),away); float a=away*(4.+aR.y*6.),size=smoothstep(0.,.3,uIn-aR.z*.15); if(aC.w<.5)size*=1.-uPhoto*smoothstep(.93,.99,cov(aC.xy));
  // the coat is never finished: along the lower edge and one shoulder, tiles come loose and stream away
  if(aC.w<.5){ float edge=max(smoothstep(-2.75,-4.1,c.y),smoothstep(1.7,4.,c.x-.45*c.y-1.1)*smoothstep(-1.3,-2.2,c.y)*.75); if(aR.y<edge){ float k=fract(uT*.075+aR.x); q+=vec3(k*(1.6+aR.z*1.6),k*(.5+aR.x*1.6)-.25*k*k,k*(aR.z*1.8-.3))*e; a+=k*(3.+aR.z*5.); size*=(1.-k)*smoothstep(0.,.12,k); } }
  q+=(normalize(vec3(c.xy,1.+aR.z*3.))*(2.+aR.x*7.)+(aR.yzx-.5)*3.)*uOut*uOut; a+=uOut*(2.+aR.y*6.); size*=1.-smoothstep(.55,1.,uOut);
  vec4 cv=modelViewMatrix*vec4(q,1.); vec2 d=cv.xy/(-cv.z)-uPtr; float f=exp(-dot(d,d)*(halo>.5?300.:620.)); cv.xyz+=vec3(normalize(d+1e-4)*f*.03,f*.2); a+=f*(aR.x-.5)*.9;
  vec4 v=cv+modelViewMatrix*vec4(spin(p,ax,a)*size,0.); vN=normalize(normalMatrix*(spin(n,ax,a)+(aR-.5)*(halo>.5?.12:.1))); vC=aCol; vV=v.xyz; vHalo=max(halo,facet*.8); vLit=f*.25+t*(1.-t); gl_Position=projectionMatrix*v; }`, fragmentShader: `
uniform vec3 uL; varying vec3 vN,vC,vV; varying float vLit,vHalo;
void main(){ vec3 n=normalize(vN),e=normalize(-vV); if(dot(n,e)<0.)n=-n; vec3 L=normalize(uL-vV),h=normalize(L+e),r=reflect(-e,n);
  float dif=max(dot(n,L),0.),sp=pow(max(dot(n,h),0.),80.),sh=pow(max(dot(n,h),0.),12.),fr=pow(1.-max(dot(n,e),0.),3.); vec3 sky=mix(vec3(.05,.08,.28),vec3(.5,.74,1.),smoothstep(-.2,.9,r.y));
  float H=vHalo; gl_FragColor=vec4(vC*mix(.76+.3*dif,.62+.42*dif,H)+sky*(.015+fr*mix(.2,.3,H))+vec3(1.,.9,.76)*(sp*mix(.2,.42,H)+sh*(.03+H*.02))+vC*vLit*.5,1.); }` }));
  // the photograph itself, broken away in small lozenges where the tiles take over
  new THREE.TextureLoader().load('portrait.webp', t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; U.uMap.value = t; });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(760 * S, 799 * S), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv,p;void main(){vUv=uv;p=position.xy+vec2(' + ((380 - 388) * S).toFixed(4) + ',' + ((214.2 - 399.5) * S).toFixed(4) + ');gl_Position=projectionMatrix*modelViewMatrix*vec4(p,.05,1.);}', fragmentShader: `uniform sampler2D uMap; uniform float uPhoto; varying vec2 vUv,p; ${COV}
void main(){ vec4 t=texture2D(uMap,vUv); vec2 q=vec2(p.x+p.y,p.x-p.y)*6.5,i=floor(q); float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),k=cov((vec2(i.x+i.y,i.x-i.y)+vec2(1.,0.))/13.); gl_FragColor=vec4(t.rgb,t.a*uPhoto*step(h*.97+.015,k)); }` }));
  photo.renderOrder = 2; mesh.add(photo); mesh.frustumCulled = photo.frustumCulled = false; return { mesh, U, count };
};

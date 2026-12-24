// Rook die blijft hangen, en daglicht in tenten en loodsen. Laadt na de shows, voor app.js.
{
const T = THREE, U = AL.U, H = AL.HALL, E = AL.Engine.prototype, klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
U.uRook = { value: new T.Vector4(0, 3, 0, 0) }; // hoeveelheid, laaghoogte in m, wind x en z
// Dichtheid van de rookbank: laag bij de grond, met gaten en slierten die langzaam draaien
const ROOK = `uniform vec4 uRook; float rookD(vec3 p,float fijn){ vec3 q=p*vec3(.05,.085,.05)+vec3(uT*.011+uRook.z*uT,-uT*.006,uT*.009+uRook.w*uT); float n=texture(uNoise,q).r*.62+texture(uNoise,q*2.7+vec3(0.,uT*.013,.4)).g*.38; if(fijn>.5) n=n*.8+texture(uNoise,q*7.3).b*.2; return (.16+2.1*smoothstep(.36,.68,n))*exp(-max(0.,p.y-.6)/uRook.y); }`;
// Bundels: feller waar ze door een wolk gaan, zwakker erachter
const bundel = AL.matBeam; AL.matBeam = () => { const m = bundel(); m.uniforms.uRook = U.uRook; m.fragmentShader = m.fragmentShader.replace('  void main(){', ROOK + '\n  void main(){').replace('float ig=fract(', 'if(uRook.x>.015){ float k=rookD(vP,0.); a*=1.+uRook.x*(k*1.5-.25); a*=exp(-vU.x*uRook.x*.012); } float ig=fract('); return m; };
// De rookbank zelf: korte straalmars door de laag, belicht door de lampen en de lichtplekken op de vloer
const matRook = () => new T.ShaderMaterial({ uniforms: { ...AL.shared('uHk', 'uTent', 'uMs', 'uFg', 'uZl', 'uZon', 'uZonD', 'uHem', 'uTrib', 'uLp', 'uLc', 'uAmb', 'uHaze', 'uT', 'uBeat', 'uNoise', 'uMap', 'uMapGain', 'uHouse', 'uRig', 'uDepth', 'uRes', 'uNF'), uRook: U.uRook, uInv: { value: new T.Matrix4() }, uVoor: { value: new T.Vector3() }, uTop: { value: 9 }, uStap: { value: 8 } }, transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  vertexShader: 'uniform mat4 uInv; varying vec3 vR; void main(){ vec4 a=uInv*vec4(position.xy*2.,1.,1.); vR=a.xyz/a.w-cameraPosition; gl_Position=vec4(position.xy*2.,0.,1.); }',
  fragmentShader: `precision highp sampler3D; uniform sampler3D uNoise; uniform vec2 uRes,uNF; uniform sampler2D uDepth; uniform vec3 uVoor; uniform float uTop,uStap; varying vec3 vR; ${AL.LIGHT} ${ROOK}
  void main(){ vec3 d=normalize(vR),o=cameraPosition; float z=uNF.x*uNF.y/(uNF.y-texture2D(uDepth,gl_FragCoord.xy/uRes).r*(uNF.y-uNF.x)); float t1=min(z/max(.05,dot(d,uVoor)),75.),t0=.4; if(abs(d.y)>1e-4){ float a=(0.-o.y)/d.y,b=(uTop-o.y)/d.y; t0=max(t0,min(a,b)); t1=min(t1,max(a,b)); } else if(o.y>uTop) discard; if(t1<=t0) discard;
    float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),L=t1-t0; vec3 c=vec3(0.),mi=o+d*(t0+min(L*.5,14.)),li=uAmb*2.+uHouse*.22; for(int i=0;i<NL;i++){ vec3 e=uLp[i].xyz-mi; float d2=dot(e,e),mu=dot(d,e)*inversesqrt(d2+.01); li+=uLc[i]/(d2+uLp[i].w)*(.75+.75*mu*mu*mu*max(mu,0.)); } if(uZl.w>.5) li+=uZon*.5+uHem*1.2;
    float tr=1.,p0=0.; for(int i=0;i<10;i++){ if(float(i)>=uStap||tr<.03) break; float u=(float(i)+ig)/uStap,s=u*u*.7+u*.3,ds=L*(1.4*u+.3)/uStap; vec3 p=o+d*(t0+L*s); float k=rookD(p,1.)*uRook.x; k*=smoothstep(.3,3.,t0+L*s); float a=1.-exp(-k*ds*.07); c+=tr*a*(li*1.35+beamMap(p)*.6*exp(-max(0.,p.y-1.)*.12)); tr*=1.-a; }
    gl_FragColor=vec4(c,(1.-tr)*.94); }` });
// Ruimte per zaal in m3 en hoe snel de rook weer weg is
const ruimte = () => { const q = H.q; if (q.buiten) return { V: 9000, half: 7, top: 3.4, wind: .02 }; const h = Math.min(15, q.nok || 9), V = Math.max(1500, (q.R ? Math.PI * q.R * q.R : 2 * q.x * (q.z1 - q.z0)) * h); return { V, half: klem(16 + V / 1700, 20, 62), top: Math.min(7.5, h * .5), wind: 0 }; };
E.rookBij = function (n) { const r = ruimte(); this.rookW = Math.min(1.2, (this.rookW || 0) + .95 * (1 - Math.exp(-n * 1500 / r.V))); this.rookT = 0; };
const jet = E.fireJet; E.fireJet = function (kind, now, sel) { if (kind === 'co2') { let n = 0; this.co2.jets.forEach((_, i) => { if (!sel || sel(i)) n++; }); if (n) this.rookBij(n); } return jet.call(this, kind, now, sel); };
// Daglicht dat door doek, deuren en lichtstraten binnenkomt. s = hoeveel er door het doek komt, deur = [x, y, z, kracht]
const DAG = { verk2: { s: .1, deur: [[0, 2.4, 34, 210], [0, 9, 10, 34], [0, 9, -16, 26]], uur: [12, 24.5] }, thuisloods: { s: .03, deur: [[0, 2.2, 13, 60]], uur: [12, 24.5] }, thuissecret: { s: .12, deur: [[0, 2.4, 10, 70], [0, 7, 0, 30]], uur: [12, 24.5] } };
const dagNu = e => { const D = DAG[H.id]; if (!D) return null; const v = e.cfg && e.cfg.avond, av = v === undefined || v === null ? .6 : v; if (e._dv !== av || e._dz !== H.id) { e._dv = av; e._dz = H.id; const u = D.uur[0] + (D.uur[1] - D.uur[0]) * av, k = klem((22.35 - u) / 2.6), laag = klem((u - 19.2) / 2.4); e._dk = [k * k * (3 - 2 * k), laag]; } return e._dk[0] > .003 ? [D, ...e._dk] : null; };
const voer = E.submit; E.submit = function (st) { const d = dagNu(this); if (d) for (const [x, y, z, k] of d[0].deur) this.addLight(x, y, z, k * d[1], k * d[1] * (1 - .22 * d[2]), k * d[1] * (1.08 - .55 * d[2])); return voer.call(this, st); };
const teken = E.render; E.render = function (dt, t) {
  if (!this.rookM) { const m = this.rookM = new T.Mesh(new T.PlaneGeometry(1, 1), matRook()); m.frustumCulled = false; m.renderOrder = -5; this.F.add(m); this.rookW = 0; this.rookN = 0; this.rookT = 9; }
  const r = ruimte(), u = this.rookM.material.uniforms; if (this.rookZ !== H.id) { this.rookZ = H.id; this.rookW = this.rookN = 0; }
  const s = Math.min(.1, dt || 0); if (this.rookAan) { this.rookW = Math.min(1.2, this.rookW + s * .3 * Math.min(1.6, 20000 / r.V + .25)); this.rookT = 0; } this.rookT += s; this.rookW *= Math.pow(.5, s / r.half); this.rookN += (this.rookW - this.rookN) * (1 - Math.exp(-s / (this.rookW > this.rookN ? 1.1 : .5)));
  const R = this.rookN < .012 ? 0 : this.rookN; U.uRook.value.set(R, 1.6 + (r.top - 1.6) * (1 - Math.exp(-this.rookT / 9)), r.wind, r.wind * .4); this.rookM.visible = R > 0;
  if (R) { this.cam.updateMatrixWorld(); u.uInv.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse).invert(); this.cam.getWorldDirection(u.uVoor.value); u.uTop.value = Math.min(H.q.nok || 14, U.uRook.value.y * 2.6); u.uStap.value = this.low ? 5 : 9; }
  const oud = this.mHaze || 1; this.mHaze = oud * (1 + R * 1.1); const d = dagNu(this), K = d ? d[0].s * d[1] : 0; this.ambD = K ? (this._ad = this._ad || new T.Vector3()).set(K, K * (1 - .2 * d[2]), K * (1.06 - .5 * d[2])) : null;
  try { teken.call(this, dt, t); } finally { this.mHaze = oud; } };
}

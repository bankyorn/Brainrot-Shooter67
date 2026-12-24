// The picture layer: one ring of light, the bronze it falls on, and everything the ring turns into.
// Units: the screen is 1 tall, centre is 0,0, y points up. Light is added up in linear values and shown with gamma 2.2.
(() => {
const FULL = `attribute vec2 a;varying vec2 v;uniform float asp,zm,zo;void main(){v=(a*vec2(asp,1.)*.5-vec2(0.,zo))/zm;gl_Position=vec4(a,0.,1.);}`;
// light of the ring as it spreads through the air: a tight halo, a soft bloom and a wide wash
const RING = `uniform float rr,rw,ri;uniform vec2 rc;uniform vec3 tint;
float spread(vec2 v){float d=length(v-rc),a=abs(d-rr)*900.;return (exp(-a/7.)*.34+exp(-a/34.)*.13+exp(-a/140.)*.05)*(d<rr?.8:1.)*ri;}`;

// back: plaster wall, its light, the ring
const BACK = `precision highp float;varying vec2 v;${RING}
uniform sampler2D grain;uniform float time,px,rp,hollow,wr,wk;uniform vec2 wc;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(grain,(i+f+.5)/64.).r-.5;}
void main(){
 vec3 cool=vec3(.86,1.,1.14);
 vec2 w=(v-wc)/vec2(1.25*wr,wr);
 float tex=1.+.20*noise(v*vec2(62.,17.))+.12*noise(v*vec2(27.,7.)+9.)+.10*noise(v*380.);
 vec3 c=cool*(exp(-dot(w,w))*wk*tex+.0009);
 float d=length(v-rc);
 c+=tint*spread(v)*tex*.55;
 c*=1.-hollow*clamp((rr-d)*22.,0.,1.);
 float a=abs(d-rr),core=smoothstep(px,-px,a-rw*.5)*min(ri,1.);
 c=mix(c,tint*rp*(1.-.1*pow(min(a/(rw*.5),1.),2.)),core);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float t=fract(time*7.);c+=(hash(gl_FragCoord.xy+t*61.)+hash(gl_FragCoord.xy+t*37.+11.)-1.)/255.;
 gl_FragColor=vec4(c,1.);}`;

// sculpture: the photograph on a mesh of its own depth, lit by four path-traced light passes
const BUST_V = `precision highp float;attribute vec2 a;uniform sampler2D relief;uniform float asp,zm,zo,tAsp,size,yaw,pitch;uniform vec2 at,depth;varying vec2 uv;varying float sy;
void main(){uv=a;float z=mix(depth.x,depth.y,texture2D(relief,a).r)-.20;
 vec3 p=vec3((a.x-.5)*tAsp,.5-a.y,z);
 float c=cos(yaw),s=sin(yaw),c2=cos(pitch),s2=sin(pitch);
 p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);p=vec3(p.x,c2*p.y-s2*p.z,s2*p.y+c2*p.z);
 p*=size;p.xy/=1.-p.z*.22;p.xy=(p.xy+at)*zm+vec2(0.,zo);sy=p.y+.5;
 gl_Position=vec4(p.x*2./asp,p.y*2.,-p.z*.4,1.);}`;
const BUST_F = `precision highp float;varying vec2 uv;varying float sy;uniform sampler2D tex,light;
uniform float lit,lr,lk,ll,lt,rim,cool,fade;uniform vec3 tint;
float pass(vec2 o){return texture2D(light,(clamp(uv,.002,.998)+o)*.5).r;}
void main(){vec4 t=texture2D(tex,uv);if(t.a<.02)discard;
 vec3 al=pow(t.rgb,vec3(2.2));float g=dot(al,vec3(.3333));al=mix(vec3(g),al,.85);
 vec4 l=vec4(pass(vec2(0.)),pass(vec2(1.,0.)),pass(vec2(0.,1.)),pass(vec2(1.)));
 vec4 k=pow(l,vec4(2.75));
 vec3 c=al*(k.x*lr*tint+k.y*lk*mix(vec3(1.,.94,.86),vec3(.95,.98,1.05),cool)+k.z*ll*vec3(1.,.70,.45)+k.w*lt*mix(vec3(1.,.88,.72),vec3(1.),cool));
 c+=pow(l.x,3.52)*rim*tint*(.02+g*16.);
 c=c*(1.+c/5.)/(1.+c);
 c*=1.-.86*pow(clamp((uv.y-.62)/.36,0.,1.),1.2);
 c*=lit*smoothstep(fade-.02,fade+.30,sy);
 gl_FragColor=vec4(pow(c,vec3(1./2.2))*t.a,t.a);}`;

// photograph already on black (laid on like light through smoke), with the shaft of light carried down to the frame
const GLOW = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform float tAsp,size,amt,fade;uniform vec2 at;
void main(){vec2 q=(v-at)/size,uv=vec2(q.x/tAsp+.5,.5-q.y);vec3 c=vec3(0.);
 if(uv.x>0.&&uv.x<1.&&uv.y<1.&&uv.y>0.)c=texture2D(tex,uv).rgb*pow(clamp((v.y+.5-fade)*3.4,0.,1.),.8);
 float y=clamp((.5-q.y),0.,1.);float b=exp(-pow(q.x/(.137+y*.27),2.))*exp(-y*1.9)*.10;
 gl_FragColor=vec4((1.-(1.-c)*(1.-b*vec3(1.,.97,.9)))*amt,0.);}`;
// timber cross on the hill; the ring behind it blooms over its edges
const WOOD = `precision highp float;varying vec2 v;${RING}uniform sampler2D tex;uniform float amt,size;uniform vec2 at;
void main(){vec2 q=(v-at)/size,uv=vec2(q.x/1.77778+.5,.5-q.y);if(uv.x<0.||uv.x>1.||uv.y>1.||uv.y<0.)discard;
 vec4 t=texture2D(tex,uv);float e=smoothstep(0.,.10,uv.x)*smoothstep(1.,.985,uv.x);float a=t.a*amt*e*pow(clamp((1.-uv.y)*4.5,0.,1.),.6);
 vec3 c=t.rgb;c=1.-(1.-c)*(1.-tint*pow(min(spread(v)*.5,1.),.62)*.62);
 gl_FragColor=vec4(c*a,a);}`;
// tomb: rendered plates. leak = only the light round the stone, shut = dawn, open; and the frames between
const TOMB = `precision highp float;varying vec2 v;uniform sampler2D leakT,shutT,openT,f0,f1;uniform float amt,leak,dawn,roll,mixf,cut,size;uniform vec2 at,soft;
void main(){vec2 q=(v-at)/size,uv=vec2(q.x/1.77778+.5,.5-q.y);if(uv.x<0.||uv.x>1.||uv.y>1.||uv.y<0.)discard;
 vec3 c=mix(texture2D(leakT,uv).rgb*leak,texture2D(shutT,uv).rgb,dawn);
 if(roll>.0){vec3 o=mix(texture2D(shutT,uv).rgb,texture2D(openT,uv).rgb,smoothstep(.0,.8,roll));
  vec2 fu=vec2((uv.x-cut)/(1.-cut),uv.y);if(fu.x>0.&&roll<1.)o=mix(o,mix(texture2D(f0,fu).rgb,texture2D(f1,fu).rgb,mixf),smoothstep(.0,.08,fu.x));c=o;}
 vec3 m=smoothstep(vec3(0.),vec3(soft.xx,soft.y)+.0001,vec3(min(uv.x,1.-uv.x),1.-uv.y,uv.y));
 c*=mix(vec3(1.,.60,.26),vec3(1.),amt); // cools like an ember as it fades
 gl_FragColor=vec4(c,1.)*amt*m.x*m.y*m.z;}`;
const DUST_V = `attribute vec3 a;uniform float asp,time,dpr,zm,zo;uniform vec2 rc;varying float k;
void main(){vec2 p=vec2(fract(a.x+time*.003*(a.z-.4))-.5,fract(a.y+time*.004*(.3+a.z))-.5)*vec2(asp,1.);
 float d=length(p-rc*zm-vec2(0.,zo));k=(.25+.75*a.z)*exp(-d*3.4)*(.6+.4*sin(time*.6+a.x*40.));
 gl_PointSize=(1.+a.z*1.9)*dpr;gl_Position=vec4(p.x*2./asp,p.y*2.,0.,1.);}`;
const DUST_F = `precision mediump float;varying float k;uniform vec3 tint;uniform float ri;
void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint*ri*k*smoothstep(.5,.1,d)*.42,0.);}`;

window.Light = async function (canvas, art) {
  const gl = canvas.getContext('webgl', {antialias: true, alpha: false, powerPreference: 'high-performance'});
  if (!gl) return null;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return {p, u};
  };
  const buf = (data, type = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const texture = async (src, fmt = gl.RGBA) => {
    const i = await load(src), t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, i);
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  const back = prog(FULL, BACK), bust = prog(BUST_V, BUST_F), glow = prog(FULL, GLOW), wood = prog(FULL, WOOD), tomb = prog(FULL, TOMB), dust = prog(DUST_V, DUST_F);
  const quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const NX = 220, NY = 280, grid = new Float32Array((NX + 1) * (NY + 1) * 2), idx = new Uint16Array(NX * NY * 6);
  for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { grid[k++] = x / NX; grid[k++] = y / NY; }
  for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x; idx.set([i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1], k); k += 6; }
  const gridB = buf(grid), idxB = buf(idx, gl.ELEMENT_ARRAY_BUFFER);
  const N = 70, dustB = buf(Float32Array.from({length: N * 3}, (_, i) => (Math.sin(i * 127.1 + 3) * 43758.5453 % 1 + 1) % 1));
  const grain = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, grain);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 64, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from({length: 4096}, () => Math.random() * 256));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  const pics = {}, A = art || {};
  // the bust first, so the opening is on screen quickly; the rest arrives while it is being shown
  if (A.bust) { const [tex, light, relief] = await Promise.all([texture(A.bust.color), texture(A.bust.light, gl.LUMINANCE), texture(A.bust.relief, gl.LUMINANCE)]); pics.bust = {...A.bust, tex, light, relief}; }
  const rest = (async () => {
    if (A.thorns) pics.thorns = {aspect: A.thorns.aspect, tex: await texture(A.thorns.color, gl.RGB)};
    if (A.wood) pics.wood = {tex: await texture(A.wood.color)};
    if (A.tomb) {
      const T = A.tomb, [leak, shut, open] = await Promise.all([T.leak, T.shut, T.open].map(s => texture(s, gl.RGB))), f = [];
      pics.tomb = {leak, shut, open, f, cut: T.cut};
      for (const s of T.frames) f.push(await texture(s, gl.RGB));
    }
  })().catch(e => console.error(e));

  const set = (P, o) => { for (const k in o) { const l = P.u[k], x = o[k]; if (l == null) continue; if (x.length === 2) gl.uniform2f(l, ...x); else if (x.length === 3) gl.uniform3f(l, ...x); else gl.uniform1f(l, x); } };
  const use = (P, b, n) => { gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); };
  const bind = (P, name, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], i); };

  // on a slow machine draw fewer pixels rather than fewer frames
  let scale = 1, slow = 0, last = 0;
  const pace = () => { const t = performance.now(), d = t - last; last = t; if (d > 250) return; slow = slow * .95 + (d > 26 ? 1 : 0) * .05; if (slow > .6 && scale > .5) { scale *= .82; slow = 0; } };

  return {
    rest,
    draw(s, time) {
      pace();
      const dpr = Math.min(devicePixelRatio || 1, 2, 2160 / innerHeight) * scale;
      const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      // a screen narrower than 16:9 keeps the whole picture, standing on the lower edge
      const asp = W / H, zm = asp < .9 ? 1 : Math.min(1, asp / 1.77778), zo = -(1 - zm) / 2;
      const view = {asp, zm, zo, px: 1 / H / zm, time}, ring = {rc: [s.rx, s.ry], rr: s.rr, rw: s.rw, ri: s.ri, rp: s.rp, tint: [s.cr, s.cg, s.cb]};
      const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      use(back, quad, 2); bind(back, 'grain', grain, 2); set(back, {...view, ...ring, hollow: s.hollow, wc: [s.wx, s.wy], wr: s.wr, wk: s.wk}); draw();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const T = pics.tomb;
      if (T && s.tomb > .003) {
        const n = T.f.length - 1, x = Math.max(0, Math.min(1, s.roll)) * n, i = Math.min(n, Math.floor(x)), ready = n > 0;
        use(tomb, quad, 2); bind(tomb, 'leakT', T.leak, 0); bind(tomb, 'shutT', T.shut, 1); bind(tomb, 'openT', T.open, 2);
        bind(tomb, 'f0', ready ? T.f[i] : T.open, 3); bind(tomb, 'f1', ready ? T.f[Math.min(n, i + 1)] : T.open, 4);
        set(tomb, {...view, amt: s.tomb, leak: s.leak, dawn: s.dawn, roll: s.roll, mixf: x - i, cut: T.cut, size: s.ts * Math.max(1, asp / 1.77778), soft: asp < .9 ? [.12, .12] : [0, zm < .995 ? .3 : 0], at: [s.tx, s.ty]}); draw();
      }
      const w = pics.wood;
      if (w && s.wood > .003) { use(wood, quad, 2); bind(wood, 'tex', w.tex, 0); set(wood, {...view, ...ring, amt: s.wood, size: s.os, at: [s.ox, s.oy]}); draw(); }
      const b = pics.bust;
      if (b && s.lit > .003) {
        gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
        use(bust, gridB, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxB);
        bind(bust, 'tex', b.tex, 0); bind(bust, 'light', b.light, 1); bind(bust, 'relief', b.relief, 2);
        set(bust, {...view, tint: ring.tint, tAsp: b.aspect, depth: b.depth, size: s.bs, yaw: s.yaw, pitch: s.pitch, at: [s.bx, s.by], lit: s.lit, lr: s.lr, lk: s.lk, ll: s.ll, lt: s.lt, rim: s.rim, cool: s.cool, fade: s.fade});
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST);
      }
      const g = pics.thorns;
      if (g && s.pic > .003) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); use(glow, quad, 2); bind(glow, 'tex', g.tex, 0); set(glow, {...view, tAsp: g.aspect, size: s.ps, amt: s.pic, fade: s.fade, at: [s.px, s.py]}); draw(); }
      gl.blendFunc(gl.ONE, gl.ONE);
      const lamp = Math.min(1, s.ri + s.tomb * s.roll);
      if (lamp > .01) { use(dust, dustB, 3); set(dust, {...view, dpr, tint: ring.tint, rc: s.tomb > .5 ? [s.tx + .27 * s.ts, s.ty - .12 * s.ts] : ring.rc, ri: lamp}); gl.drawArrays(gl.POINTS, 0, N); }
    }
  };
};
})();

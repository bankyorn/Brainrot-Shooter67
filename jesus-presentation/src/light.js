// The picture layer: one ring of light, the sculpture it falls on, and everything the ring turns into.
// Units: the screen is 1 tall, centre is 0,0, y points up.
(() => {
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
uniform sampler2D grain;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(grain,(i+f+.5)/64.).r;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}`;

const FULL = `attribute vec2 a;varying vec2 v;uniform float asp;void main(){v=a*vec2(asp,1.)*.5;gl_Position=vec4(a,0.,1.);}`;

// back: wall glow, doorway, stone, ring
const BACK = `precision highp float;varying vec2 v;${NOISE}
uniform float time,px,rr,rw,ri,rg,disc,stone,roll,door,ds,back;uniform vec2 rc,dc,bc;uniform vec3 tint;
void main(){
 vec3 c=vec3(.0045,.005,.0065);
 vec2 b=v-bc;c+=vec3(.062,.070,.086)*back*exp(-dot(b,b)*3.6)*smoothstep(-.52,.02,v.y-bc.y+.06);
 if(door>.001){
  vec2 d=(v-dc)/ds;float w=.155,top=.13,floorY=-.30;
  vec2 e=d+(vec2(fbm(d*16.),fbm(d*16.+9.))-.5)*.012;
  float arch=e.y>top?length(e-vec2(0.,top))-w:abs(e.x)-w;
  float s=max(arch,floorY-d.y);
  vec2 k=e+vec2(.034,-.010);
  float jamb=max(k.y>top?length(k-vec2(0.,top))-w:abs(k.x)-w,0.);
  float inside=smoothstep(px,-px,s);
  vec3 gold=vec3(1.,.80,.47);
  float glow=exp(-max(s,0.)*7.)*.34+exp(-max(s,0.)*2.2)*.16;
  float spread=w+(floorY-d.y)*1.25;
  float spill=d.y<floorY?smoothstep(spread,spread*.35,abs(d.x))*exp((d.y-floorY)*7.)*.85:0.;
  float rough=.86+.28*fbm(d*vec2(9.,26.));
  vec2 rp=d*vec2(7.,9.);float rh=fbm(rp),rock=clamp(.80+.5*(rh-.47)+3.4*(fbm(rp+normalize(d+.001)*.22)-rh),.12,1.7);
  float ground=smoothstep(.006,-.006,d.y-floorY+.004*fbm(v*30.))*smoothstep(.62,.16,abs(d.x));
  c+=door*gold*(glow*rock*mix(1.,.30,ground)+spill*rough);
  vec3 lit=mix(vec3(1.,.93,.78),vec3(1.,.985,.95),smoothstep(.28,-.1,length(d-vec2(0.,-.02))));
  lit=mix(lit,vec3(.86,.55,.25)*(.55+.8*fbm(e*vec2(30.,18.))),smoothstep(0.,.004,jamb));
  c=mix(c,lit,inside*door);
 }
 vec2 p=v-rc;float len=length(p),an=atan(p.y,p.x);
 float cs=cos(roll),sn=sin(roll);vec2 q=mat2(cs,-sn,sn,cs)*p/max(rr,.01);
 len+=stone*rr*(fbm(q*3.5+5.)-.47)*.055;
 float inDisc=smoothstep(px,-px,len-rr);
 if(disc>.001&&inDisc>0.){
  vec2 f=vec2(.035,0.);
  #define HT(z) (fbm((z)*3.6+3.)*1.5+fbm((z)*11.)*.55)
  float h0=HT(q);vec2 g=vec2(HT(q+f.xy)-h0,HT(q+f.yx)-h0)/f.x;
  g=mat2(cs,sn,-sn,cs)*g;
  float e1=clamp(len/max(rr,.01),0.,1.);
  vec3 n=normalize(vec3(-g*.13+p/max(rr,.01)*pow(e1,9.)*3.2,1.));
  vec3 toDoor=normalize(vec3(dc-v,.10+.22*(1.-door)));
  vec3 st=vec3(.36,.28,.20)*(.45+.42*h0)*min(1.,ri+door)*(.02+door*.95*max(dot(n,toDoor)*.72+.28,0.)+.08*max(dot(n,normalize(vec3(-.3,.8,.5))),0.));
  st+=tint*pow(e1,26.)*.22*ri;
  c=mix(c,st*stone,inDisc*disc);
 }
 float d=abs(len-rr)-rw*.5;
 float core=smoothstep(px,-px,d);
 float o=max(d,0.);
 float ray=1.+disc*(1.-stone)*(.55*noise(vec2(an*5.,time*.12))+.5*noise(vec2(an*13.,3.-time*.1))-.45);
 float glow=(exp(-o*26.)*.42+exp(-o*7.)*.13*ray+exp(-o*2.4)*.035)*rg;
 if(len<rr)glow*=1.-disc*.97;
 float side=mix(1.,.10+.90*smoothstep(.55,-1.,p.x/max(rr,.01)),stone*door);
 c+=ri*side*(mix(tint,vec3(1.),.62)*core*1.1+tint*glow);
 c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)/200.;
 gl_FragColor=vec4(c,1.);}`;

// sculpture: a relief mesh, lit by a key light, a warm bounce and the ring itself
const BUST_V = `precision highp float;attribute vec2 a;uniform sampler2D surf;uniform float asp,tAsp,depth,size,yaw,pitch;uniform vec2 at;
varying vec2 uv;varying vec3 w;varying mat3 R;
void main(){uv=a;float z=texture2D(surf,vec2(a.x,(a.y*.996+2.002)/3.)).r*depth-depth*.42;
 vec3 p=vec3((a.x-.5)*tAsp,.5-a.y,z);
 float c=cos(yaw),s=sin(yaw),c2=cos(pitch),s2=sin(pitch);
 R=mat3(1.,0.,0.,0.,c2,s2,0.,-s2,c2)*mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 p=R*p*size;p.xy*=1./(1.-p.z*.32);p.xy+=at;w=p;
 gl_Position=vec4(p.x*2./asp,p.y*2.,-p.z*.4,1.);}`;
const BUST_F = `precision highp float;varying vec2 uv;varying vec3 w;varying mat3 R;
uniform sampler2D tex,surf;uniform float lit,key,warm,ri,rr,fade;uniform vec2 rc;uniform vec3 tint,dir;
void main(){vec4 t=texture2D(tex,uv);if(t.a<.02)discard;
 vec2 q=vec2(uv.x,uv.y*.996+.002);vec2 n2=vec2(texture2D(surf,vec2(q.x,q.y/3.)).r,texture2D(surf,vec2(q.x,(q.y+1.)/3.)).r)*2.-1.;vec3 n=normalize(R*vec3(n2,sqrt(max(.03,1.-dot(n2,n2)))));
 vec3 al=pow(t.rgb,vec3(1.45))*1.5;float g=dot(t.rgb,vec3(.33));
 vec3 v=vec3(0.,0.,1.),l=normalize(dir);
 float d=max(dot(n,l),0.);float sp=pow(max(dot(n,normalize(l+v)),0.),26.);
 vec3 c=al*.05;
 c+=key*(al*pow(d,1.35)*2.1+vec3(.95,.97,1.)*sp*(.10+g*.75)*step(.001,d));
 vec3 l2=normalize(vec3(-.92,-.18,.42));float d2=max(dot(n,l2),0.);
 c+=warm*vec3(1.,.47,.22)*(al*pow(d2,1.5)*1.25+pow(max(dot(n,normalize(l2+v)),0.),18.)*g*.32);
 vec3 rim=vec3(0.);
 for(int i=0;i<10;i++){float a=float(i)*.62832;vec3 q=vec3(rc+rr*vec2(cos(a),sin(a)),-.16)-w;float r2=dot(q,q);
  float k=max(dot(n,normalize(q))+.06,0.);rim+=k*k*(al*1.6+.07+g*.20)/(1.+r2*22.);}
 c+=tint*ri*rim*.95;
 c*=lit*smoothstep(fade-.02,fade+.40,w.y+.5);
 gl_FragColor=vec4(c*t.a,t.a);}`;

// front: photographs already on black, the cross of light
const GLOW = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform float tAsp,size,amt,rr,disc,px;uniform vec2 at,rc;
void main(){vec2 q=(v-at)/size;vec2 uv=vec2(q.x/tAsp+.5,.5-q.y);
 if(uv.x<0.||uv.x>1.||uv.y>1.||uv.y<0.)discard;gl_FragColor=vec4(texture2D(tex,uv).rgb*amt*(1.-disc*smoothstep(px,-px,length(v-rc)-rr)),0.);}`;
const CROSS = `precision highp float;varying vec2 v;uniform float px,amt,tall,wide;uniform vec2 at;uniform vec3 tint;
float seg(vec2 p,vec2 h){vec2 d=abs(p)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){vec2 p=v-at;float d=min(seg(p,vec2(.0022,.36*tall)),seg(p-vec2(0.,.13),vec2(.17*wide,.0022)));
 float o=max(d,0.);float s=smoothstep(px,-px,d)+exp(-o*60.)*.34+exp(-o*11.)*.09+exp(-o*3.)*.022;
 gl_FragColor=vec4(tint*s*amt,0.);}`;
const DUST_V = `attribute vec3 a;uniform float asp,time,dpr;uniform vec2 rc;varying float k;
void main(){vec2 p=vec2(fract(a.x+time*.004*(a.z-.4))-.5,fract(a.y+time*.006*(.3+a.z))-.5)*vec2(asp,1.);
 float d=length(p-rc);k=(.25+.75*a.z)*exp(-d*3.2)*(.6+.4*sin(time*.7+a.x*40.));
 gl_PointSize=(1.+a.z*2.2)*dpr;gl_Position=vec4(p.x*2./asp,p.y*2.,0.,1.);}`;
const DUST_F = `precision mediump float;varying float k;uniform vec3 tint;uniform float ri;
void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint*ri*k*smoothstep(.5,.1,d)*.55,0.);}`;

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
  const texture = async (src, premul) => {
    const i = await load(src), t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  const back = prog(FULL, BACK), bust = prog(BUST_V, BUST_F), glow = prog(FULL, GLOW), cross = prog(FULL, CROSS), dust = prog(DUST_V, DUST_F);
  const quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const NX = 220, NY = 280, grid = new Float32Array((NX + 1) * (NY + 1) * 2), idx = new Uint16Array(NX * NY * 6);
  for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { grid[k++] = x / NX; grid[k++] = y / NY; }
  for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x; idx.set([i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1], k); k += 6; }
  const gridB = buf(grid), idxB = buf(idx, gl.ELEMENT_ARRAY_BUFFER);
  const N = 70, dustB = buf(Float32Array.from({length: N * 3}, (_, i) => (Math.sin(i * 127.1 + 3) * 43758.5453 % 1 + 1) % 1));
  const grain = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, grain);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 64, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from({length: 4096}, () => Math.random() * 256));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const pics = {};
  await Promise.all(Object.entries(art || {}).map(async ([k, a]) => {
    pics[k] = {...a, tex: await texture(a.color), surf: a.surface && await texture(a.surface)};
  }));

  const set = (P, o) => { for (const k in o) { const l = P.u[k], x = o[k]; if (l == null) continue; if (x.length === 2) gl.uniform2f(l, ...x); else if (x.length === 3) gl.uniform3f(l, ...x); else gl.uniform1f(l, x); } };
  const use = (P, b, n) => { gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); };
  const bind = (P, name, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], i); };

  // on a slow machine draw fewer pixels rather than fewer frames
  let scale = 1, slow = 0, last = 0;
  const pace = () => { const t = performance.now(), d = t - last; last = t; if (d > 250) return; slow = slow * .95 + (d > 26 ? 1 : 0) * .05; if (slow > .6 && scale > .5) { scale *= .82; slow = 0; } };

  return {
    draw(s, time) {
      pace();
      const dpr = Math.min(devicePixelRatio || 1, 2, 2160 / innerHeight) * scale;
      const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const asp = W / H, px = 1.1 / H, tint = [s.cr, s.cg, s.cb], rc = [s.rx, s.ry];
      gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      use(back, quad, 2); bind(back, 'grain', grain, 2);
      set(back, {asp, px, time, rc, rr: s.rr, rw: s.rw, ri: s.ri, rg: s.rg, disc: s.disc, stone: s.stone, roll: s.roll, door: s.door, ds: s.ds, dc: [s.dx, s.dy], back: s.back, bc: [s.bx * .6 + s.rx * .4, .06], tint});
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const b = pics.bust;
      if (b && s.lit > .003) {
        gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
        use(bust, gridB, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxB);
        bind(bust, 'tex', b.tex, 0); bind(bust, 'surf', b.surf, 1);
        set(bust, {asp, tAsp: b.aspect, depth: b.depth, size: s.bs, yaw: s.yaw, pitch: s.pitch, at: [s.bx, s.by], lit: s.lit, key: s.key, warm: s.warm, ri: s.ri, rr: s.rr, rc, tint, dir: [s.lx, s.ly, s.lz], fade: s.fade});
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST);
      }
      gl.blendFunc(gl.ONE, gl.ONE);
      const g = pics.thorns;
      if (g && s.pic > .003) { use(glow, quad, 2); bind(glow, 'tex', g.tex, 0); set(glow, {asp, tAsp: g.aspect, size: s.ps, amt: s.pic, at: [s.px, s.py], px, rr: s.rr, disc: s.disc, rc}); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      if (s.cross > .003) { use(cross, quad, 2); set(cross, {asp, px, amt: s.cross, tall: s.tall, wide: s.wide, at: [s.cx, s.cy], tint}); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      if (s.ri + s.door > .01) { use(dust, dustB, 3); set(dust, {asp, time, dpr, tint, rc: s.door > s.ri ? [s.dx, s.dy] : rc, ri: Math.min(1, s.ri + s.door)}); gl.drawArrays(gl.POINTS, 0, N); }
    }
  };
};
})();

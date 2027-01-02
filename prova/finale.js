// Immagine finale: ombre di contatto fra i mattoni, bagliore morbido, colori dell'ora, miniatura appena accennata
import * as T from 'three';
import { U } from './motore.js';
const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', uni = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
export class Finale {
  constructor(r) {
    this.r = r; const gl = r.getContext(), piccolo = !!gl.getExtension('EXT_color_buffer_float');
    // colore a 32 bit invece di 64: metà memoria da muovere, e quel che si risparmia paga le ombre di contatto
    const o = piccolo ? { type: T.HalfFloatType, format: T.RGBFormat, internalFormat: 'R11F_G11F_B10F', generateMipmaps: false } : { type: T.HalfFloatType };
    this.a = new T.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); this.b = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }); this.c = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    this.o = new T.WebGLRenderTarget(4, 4, { format: T.RedFormat, type: T.UnsignedByteType, depthBuffer: false }); this.ao = false;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q); const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: f.includes('v0') ? 'varying vec2 v0;void main(){v0=uv;gl_Position=vec4(position.xy,0.,1.);}' : V, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    this.sf = mat(uni({ t: null, d: new T.Vector2() }), 'varying vec2 v;uniform sampler2D t;uniform vec2 d;vec4 P(vec2 q){vec4 c=texture2D(t,q);return c.r+c.g+c.b<1e4?min(c,8.):vec4(0.,0.,0.,1.);}void main(){vec4 c=P(v)*.227;c+=(P(v+d*1.385)+P(v-d*1.385))*.316;c+=(P(v+d*3.231)+P(v-d*3.231))*.0703;gl_FragColor=c;}');
    // ombre di contatto: 7 letture della profondità per punto, a metà risoluzione
    this.sa = mat(uni({ d: null, px: new T.Vector2(), pr: new T.Vector4(), nf: new T.Vector2(), ra: 1 }), `varying vec2 v0;uniform highp sampler2D d;uniform vec2 px,nf;uniform vec4 pr;uniform float ra;
float Z(vec2 u){return nf.x*nf.y/(nf.y-texture2D(d,u).r*(nf.y-nf.x));}vec3 P(vec2 u,float z){return vec3(((u*2.-1.)*pr.xy+pr.zw)*z,z);}
vec2 S(vec2 u){return (floor(u/px)+.5)*px;}
void main(){vec2 v=S(v0);float z=Z(v);if(z>520.){gl_FragColor=vec4(1.);return;}vec3 p=P(v,z);vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);
float l=Z(v-X),r=Z(v+X),b=Z(v-Y),t=Z(v+Y);vec3 dx=abs(r-z)<abs(z-l)?P(v+X,r)-p:p-P(v-X,l),dy=abs(t-z)<abs(z-b)?P(v+Y,t)-p:p-P(v-Y,b);vec3 n=normalize(cross(dy,dx));
float R=clamp(z*.02,1.1,3.6)*ra,s=min(R/(pr.y*z*2.),.11);vec2 g=floor(mod(gl_FragCoord.xy,4.));float j=mod(g.x*5.+g.y*7.+floor(g.x*.5)*3.,16.)/16.,o=0.;
for(int i=0;i<7;i++){float f=(float(i)+.3+.7*j)/7.,a=float(i)*2.4+j*6.2832;vec2 u=S(v+vec2(cos(a)*px.x/px.y,sin(a))*s*f);vec3 w=P(u,Z(u))-p;float q=dot(w,w);o+=max(dot(w,n)-.02-.0012*z,0.)/(q+.12*R)*smoothstep(R*R*1.6,R*R*.2,q);}
gl_FragColor=vec4(vec3(mix(clamp(1.-o*.34*R,0.,1.),1.,smoothstep(300.,520.,z))),1.);}`);
    this.fi = mat({ ...uni({ t: null, s: null, o: null, ho: 0, po: new T.Vector2(), mi: 0, es: 1, sa: 1.06, lu: new T.Color(1, 1, 1), om: new T.Color(0, 0, 0) }), uN: U.n }, `varying vec2 v;uniform sampler2D t,s,o;uniform float mi,uN,ho,es,sa;uniform vec2 po;uniform vec3 lu,om;
void main(){vec3 a=texture2D(t,v).rgb,b=texture2D(s,v).rgb;if(!(a.r+a.g+a.b<1e4))a=b;if(!(b.r+b.g+b.b<1e4))b=vec3(.5);
vec3 c=a;float la=dot(a,vec3(.3,.59,.11));if(ho>.5){vec2 h=floor(v/po+.5)*po;float q=(texture2D(o,h+po).r+texture2D(o,h-po).r+texture2D(o,h+vec2(po.x,-po.y)).r+texture2D(o,h+vec2(-po.x,po.y)).r)*.25;q=mix(q,1.,smoothstep(1.4,3.,la));c*=mix(mix(vec3(.16,.13,.26),vec3(.1,.12,.3),uN),vec3(1.),q);}
c=mix(c,b,smoothstep(.3,.56,v.y-.47)*mi);float lb=dot(b,vec3(.3,.59,.11));c+=b*mix(vec3(1.),vec3(1.25,.92,.6),uN)*smoothstep(mix(1.5,.1,uN),mix(3.4,.9,uN),lb)*mix(.22,.85,uN);
vec2 q=v-.5;c*=es*(1.-dot(q,q)*.3);
c*=.66;vec3 m=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);float l=dot(m,vec3(.2126,.7152,.0722));m=mix(vec3(l),m,sa);m=m*lu+om*(1.-l)*(1.-l);
gl_FragColor=vec4(clamp(m,0.,1.),1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/200.;}`);
  }
  misura(w, h) { this.a.setSize(w, h); this.b.setSize(w >> 2, h >> 2); this.c.setSize(w >> 2, h >> 2); this.o.setSize(w >> 1, h >> 1); this.w = w >> 2; this.h = h >> 2; this.sa.uniforms.px.value.set(1 / w, 1 / h); this.fi.uniforms.po.value.set(1 / (w >> 1), 1 / (h >> 1)); }
  // le ombre di contatto si spengono da sole quando il telefono fatica: niente profondità da copiare, niente passo in più
  livello(si) { if (si === this.ao) return; this.ao = si; this.a.dispose(); if (si) { const d = this.a.depthTexture = new T.DepthTexture(this.a.width, this.a.height, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter; } else { this.a.depthTexture?.dispose(); this.a.depthTexture = null; } }
  passa(m, dove) { this.q.material = m; this.r.setRenderTarget(dove); this.r.render(this.sc, this.cam); }
  disegna(sc, cam) {
    const r = this.r, f = this.fi.uniforms; r.setRenderTarget(this.a); r.render(sc, cam); const ac = r.autoClear; r.autoClear = false;
    f.ho.value = this.ao ? 1 : 0; if (this.ao) { const u = this.sa.uniforms, e = cam.projectionMatrix.elements; u.d.value = this.a.depthTexture; u.pr.value.set(1 / e[0], 1 / e[5], e[8] / e[0], e[9] / e[5]); u.nf.value.set(cam.near, cam.far); this.passa(this.sa, this.o); f.o.value = this.o.texture; }
    const u = this.sf.uniforms; for (let k = 0; k < 2; k++) { u.t.value = (k ? this.b : this.a).texture; u.d.value.set((k ? 1.8 : 1) / this.w, 0); this.passa(this.sf, this.c); u.t.value = this.c.texture; u.d.value.set(0, (k ? 1.8 : 1) / this.h); this.passa(this.sf, this.b); }
    f.t.value = this.a.texture; f.s.value = this.b.texture; this.passa(this.fi, null); r.autoClear = ac;
  }
}

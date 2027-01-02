// Vedi: quando hai qualcosa in mano, ciò che sta davanti si fa leggero. Un conto solo, per punto, spento quando le mani sono vuote.
import * as T from 'three';
// uno = (x, y, raggio, profondità) sullo schermo · due = (altezza della vista, quanto sale un raggio, per ogni riga, altezza da cui si sfuma)
export const uno = { value: new T.Vector4() }, due = { value: new T.Vector4() }; const no = { value: new T.Vector4() };
export function vedi(s, mai) {
  s.uniforms.uV1 = mai ? no : uno; s.uniforms.uV2 = due;
  s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 uV1,uV2;float vb(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
void main() {if(uV1.z>0.){float vd=1./gl_FragCoord.w;if(vd<uV1.w&&uV2.x+vd*(uV2.y+uV2.z*gl_FragCoord.y)>uV2.w){vec2 vq=gl_FragCoord.xy-uV1.xy;float vr=length(vq)/uV1.z;if(smoothstep(1.,.88,vr)*.77+smoothstep(.72,.5,vr)*.4>vb(gl_FragCoord.xy*.5)*.25+vb(gl_FragCoord.xy)+.03)discard;}}`);
}

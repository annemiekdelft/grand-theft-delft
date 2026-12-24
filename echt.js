// Realisme in de shaders: kamers achter de ramen, verweerde verf en natte plekken op straat.
import * as T from 'three';
export const dag={value:.3};
const RUIS=`float eh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}`;
const VERT=(s,extra='',na='')=>{if(s.vertexShader.includes('varying vec3 eP,eN;'))return;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 eP,eN;${extra}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvec4 eW=vec4(transformed,1.);vec3 eQ=normal;\n#ifdef USE_INSTANCING\neW=instanceMatrix*eW;eQ=mat3(instanceMatrix)*eQ;\n#endif\neP=(modelMatrix*eW).xyz;eN=mat3(modelMatrix)*eQ;${na}`)};
const keten=(m,f)=>{const o=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);f(s)};m.customProgramCacheKey=()=>k+f.toString().length+(m.uuid)};
// elk raam krijgt een eigen kamer met echte diepte: muren, plafond, gordijnen, soms een lamp of plant
export function kamers(m,inst){keten(m,s=>{s.uniforms.dag=dag;VERT(s,inst?'varying vec2 eU;varying float eI;':'attribute float rid;varying vec2 eU;varying float eI;','eU=uv;eI='+(inst?'fract(sin(dot(floor(instanceMatrix[3].xyz*3.),vec3(12.98,78.2,37.7)))*4375.5);':'rid;'));
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform float dag;varying vec3 eP,eN;varying vec2 eU;varying float eI;${RUIS}
 vec3 kamer(vec2 u,float id){vec3 n=normalize(eN),t=normalize(vec3(n.z,0.,-n.x)),v=normalize(eP-cameraPosition);vec3 d=vec3(dot(v,t),v.y,max(-dot(v,n),.05));float a=eh(vec2(id*91.,3.)),b=eh(vec2(id*57.,8.)),c=eh(vec2(id*23.,5.));
  vec3 o=vec3((u.x-.5)*.75,(u.y-.5)*.95-.05,0.),D=vec3(d.x,d.y*.8,d.z)*1.,R=vec3(1.,.72,1.7);vec3 k=(sign(D)*R-o)/(D+sign(D)*1e-4);k.z=(R.z-o.z)/D.z;float q=min(k.x,min(k.y,k.z));vec3 p=o+D*q;
  vec3 w=a<.35?vec3(.72,.66,.55):a<.6?vec3(.62,.64,.62):a<.8?vec3(.5,.36,.28):vec3(.34,.42,.46),r;
  if(q==k.z){r=w*.62;vec2 f=p.xy-vec2(c*.8-.4,.12);if(abs(f.x)<.26&&abs(f.y)<.19)r=mix(vec3(.12,.09,.07),vec3(b,.45,.7-b*.5)*(.4+.6*en(f*14.+id*40.)),step(abs(f.x),.22)*step(abs(f.y),.15));if(b>.5&&p.x>.15&&p.y<.25){r=vec3(.2,.13,.09);if(fract(p.y*5.)<.8)r=.18+.42*vec3(eh(floor(vec2(p.x*22.,p.y*5.))+id),eh(floor(vec2(p.x*22.,p.y*5.))+id+3.),.35);}}
  else if(q==k.y)r=D.y>0.?vec3(.8,.78,.72)*.75:mix(vec3(.36,.23,.14),vec3(.5,.35,.22),en(p.xz*vec2(16.,2.)))*.8;else r=w*.5;
  r*=mix(1.25,.32,smoothstep(0.,1.9,p.z));
  if(c>.45){vec2 l=(o+D*(.9/D.z)).xy-vec2(a*.6-.3,.36);r+=vec3(1.,.74,.42)*smoothstep(.16,.02,length(l))*.5;}
  // gordijnen, jaloezie of plant direct achter het glas
  float e=min(u.x,1.-u.x),g=.1+.2*b,z=.7+.3*sin(u.x*95.+sin(u.y*5.+id*9.)*1.5);if(a<.62&&e<g)r=mix(vec3(.86,.83,.76),vec3(.55,.5,.44),step(.7,c))*z*(.72+.2*u.y);else if(a>.86&&u.y>b*.6)r=vec3(.8,.78,.72)*(.55+.4*step(.22,fract(u.y*26.)));
  if(c<.3&&u.y<.32){vec2 l=(u-vec2(.3+b*.4,.0))*vec2(1.,1.5);float h=length(l-vec2(0.,.2))+en(u*26.+id*30.)*.13-.05;if(h<.15)r=vec3(.12,.24,.08)*(.5+en(u*40.));if(abs(l.x)<.07&&l.y<.12)r=vec3(.62,.4,.3);}
  return r;}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{vec3 K=kamer(eU,eI);totalEmissiveRadiance=K*K*dag+totalEmissiveRadiance*(K*1.15+.05);}`)});return m}
// een kamernummer per ruit (zes hoekpunten)
export function ruitnummers(g){const n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++){const r=Math.floor(i/6)+1;a[i]=(Math.sin(r*78.233)*43758.5453%1+1)%1}g.setAttribute('rid',new T.BufferAttribute(a,1));return g}
// verf en pleister: vuil, regenstrepen, ongelijke glans en heel lichte oneffenheid
export function verweer(m,k=1){keten(m,s=>{VERT(s);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 eP,eN;${RUIS}float eV;`).replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 a=abs(normalize(eN));vec2 q=a.y>.7?eP.xz:a.x>a.z?eP.zy:eP.xy;eV=en(q*1.7)*.45+en(q*7.)*.35+en(q*31.)*.2;float r=a.y>.7?.5:en(vec2(q.x*13.,q.y*.7))*.6+en(vec2(q.x*37.,q.y*1.6))*.4;float wit=smoothstep(.45,.85,dot(diffuseColor.rgb,vec3(.333)));
 diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.71,.65),vec3(1.03),smoothstep(.22,.7,eV*.55+r*.45)),${k.toFixed(2)}*mix(.55,1.,wit));}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.25,.72,eV),.05,1.);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float h=eV*.006;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),A=cross(Y,normal),B=cross(normal,X);float D=dot(X,A);vec3 G=sign(D)*(dFdx(h)*A+dFdy(h)*B);float ver=1.-smoothstep(6.,22.,vViewPosition.z);normal=normalize(abs(D)*normal-G*ver);}`)});return m}
// natte plekken tussen de stenen die de lucht spiegelen
export function nat(m){keten(m,s=>{VERT(s);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 eP,eN;${RUIS}float eNat;`).replace('#include <color_fragment>',`#include <color_fragment>\neNat=smoothstep(.66,.8,en(eP.xz*.21+7.)*.62+en(eP.xz*.9)*.26+en(eP.xz*4.1)*.12)*step(.5,normalize(eN).y);diffuseColor.rgb*=mix(1.,.62,eNat);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,eNat*.8);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,eNat*.55));')});return m}
// echte diepte: volgt per beeldpunt de kijkstraal door een hoogtekaart uit de scan, met schaduw van steen op voeg
export const zonU={value:new T.Vector3(0,1,0)};
export function diep(m,kaart,diepte,ver=15){keten(m,s=>{VERT(s);s.uniforms.hK={value:kaart};s.uniforms.zonR=zonU;let f=s.fragmentShader;
 f=f.replace('#include <common>',`#include <common>\nvarying vec3 eP,eN;uniform sampler2D hK;uniform vec3 zonR;vec2 pO=vec2(0.);float pS=1.,pD=0.;
 void diepte(vec2 uv){float af=length(eP-cameraPosition);vec3 a=dFdx(eP),b=dFdy(eP);vec2 u1=dFdx(uv),u2=dFdy(uv);if(af>${ver.toFixed(1)})return;vec3 N=normalize(eN),v=normalize(eP-cameraPosition);if(dot(N,v)>0.)N=-N;vec3 A=cross(b,N),B=cross(N,a);float d=dot(a,A);if(abs(d)<1e-12)return;vec3 gu=(A*u1.x+B*u2.x)/d,gv=(A*u1.y+B*u2.y)/d;
  float c=max(-dot(v,N),.16),H=${diepte.toFixed(4)}*(1.-smoothstep(${(ver*.55).toFixed(1)},${ver.toFixed(1)},af));vec2 D=vec2(dot(v,gu),dot(v,gv))*H/c;float lod=log2(max(length(u1),length(u2))*1024.)-.5;int n=int(mix(26.,9.,clamp(-dot(v,N),0.,1.)));float st=1./float(n),t=0.,h0=0.,h=1.-textureLod(hK,uv,lod).r;
  for(int i=0;i<n;i++){if(t>=h)break;h0=h;t+=st;h=1.-textureLod(hK,uv+D*t,lod).r;}float e=t-h,g=h0-(t-st);t-=st*clamp(e/max(e+g,1e-4),0.,1.);pO=D*t;pD=t;
  float z=dot(zonR,N);if(z>.03){vec2 L=vec2(dot(zonR,gu),dot(zonR,gv))*H/max(z,.14);float sch=0.;for(int i=1;i<7;i++){float q=float(i)/6.*t;sch=max(sch,(t-q)-(1.-textureLod(hK,uv+pO+L*q,lod).r));}pS=1.-clamp(sch*5.,0.,1.);}}`);
 f=f.replace('#include <map_fragment>',`diepte(vMapUv);\n#include <map_fragment>\ndiffuseColor.rgb*=mix(.5,1.,pS)*mix(1.,.62,pD);`);
 for(const c of['map_fragment','normal_fragment_begin','normal_fragment_maps','roughnessmap_fragment','aomap_fragment'])f=f.replace(`#include <${c}>`,T.ShaderChunk[c].replace(/v(Map|NormalMap|RoughnessMap|AoMap)Uv/g,'(v$1Uv+pO)'));
 s.fragmentShader=f.replace(/varying vec3 eP,eN;/g,(q,i,h)=>h.indexOf(q)===i?q:'')});return m}
// balk met afgeschuinde, zacht belichte randen in plaats van messcherpe hoeken
export function balk(w,h,d,r=.011){const m=Math.min(w,h,d);if(m<.022||Math.max(w,h,d)<.06)return new T.BoxGeometry(w,h,d);r=Math.min(r,m*.28);const H=[w/2,h/2,d/2],P=[],N=[],V=[],p=(s,a)=>[0,1,2].map(i=>s[i]*(H[i]-(i===a?0:r))),n=(s,a)=>[0,1,2].map(i=>i===a?s[i]:0);
 const vl=(q)=>{const[a,b,c]=q.map(e=>p(...e)),u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(k[0]*a[0]+k[1]*a[1]+k[2]*a[2]<0)q=q.slice().reverse();for(let i=1;i<q.length-1;i++)for(const e of[q[0],q[i],q[i+1]]){const x=p(...e),y=n(...e);P.push(...x);N.push(...y);V.push(e[1]===0?x[2]:x[0],e[1]===1?x[2]:x[1])}};
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,S=(x,y,z)=>{const s=[0,0,0];s[a]=x;s[b]=y;s[c]=z;return s};for(const s of[-1,1]){vl([[S(s,-1,-1),a],[S(s,1,-1),a],[S(s,1,1),a],[S(s,-1,1),a]]);for(const t of[-1,1])vl([[S(s,t,-1),a],[S(s,t,1),a],[S(s,t,1),b],[S(s,t,-1),b]])}}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])vl([[[x,y,z],0],[[x,y,z],1],[[x,y,z],2]]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));return g}

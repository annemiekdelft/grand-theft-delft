// Licht dat vooraf in Blender (Cycles) is doorgerekend: op een raster van punten is bekend hoeveel licht er uit zes richtingen binnenkomt.
// Fijn raster van 1 m rond de Markt, grof raster van 3 m voor de rest van de stad. Alle materialen lezen dit in plaats van een vaste omgevingskleur.
import * as T from 'three';
const leeg=()=>{const t=new T.Data3DTexture(new Uint32Array(1),1,1,1);t.format=T.RGBFormat;t.type=T.UnsignedInt5999Type;t.internalFormat='RGB9_E5';t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=4;t.needsUpdate=true;return t};
export const U={pvA:{value:leeg()},pvB:{value:leeg()},pvAan:{value:0},pvH:{value:1},pvK:{value:1}};
const R=[{x0:-95,z0:-72,d:1,nx:166,nz:145,ny:11},{x0:-360,z0:-290,d:3,nx:228,nz:201,ny:5}];
T.ShaderChunk.lights_physical_pars_fragment+=`
uniform sampler3D pvA,pvB;uniform float pvAan,pvH,pvK;
vec3 pvLees(sampler3D t,vec2 g,float y,float ny,vec3 n){vec3 q=n*n;float k=clamp(y,0.,ny-1.)+.5;float D=ny*6.;
 return texture(t,vec3(g,((n.x>0.?0.:1.)*ny+k)/D)).rgb*q.x+texture(t,vec3(g,((n.y>0.?2.:3.)*ny+k)/D)).rgb*q.y+texture(t,vec3(g,((n.z>0.?4.:5.)*ny+k)/D)).rgb*q.z;}
vec3 pvLicht(vec3 p,vec3 n,vec3 o){vec2 r=min(p.xz-vec2(-95.,-72.),vec2(70.,72.)-p.xz);float w=smoothstep(0.,9.,min(r.x,r.y));vec3 c=vec3(0.);
 if(w<1.){vec3 q=p+o*1.7;float y=(-2.+sqrt(max(0.,4.+1.6*(q.y-.6))))/.8;c=pvLees(pvB,(q.xz-vec2(-360.,-290.)+1.5)/(3.*vec2(228.,201.)),y,5.,n);}
 if(w>0.){vec3 q=p+o*.62;float y=(-.75+sqrt(max(0.,.5625+.3*(q.y-.3))))/.15;c=mix(c,pvLees(pvA,(q.xz-vec2(-95.,-72.)+.5)/vec2(166.,145.),y,11.,n),w);}
 return c;}`;
T.ShaderChunk.lights_fragment_maps+=`
#if defined( STANDARD ) && defined( RE_IndirectDiffuse )
if(pvAan>.5){vec3 pvP=cameraPosition-vViewPosition*mat3(viewMatrix),pvN=normalize(normal*mat3(viewMatrix)),pvG=normalize(nonPerturbedNormal*mat3(viewMatrix));
 vec3 pvI=pvLicht(pvP,pvN,pvG);irradiance=(pvI+pvH*vec3(.075,.078,.085))*pvK;
 #if defined( RE_IndirectSpecular )
  iblIrradiance=vec3(0.);vec3 pvR=reflect(normalize(pvP-cameraPosition),pvN);float pvO=dot(pvLicht(pvP,normalize(mix(pvR,pvN,.3)),pvG),vec3(.3,.5,.2))/pvH;pvO=clamp(pvO*1.5,.03,1.);if(material.roughness<.13)pvO=max(pvO,.75);radiance*=pvO;
 #endif
}
#endif`;
const gedaan=new WeakSet();
export function licht(m){if(!m?.isMeshStandardMaterial||gedaan.has(m))return;gedaan.add(m);const o=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=function(s,r){o?.call(m,s,r);Object.assign(s.uniforms,U)};m.customProgramCacheKey=()=>k+'pv';m.needsUpdate=true}
export const lichtOveral=sc=>sc.traverse(o=>{if(o.material)[].concat(o.material).forEach(licht)});
const klaar=new Map();let wil=-1;
export function haal(i){if(!klaar.has(i))klaar.set(i,Promise.all([0,1].map(async r=>{const q=R[r],a=await fetch(`licht/licht_${r}_${i}.bin`);if(!a.ok)throw Error('licht');const b=await new Response(a.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),t=new T.Data3DTexture(new Uint32Array(b),q.nx,q.nz,q.ny*6);t.format=T.RGBFormat;t.type=T.UnsignedInt5999Type;t.internalFormat='RGB9_E5';t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=4;t.needsUpdate=true;return t})));return klaar.get(i)}
// H: hoeveel licht een open plek krijgt, maat voor hoe afgesloten een plek is
export function zetLicht(i,H,K){wil=i;U.pvAan.value=0;return haal(i).then(([a,b])=>{if(wil!==i)return;U.pvA.value=a;U.pvB.value=b;U.pvH.value=H;U.pvK.value=K;U.pvAan.value=1},e=>console.warn('doorgerekend licht niet geladen',e))}

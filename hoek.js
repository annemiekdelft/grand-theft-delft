// De hoek van De Liefhebber, afgewerkt in Blender: elk voorwerp heeft daar zijn eigen vuil, slijtage, schaduw en weerkaatst licht gekregen.
// De scherpe materialen en de felle zon komen nog uit de game zelf, zodat ook wandelaars er schaduw geven.
import * as T from 'three';import {zonU} from './echt.js';
const leeg=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);leeg.needsUpdate=true;
const A={D:{t:{value:leeg},l:{value:leeg},v:{value:leeg},m:{value:1}},C:{t:{value:leeg},l:{value:leeg},v:{value:leeg},m:{value:1}}},aan={value:0},sterk={value:1},nacht={value:0},wie={value:[0,1,2,3].map(()=>new T.Vector3(0,-99,0))};
const beeldje=async(u,srgb)=>{const r=await fetch('hoek/'+u);if(!r.ok)throw Error(u);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(b);t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
const kop=`varying vec2 vB;uniform sampler2D bT,bL,bV;uniform float bM,bAan,bK,bNa;uniform vec3 bW[4],bZon;float bZ=1.,bN=0.,bO=1.;`;
function bakMat(bron,a,o={}){const m=bron.clone(),oud=o.kaal?null:bron.onBeforeCompile;m.vertexColors=false;m.side=T.FrontSide;m.emissiveIntensity=0;if(o.laag){m.polygonOffset=true;m.polygonOffsetFactor=-1.5;m.polygonOffsetUnits=-6}
 m.onBeforeCompile=(s,r)=>{oud?.call(m,s,r);Object.assign(s.uniforms,{bT:a.t,bL:a.l,bV:a.v,bM:a.m,bAan:aan,bK:sterk,bNa:nacht,bW:wie,bZon:zonU});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uvB;varying vec2 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=vec2(uvB.x,1.-uvB.y);');
  // lantaarns en terraslampen schijnen hier gewoon mee, anders ligt er 's avonds een donker vlak tussen de rest van de Markt
  let L=T.ShaderChunk.lights_fragment_begin,i=L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),d=L.slice(i);
  d=d.replace(/getDirectionalLightInfo\([^;]*\);/,q=>q+'\nvec3 bC=directLight.color;').replace('RE_Direct( directLight','if(bAan>.5){float q=directLight.color.g/max(bC.g,1e-5);directLight.color=bC*min(bZ,mix(1.,q,bN));}\nRE_Direct( directLight');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+kop).replace('#include <color_fragment>','#include <color_fragment>\n'+(o.doek?'diffuseColor.rgb*=mix(vec3(1.),texture2D(bT,vB).rgb,.45);':'diffuseColor.rgb*=texture2D(bT,vB).rgb;'))
  .replace('#include <lights_fragment_begin>',`vec3 bP=cameraPosition-vViewPosition*mat3(viewMatrix);if(bAan>.5){bZ=texture2D(bV,vB).r;bZ=smoothstep(.04,.96,bZ);${o.laag?'bN=bNa;':''}
   for(int i=0;i<4;i++){vec3 q=bP-bW[i];if(dot(q,q)>36.)continue;vec2 z=bZon.xz;float zz=max(dot(z,z),1e-4),t=clamp(-dot(q.xz,z)/zz,0.,2.2/max(bZon.y,.2));vec3 r=q+bZon*t;float h=length(vec2(length(r.xz),max(0.,max(-r.y,r.y-1.9))));bN=max(bN,1.-smoothstep(.45,.75,h));bO*=1.-.45*exp(-dot(q.xz,q.xz)*9.)*exp(-max(q.y,0.)*3.);}}\n`+L.slice(0,i)+d)
  .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
   #if defined( RE_IndirectDiffuse )
   if(bAan>.5){vec3 q=texture2D(bL,vB).rgb;q=q*q*bM;${o.doek?'q=mix(q,vec3(dot(q,vec3(.3,.6,.1))),.6)*vec3(1.42,1.27,1.02);':''}vec3 u=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float n=1.+clamp(dot(normal-nonPerturbedNormal,u)*.55+dot(normal,nonPerturbedNormal)-1.,-.6,.4);vec3 pvB0=irradiance;irradiance=q*bK*bO*n;${o.laag?'irradiance=mix(irradiance,max(irradiance,pvB0*bO),bNa);':''}
    #if defined( RE_IndirectSpecular )
    iblIrradiance=vec3(0.);radiance*=clamp(dot(q,vec3(.4,.8,.4)),.06,1.)*bO;
    #endif
   }
   #endif`)};
 m.customProgramCacheKey=()=>(o.kaal?'':bron.customProgramCacheKey())+'hoek'+(o.kaal?1:0)+(o.doek?'d':'')+'p'+(o.laag?'l':'');return m}
export async function bouwHoek({lief,mats,mF}){
 const r=await fetch('hoek/vorm.bin');if(!r.ok)throw Error('hoek');const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),kl=new DataView(b).getUint32(0,true),K=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,kl))),G=new T.Group(),M=lief.M;
 const bron={22:M.bord,24:M.luifel,25:M.tegel,27:M.metaal,28:M.teak,29:M.weef,30:M.mat,31:M.doek,34:M.verf,36:M.in,37:M.glans,40:M.inh,41:M.donker,44:M.roest,0:mats[0],1:mats[1],4:mats[4],5:mats[5],9:mF,50:mF},gem=new Map();
 for(const k of K){const q=bron[k.nr];if(!q)continue;const stad=k.s==='C'&&![25,36,40].includes(k.nr),at=k.s==='C'?'C':'D';const o=4+kl+k.o,v=new Uint16Array(b.slice(o,o+k.n*18)),e=new Int8Array(v.buffer),ix=new Uint32Array(b.slice(o+k.n*18,o+k.n*18+k.t*4)),P=new Float32Array(k.n*3),N=new Float32Array(k.n*3),U=new Float32Array(k.n*2),W=new Uint16Array(k.n*2);
  for(let i=0;i<k.n;i++){for(let j=0;j<3;j++){P[i*3+j]=k.p[0][j]+v[i*9+j]/65535*k.p[1][j];N[i*3+j]=e[i*18+14+j]/127}for(let j=0;j<2;j++){U[i*2+j]=k.u[0][j]+v[i*9+3+j]/65535*k.u[1][j];W[i*2+j]=v[i*9+5+j]}}
  const rp=(q.map??q.normalMap)?.repeat;if(rp&&k.nr!==31&&k.nr!==24)for(let i=0;i<k.n;i++){U[i*2]/=rp.x;U[i*2+1]/=rp.y}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('uvB',new T.BufferAttribute(W,2,true));g.setIndex(new T.BufferAttribute(ix,1));
  const id=k.nr+at;if(!gem.has(id))gem.set(id,bakMat(q,A[at],{laag:stad,kaal:k.nr===36||k.nr===40,doek:k.nr===31||k.nr===24}));const z=new T.Mesh(g,gem.get(id));z.castShadow=!stad&&k.s==='D';z.receiveShadow=true;z.matrixAutoUpdate=false;G.add(z)}
 const[a,c]=await Promise.all([beeldje('tint_D.webp',true),beeldje('tint_C.webp',true)]);A.D.t.value=a;A.C.t.value=c;lief.groep.add(G);G.updateMatrixWorld(true);lief.groep.traverse(o=>{if(o.userData.hoek)o.visible=false});return G}
let wil=-1,maten;
export async function lichtHoek(i,K){wil=i;aan.value=0;try{maten??=await(await fetch('hoek/maten.json')).json();const t=await Promise.all(['D','C'].flatMap(a=>[beeldje(`licht_${a}_${i}.webp`),beeldje(`zon_${a}_${i}.webp`)]));if(wil!==i){t.forEach(q=>q.dispose());return}
 ['D','C'].forEach((a,n)=>{for(const[k,q]of[['l',t[n*2]],['v',t[n*2+1]]]){if(A[a][k].value!==leeg)A[a][k].value.dispose();A[a][k].value=q}A[a].m.value=maten[a+i]});sterk.value=K;nacht.value=i===2?1:0;aan.value=1}catch(e){console.warn('hoeklicht niet geladen',e)}}
export function wandelaars(L){L.forEach((p,i)=>i<4&&wie.value[i].copy(p))}
// glas: de spiegeling blijft vol zichtbaar, ook al is de ruit zelf bijna doorzichtig
export function helderGlas(m){const o=m.onBeforeCompile,k=m.customProgramCacheKey();m.ior=1.75;m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcAlphaFactor;m.onBeforeCompile=function(s,r){o?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','vec3 gS=totalSpecular;float gA=clamp(max(gS.r,max(gS.g,gS.b)),0.,.85);gl_FragColor=vec4(totalDiffuse*diffuseColor.a+gS,diffuseColor.a+(1.-diffuseColor.a)*gA*.4);')};m.customProgramCacheKey=()=>k+'hg';m.needsUpdate=true}

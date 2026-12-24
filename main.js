import {nieuweKerk,stadhuis} from './monument.js';
import * as T from 'three';import {Water} from 'three/addons/objects/Water.js';
import * as X from './texturen.js';import * as O from './objecten.js';import {bouwMarkt,huisnummer} from './markt.js';import {vlakken,inTerras,etalages,namen,bouwTerrassen} from './zaken.js';import {bouwToros} from './toros.js';import {bouwLiefhebber} from './liefhebber.js';import {maakBeeld} from './beeld.js';import {kamers,ruitnummers,verweer,nat,dag,diep,zonU} from './echt.js';import {lichtOveral,zetLicht} from './licht.js';import {bouwHoek,lichtHoek,wandelaars,helderGlas} from './hoek.js';import {bouwSplat,buiten} from './splat.js';import {STUKKEN} from './stukken.js';import {Personage} from './personage.js';import {maakZitten} from './zitten.js';
const $=i=>document.getElementById(i),go=$('go'),coarse=matchMedia('(pointer:coarse)').matches,blender=!coarse||new URLSearchParams(location.search).has('blender');
// ---------- laden
const total=5.6e6;let got=0;
// al geklikt tijdens het laden? Dan start de game vanzelf zodra hij klaar is
let vroeg=false;go.onclick=()=>{vroeg=true;go.style.cursor='progress'};go.style.cursor='progress';
async function load(u){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);got+=value.length;$('balk').textContent=`Laden ${Math.min(99,got/total*100|0)}%`}return new Blob(p)}
const js=async u=>JSON.parse(await(await load(u)).text());
const gz=async u=>new Response((await load(u)).stream().pipeThrough(new DecompressionStream('gzip'))).json(); // kaartbestanden zijn ingepakt om ruimte te sparen
async function unz(s){if(!s)return null;const b=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const img=async u=>createImageBitmap(await load(u),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
const [stad,obj,[info],marktG,kaart,foto]=await Promise.all([gz('stad.bin'),gz('objecten.bin'),js('info.json'),js('markt.json'),img('loopkaart.png'),img('luchtfoto.jpg')]);
// ---------- basis
const re=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
re.shadowMap.enabled=true;re.shadowMap.type=T.PCFShadowMap;re.toneMapping=T.AgXToneMapping;const beeld=maakBeeld(re,!coarse);
// zon die bijna langs een muur strijkt dooft zacht uit; anders geeft de schaduwkaart strepen
{const k='getDirectionalLightInfo( directionalLight, directLight );';if(!T.ShaderChunk.lights_fragment_begin.includes(k))console.warn('schaduwcorrectie past niet');T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(k,k+' directLight.color*=smoothstep(.02,.26,dot(geometryNormal,directLight.direction));')}
let pr=Math.min(devicePixelRatio,coarse?1.25:2);re.setPixelRatio(pr);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.12,1500);cam.layers.enable(1);sc.fog=new T.FogExp2(0xffffff,.0016);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(coarse?2048:4096,coarse?2048:4096);const sb=sun.shadow.camera;sb.left=sb.bottom=-85;sb.right=sb.top=85;sb.near=1;sb.far=520;sun.shadow.bias=-.0003;sun.shadow.normalBias=.09;sc.add(sun,sun.target);
const hemi=new T.HemisphereLight(0xffffff,0x887766,.5);sc.add(hemi);
// strook voor Markt 66-72: de kaart kent hier nog een muurtje (oude terrasafscheiding), op foto's staat het er niet
const voorToros=(x,z)=>{x-=38.2;z+=58.35;const d=x*.486+z*.874,u=x*.874-z*.486;return u>-15&&u<2.2&&d>.4&&d<3.2};
const skyU={top:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},cl:{value:new T.Color()},sd:{value:new T.Vector3(0,1,0)},t:{value:0},st:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 top,hor,glow,cl,sd;uniform float t,st;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-y*3.6),1.1));float s=max(dot(v,sd),0.);c+=glow*(pow(s,7.)*.28+pow(s,90.)*.6+smoothstep(.9994,.9997,s)*9.);
if(v.y>.015){vec2 p=v.xz/(v.y+.16)*1.25+t*.004;float k=fb(p*1.1+fb(p*.7)*.6),m=smoothstep(.47,.78,k)*smoothstep(.015,.16,v.y);float lit=fb(p*1.1+sd.xz*.16);vec3 cc=mix(cl*.72,cl*1.08+glow*pow(s,4.)*.5,clamp(.5+(k-lit)*3.2,0.,1.));c=mix(c,cc,m*.88);vec2 g=floor(v.xz/(v.y+.2)*260.);c+=st*(1.-m)*step(.9972,h(g))*h(g+7.);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sc.add(sky);
const pm=new T.PMREMGenerator(re),envS=new T.Scene();let envT;
// Nieuwe Kerk en stadhuis worden apart gebouwd (monument.js); de blokken uit de kaart vervallen daar
const NK=31*Math.PI/180,FS=Math.atan2(.868,-.498),lok=(x,z,X,Z,h)=>{x-=X;z-=Z;return[x*Math.cos(h)-z*Math.sin(h),x*Math.sin(h)+z*Math.cos(h)]};
const inKerk=(x,z,r=0)=>{const[u,v]=lok(x,z,54.9,-38.6,NK);return u>-11-r&&u<98+r&&v>-24.6-r&&v<17.4+r&&!(u<9-r&&v<-10.5-r)},inStad=(x,z,r=0)=>{const[u,v]=lok(x,z,-55.1,23,FS);return Math.abs(u)<13.9+r&&v>-30.2-r&&v<2.6+r};
// ---------- stad
const scan=await X.scans(),mats=X.materials(scan);verweer(mats[1],.9);verweer(mats[3],.6);nat(mats[4]);nat(mats[5]);if(scan.steen?.hoogte)diep(mats[0],scan.steen.hoogte,.013,15);if(scan.klinker?.hoogte)diep(mats[4],scan.klinker.hoogte,.011,13);let water;const wN=X.waterNormals();
for(const r of stad){const D=new Int16Array(await unz(r.p)),n=r.n,p=new Float32Array(n*3);
  for(let a=0;a<3;a++){let s=0;for(let i=0;i<n;i++){s=(s+D[a*n+i])<<16>>16;p[i*3+a]=s/80}}
  const g=new T.BufferGeometry();
  if(r.m===9){const q=new Float32Array(n*3);for(let i=0;i<n;i++){q[i*3]=p[i*3];q[i*3+1]=-p[i*3+2]}g.setAttribute('position',new T.BufferAttribute(q,3));g.computeVertexNormals();
    water=new Water(g,{textureWidth:coarse?384:768,textureHeight:coarse?384:768,waterNormals:wN,sunDirection:new T.Vector3(),sunColor:0xffffff,waterColor:0x1b2a1f,distortionScale:.9,fog:true});water.material.uniforms.size.value=2.6;water.rotation.x=-Math.PI/2;water.position.y=-.42;sc.add(water);continue}
  const C=new Uint8Array(await unz(r.c)),m=n/3,c=new Float32Array(n*3),uv=new Float32Array(n*2),N=new Float32Array(n*3),k=new T.Color();
  for(let f=0;f<m;f++){const o=f*9,ax=p[o+3]-p[o],ay=p[o+4]-p[o+1],az=p[o+5]-p[o+2],bx=p[o+6]-p[o],by=p[o+7]-p[o+1],bz=p[o+8]-p[o+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    let tx=1,tz=0;const h=Math.hypot(x,z);if((r.m<3||r.m===8)&&h>.02){tx=z/h;tz=-x/h} // u langs de gevel of dakrand
    k.setRGB(C[f]/255,C[m+f]/255,C[2*m+f]/255,T.SRGBColorSpace);const lo=Math.min(p[o+1],p[o+4],p[o+7]);if(r.m<4||r.m===8){const ok=f=>[0,3,6].every(j=>f(p[o+j],p[o+j+2]));if(ok(inKerk)||ok(inStad)){for(let i=0;i<9;i++)p[o+i]=p[o+i%3];continue}}if((r.m<4||r.m>6||lo>.3)&&Math.max(p[o+1],p[o+4],p[o+7])<1.9){const X=(p[o]+p[o+3]+p[o+6])/3+55.48,Z=(p[o+2]+p[o+5]+p[o+8])/3+5.84,b=-1.047+Math.PI/2,U=X*Math.cos(b)-Z*Math.sin(b),Q=X*Math.sin(b)+Z*Math.cos(b);if(U>2.72&&U<4.2&&Q>-13&&Q<1.5||voorToros((p[o]+p[o+3]+p[o+6])/3,(p[o+2]+p[o+5]+p[o+8])/3)){for(let i=0;i<9;i++)p[o+i]=p[o+i%3]}}
    for(let i=0;i<3;i++){const q=o+i*3,j=f*6+i*2;N[q]=x;N[q+1]=y;N[q+2]=z;uv[j]=p[q]*tx+p[q+2]*tz;
      uv[j+1]=r.m<2||r.m===8?p[q+1]:r.m===2?(y>.05?p[q+1]/Math.max(h,.2):p[q+1]):-p[q+2];
      if(r.m===4&&!i&&k.r>k.b*1.5&&k.g>.1)k.set(0xcabfa9);const s=r.m<2&&p[q+1]<lo+.05&&lo<2.5?.7:1;c[q]=k.r*s;c[q+1]=k.g*s;c[q+2]=k.b*s}}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(c,3));
  if(r.m===2){ // rode pannen en grijze leien elk hun eigen materiaal
    const rood=[],grijs=[];for(let i=0;i<n;i+=3)(c[i*3]>c[i*3+2]*1.45?rood:grijs).push(i,i+1,i+2);g.setIndex(rood.concat(grijs));g.addGroup(0,rood.length,0);g.addGroup(rood.length,grijs.length,1)}
  if(r.m===6){ // losse asfaltvlakjes op de Markt zijn in het echt gewoon klinkers
    const kl=[],as=[];for(let i=0;i<n;i+=3){const X=(p[i*3]+p[i*3+3]+p[i*3+6])/3,Z=(p[i*3+2]+p[i*3+5]+p[i*3+8])/3,q=X>-62&&X<48&&Math.abs(Z)<48;(q?kl:as).push(i,i+1,i+2);if(q)for(let j=0;j<3;j++)new T.Color(0xcabfa9).toArray(c,(i+j)*3)}g.setIndex(as.concat(kl));g.addGroup(0,as.length,0);g.addGroup(as.length,kl.length,1)}
  const e=new T.Mesh(g,r.m===2?[mats[2],mats.lei]:r.m===6?[mats[6],mats[4]]:mats[r.m]);e.castShadow=r.m<4||r.m===8;e.receiveShadow=true;e.matrixAutoUpdate=false;sc.add(e)}
// ---------- objecten, per vak van 80 m
const V=T.DoubleSide,mF=new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),mI=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25});
const glass=new T.MeshStandardMaterial({color:0x5d6b76,roughness:.06,metalness:.8,envMapIntensity:1.15,emissive:0xffb45e,emissiveIntensity:0}),shopT=X.shopTexture(),shopG=new T.MeshStandardMaterial({color:0x555555,map:shopT,roughness:.08,metalness:.1,emissiveMap:shopT,emissive:0xffffff,emissiveIntensity:.25,envMapIntensity:1.1});
shopT.wrapS=T.RepeatWrapping;shopG.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfloat hs=floor(fract(sin(dot(floor(instanceMatrix[3].xz*2.),vec2(12.98,78.2)))*4375.5)*8.)/8.;vMapUv.x+=hs;vEmissiveMapUv.x+=hs;')};
// willekeurig verlichte ramen in de avond
glass.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 iw=instanceMatrix[3].xyz;vL=step(.56,fract(sin(dot(floor(iw*2.),vec3(12.98,78.2,37.7)))*4375.5));');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vL;\n#include <emissivemap_fragment>')};const kerkG=glass.clone();kamers(glass,true);glass.color.set(0x6d7a84);glass.metalness=.26;
const leafT=X.leafTexture(),mL=new T.MeshStandardMaterial({map:leafT,vertexColors:true,alphaTest:.42,side:V,roughness:.8});mL.onBeforeCompile=s=>{s.uniforms.t=skyU.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x+instanceMatrix[3].z;transformed+=vec3(sin(t*1.3+ph+position.y*3.),0.,cos(t*1.1+ph+position.x*3.))*.022;');
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
const mL2=mL.clone();mL2.map=X.twijgTexture();mL2.alphaTest=.35;mL2.onBeforeCompile=s=>{mL.onBeforeCompile(s);s.vertexShader=s.vertexShader.replace('*.022','*.012')};const barkM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),bomen=[],opMarkt=r=>r[0]>-76&&r[0]<135&&r[2]>-100&&r[2]<60;
const near=[],dm=new T.Object3D(),col=new T.Color(),CS=80;dm.rotation.order='YXZ';
const lampen=[],bulbM=new T.MeshBasicMaterial({color:0xffd9a0});
function build(rows,geo,mat,place,{layer=0,shadow=false,dist=0,color=true,naam=''}={}){const cells=new Map();rows.forEach(r=>{const k=Math.floor(r[0]/CS)+','+Math.floor(r[2]/CS);(cells.get(k)??cells.set(k,[]).get(k)).push(r)});
  for(const l of cells.values()){const m=new T.InstancedMesh(geo,mat,l.length);l.forEach((r,i)=>{dm.position.set(r[0],r[1],r[2]);dm.rotation.set(0,r[3]+Math.PI/2,0);dm.scale.set(1,1,1);dm.schuin=0;place(r,dm);dm.updateMatrix();if(dm.schuin)dm.matrix.elements[1]=dm.schuin;m.setMatrixAt(i,dm.matrix);if(color)m.setColorAt(i,col.setRGB(r[6]/255,r[7]/255,r[8]/255,T.SRGBColorSpace))});m.name=naam;m.castShadow=shadow;m.receiveShadow=true;m.layers.set(layer);m.computeBoundingSphere();m.matrixAutoUpdate=false;sc.add(m);if(dist)near.push([m,m.boundingSphere,dist])}}
const wh=(r,d)=>d.scale.set(r[4],r[5],1),slope=(r,d)=>{d.scale.x=r[4];d.schuin=Math.tan(r[5])*r[4]};
// bij De Liefhebber staan eigen details; de automatische onderdelen daar vervallen
const lb=-1.047+Math.PI/2,bijLief=r=>{const x=r[0]+55.48,z=r[2]+5.84,X=x*Math.cos(lb)-z*Math.sin(lb),Z=x*Math.sin(lb)+z*Math.cos(lb);return X>2.3&&X<3.6&&Z>-12.6&&Z<.6||X>-4.4&&X<5.3&&Z>.1&&Z<12.2};
const tv=vlakken(marktG,huisnummer),pal=[];
for(const{t,d}of obj){const rows=[];for(let i=0;i<d.length;i+=9){const r=d.slice(i,i+9);if(t==='step'&&inStad(r[0],r[2],3))continue;if(t==='art'&&r[0]>-70&&r[0]<140&&r[2]>-90&&r[2]<50)continue;if(t==='tree'||t==='lamp'||t==='bol'){if(r[0]>-115&&r[0]<75&&Math.abs(r[2])<95)pal.push([r[0],r[2],t==='tree'?.45:.2])}if((t==='bike'||t==='bench'||t==='mod')&&t!=='mod'&&inTerras(tv,r[0],r[2]))continue;if((t==='tree'||!bijLief(r))&&!(!['tree','lamp','bol','bike','bench','art'].includes(t)&&(inKerk(r[0],r[2],.5)||inStad(r[0],r[2],.5))))rows.push(r)}if(!rows.length)continue;
  if(O.shapes[t]){const s=O.shapes[t];build(rows,s.frame,mF,wh,{layer:t==='win'||t==='mod'?1:0,dist:t==='goth'||t==='state'?0:t==='shop'?260:190});build(rows,s.glass,t==='shop'?shopG:t==='goth'?kerkG:glass,wh,{color:false})}
  else if(t==='tree'){{const fijn=[];for(let i=rows.length-1;i>=0;i--)if(opMarkt(rows[i]))fijn.push(...rows.splice(i,1));for(let v=0;v<3;v++){const l=fijn.filter((_,i)=>i%3===v),b=O.fijneBoom(5+v*31),k=(r,q)=>{q.position.y+=r[5]-r[4]*.62;q.scale.set(r[4]*.86,r[4]*.9,r[4]*.86)};bomen.push([b,l]);build(l,b.stam,barkM,(r,q)=>{const h=r[5]-r[4]*1.18;q.scale.set(r[4]*.9,h,r[4]*.9)},{shadow:true,color:false,naam:'boomstam'});build(l,b.takken,barkM,k,{shadow:true,color:false,naam:'boomstam'});build(l,b.blad,mL2,k,{shadow:true,naam:'boomblad'})}}build(rows,O.trunk(),mF,(r,q)=>{const h=Math.max(2.2,r[5]-r[4]*1.25);q.scale.set(.6+r[4]*.09,h,.6+r[4]*.09)},{shadow:true,color:false});build(rows,O.crown(),mL,(r,q)=>{q.position.y+=r[5]-r[4]*.62;q.scale.set(r[4]*.82,r[4]*.86,r[4]*.82)},{shadow:true})}
  else if(t==='lamp'){build(rows,O.simple.lamp,mI,()=>{},{shadow:true,dist:240});build(rows,new T.CylinderGeometry(.2,.12,.36,6),bulbM,(r,q)=>{q.position.y+=3.92;q.scale.setScalar(1.22)},{color:false});rows.forEach(r=>lampen.push([r[0],r[1]+3.9,r[2]]))}
  else if(t==='rail')build(rows,O.simple.rail,mI,slope,{dist:200,shadow:true});
  else if(['corn','cope','kade'].includes(t))build(rows,O.simple[t],mF,(r,q)=>{slope(r,q);if(t==='kade')q.schuin=0},{});
  else if(t==='butt'||t==='chim'||t==='step'||t==='shut')build(rows,O.simple[t],mF,wh,{shadow:t!=='shut',dist:t==='shut'?190:0});
  else if(t==='awn')build(rows,O.simple.awn,mF,(r,q)=>{q.scale.x=r[4]},{shadow:true});
  else build(rows,O.simple[t],t==='bike'||t==='bol'?mI:mF,()=>{},{shadow:true,dist:t==='bike'?130:t==='art'?0:150})}
// ---------- bijzondere gebouwen
const mS=mats[1].clone();mS.map=null;mS.vertexColors=true;mS.roughness=.9;mS.side=V;verweer(mS,1);verweer(mats[8],1);
function steen(g){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=n.getX(i),z=n.getZ(i),h=Math.hypot(x,z);u[i*2]=h>.3?(p.getX(i)*z-p.getZ(i)*x)/h:p.getX(i);u[i*2+1]=h>.3?p.getY(i):p.getZ(i)}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
function put(g,x,y,z,ry,m=mS){const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.y=ry;e.castShadow=e.receiveShadow=true;sc.add(e);return e}
const ok=put(steen(O.oudeKerkToren()),-273.8,1.2,-93.2,8*Math.PI/180,mats[0]);ok.rotation.order='ZYX';ok.rotation.z=.026; // de Scheve Jan staat ongeveer 2 meter uit het lood
const kerkT=X.glasInLood(),kerkR=new T.MeshStandardMaterial({color:0x6a7276,map:kerkT,roughness:.16,metalness:.45,envMapIntensity:.9,emissive:0xffb868,emissiveMap:kerkT,emissiveIntensity:0});const raadR=new T.MeshStandardMaterial({color:0x2b3134,roughness:.1,metalness:.6,envMapIntensity:.9,emissive:0xffb060,emissiveIntensity:0});const fs=FS;{const mL=mS.clone();mL.roughness=.55;mL.metalness=.35;const mG=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.75}),mR=new T.MeshStandardMaterial({color:0x2b3134,roughness:.1,metalness:.6,envMapIntensity:.9});const MB={baksteen:mats[0],blok:mats[8],steen:mS,lei:mats.lei,lood:mL,verf:mF,goud:mG,glas:mR,kerkglas:kerkR};
 const ML=await load('monument_licht.bin').then(b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b=>new Uint8Array(b)).catch(()=>null);let mi=0;for(const[g,x,y,z,h]of[[nieuweKerk(),54.9,.1,-38.6,NK],[stadhuis(),-55.1,.6,23,FS]])for(const k in g){const nq=g[k].attributes.position.count,ca=g[k].attributes.color;if(ML&&ca&&!/glas/.test(k))for(let i=0;i<nq;i++){const l=Math.min(1,.36+1.05*Math.sqrt(ML[mi+i]/31));ca.setXYZ(i,ca.getX(i)*l,ca.getY(i)*l*(.97+.03*l),ca.getZ(i)*l*(.92+.08*l))}mi+=nq;const e=put(g[k],x,y,z,h,MB[k]);e.name='monument_'+k;if(k==='glas'&&h===FS){const p=g[k].attributes.position.count,b=Math.floor(p/36),ix=[[],[]];for(let i=0;i<p;i++)ix[(Math.floor(i/36)*7+3)%11<6&&i<b*36?1:0].push(i);g[k].setIndex(ix[0].concat(ix[1]));g[k].addGroup(0,ix[0].length,0);g[k].addGroup(ix[0].length,ix[1].length,1);e.material=[mR,raadR]}if(/glas/.test(k)){g[k].deleteAttribute('color');e.castShadow=false}}}
put(O.hugo(),24.9,.2,-27.3,fs+Math.PI);
put(O.hart(),151.3,.3,-73.1,.9,new T.MeshPhysicalMaterial({color:0x1238a8,roughness:.12,metalness:.2,clearcoat:1,side:V}));
for(const[x,y,z,a,n]of info.borden){const m=new T.Mesh(new T.PlaneGeometry(1.5,.26),new T.MeshStandardMaterial({map:X.signTexture(n),roughness:.35}));m.position.set(x,y,z);m.rotation.y=a+Math.PI/2;m.layers.set(1);sc.add(m)}
// ---------- loopkaart
const kc=new OffscreenCanvas(kaart.width,kaart.height).getContext('2d',{willReadFrequently:true});kc.drawImage(kaart,0,0);const KD=kc.getImageData(0,0,kaart.width,kaart.height).data,KW=kaart.width,KH=kaart.height;
const ix=(x,z)=>{const i=((x+360)*4)|0,j=((z+290)*4)|0;return i<0||j<0||i>=KW||j>=KH?-1:(j*KW+i)*4};
const vrij=(x,z)=>{const i=ix(x,z);return i>=0&&KD[i]>127},huis=(x,z)=>{const i=ix(x,z);return i>=0&&KD[i+2]>127};
for(let x=22;x<42;x+=.1)for(let z=-62;z<-44;z+=.1){const i=ix(x,z);if(i>=0&&voorToros(x,z)&&!(KD[i+2]>127))KD[i]=255}
const ruw=(x,z)=>{const i=ix(x,z);return i<0?0:KD[i+1]/60-1};
const hoogte=(x,z)=>(ruw(x,z)*2+ruw(x-.4,z)+ruw(x+.4,z)+ruw(x,z-.4)+ruw(x,z+.4))/6;
// ---------- gevels aan de Markt
verweer(mF);const gM=new T.MeshStandardMaterial({color:0x6d7a84,roughness:.05,metalness:.26,envMapIntensity:.95}),lM=gM.clone();lM.emissive.set(0xffb45e);kamers(gM);kamers(lM);const etT=etalages(),pM=new T.MeshStandardMaterial({color:0x777777,map:etT,emissiveMap:etT,emissive:0xffffff,roughness:.08,metalness:.1,envMapIntensity:1.1});
const mk_=bouwMarkt(marktG,hoogte,[20]);ruitnummers(mk_.glas);ruitnummers(mk_.licht);for(const[g,m,c]of[[mk_.muur,mats[0],1],[mk_.stuc,mats[1],1],[mk_.hout,mF,1],[mk_.glas,gM,0],[mk_.licht,lM,0],[mk_.pui,pM,0]]){const e=new T.Mesh(g,m);e.castShadow=!!c;e.receiveShadow=true;sc.add(e)}for(const b of mk_.borden)sc.add(b);
const lfm=marktG.find(m=>huisnummer(m)===20),lief=bouwLiefhebber({m:lfm,g:hoogte(lfm.x+1,lfm.z+2),muurM:mats[0],scan});sc.add(lief.groep);lampen.push(...lief.lampen);
sc.add(namen(mk_.lijst));const terr=bouwTerrassen({vl:tv,hoogte,vrij,obst:pal.concat([[24.9,-27.3,2.4]]),mat:mF,glasMat:lief.glas,lijst:mk_.lijst});sc.add(terr.groep);const toros=bouwToros(mk_.lijst,hoogte);lampen.push(...toros.lampen);sc.add(toros.groep);lampen.push(...terr.lampen);
const stam=new Map();for(const s of[...info.stammen,[24.9,-27.3,2.4],[151.3,-73.1,1]]){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(Math.floor(s[0]/4)+a)+','+(Math.floor(s[1]/4)+b);(stam.get(k)??stam.set(k,[]).get(k)).push(s)}}
const gevels=marktG.map(m=>[m.x,m.z,Math.cos(m.a),-Math.sin(m.a),m.W/2]);
const past=(x,z,r=.3)=>{if(lief.raakt(x,z,r)||terr.raakt(x,z,r)||toros.raakt(x,z,r))return false;for(const[gx,gz,nx,nz,h]of gevels){const dx=x-gx,dz=z-gz,d=dx*nx+dz*nz;if(d>-.6&&d<.3+r&&Math.abs(dz*nx-dx*nz)<h+r*.5)return false}for(let a=0;a<8;a++)if(!vrij(x+Math.cos(a*.785)*r,z+Math.sin(a*.785)*r))return false;for(const s of stam.get(Math.floor(x/4)+','+Math.floor(z/4))??[])if((x-s[0])**2+(z-s[1])**2<(s[2]+r)**2)return false;return true};
// alles wat lopend vanaf de Markt bereikbaar is (raster van 1 m)
const bereik=new Uint8Array(680*600);{const q=[[-24,14]];bereik[(14+290)*680+(-24+360)]=1;while(q.length){const[x,z]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,k=(Z+290)*680+X+360;if(X<-359||X>318||Z<-289||Z>308||bereik[k]||!past(X,Z,.32)||!past(x+a/2,z+b/2,.32))continue;bereik[k]=1;q.push([X,Z])}}}
const open_=(x,z)=>bereik[(Math.round(z)+290)*680+Math.round(x)+360]===1;
function dichtbij(x,z){for(let r=0;r<40;r+=.5)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*r,Z=z+Math.sin(a*.3927)*r;if(open_(X,Z)&&past(X,Z,1.1))return[X,Z]}return[x,z]}
function stap(p,dx,dz){const n=Math.ceil(Math.hypot(dx,dz)/.12)||1;dx/=n;dz/=n;for(let i=0;i<n;i++){if(past(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz;continue}
  let ok=false;for(const a of[.5,-.5,.95,-.95,1.35,-1.35]){const c=Math.cos(a),s=Math.sin(a),X=(dx*c-dz*s)*c,Z=(dx*s+dz*c)*c;if(past(p.x+X,p.z+Z)){p.x+=X;p.z+=Z;ok=true;break}}if(!ok)return false}return true}
// bestrating waar op de kaart nog het oude muurtje in de Bonte Ossteeg stond
{const g=new T.PlaneGeometry(2.7,17,5,34),p=g.attributes.position,u=g.attributes.uv,c=new Float32Array(p.count*3),k=new T.Color(0xcabfa9);for(let i=0;i<p.count;i++){const q=lief.wereld(p.getX(i)+4.0,0,p.getY(i)-5.4),a=q.x??q[0],b=q.z??q[2];p.setXYZ(i,a,hoogte(a,b)-.012,b);u.setXY(i,a,-b);k.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.index.array.reverse();g.computeVertexNormals()}const e=new T.Mesh(g,mats[4]);e.receiveShadow=true;sc.add(e)}
// ---------- speler en voorbijgangers
const sp=new Personage();sc.add(sp.group);const S={x:0,z:0,y:0,vy:0,v:0,h:0,yaw:0,pit:.14,d:4.6,cd:4.6,lucht:false};
let nt=0;const plekken={'Markt':[-24,14,54.9,-38.6],'De Liefhebber':[...lief.wereld(-1,0,14.5).filter((_,i)=>i!==1),...lief.wereld(0,0,0).filter((_,i)=>i!==1)],'Stadhuis':[-22,4,-55,23],'Nieuwe Kerk':[8,-10,54.9,-38.6],'Oude Kerk':[-280,-40,-274,-93],'Beestenmarkt':[204,18,232,46],'Wijnhaven':[-122,36,-92,95],'Oude Delft':[-249,8,-292,-80],'Voldersgracht':[-62,-38,10,-82],'Koornmarkt':[-64,150,-20,250]};
function naar(n){if(vogel)vlucht();zit.weg();const[a,b,c,d]=plekken[n];[S.x,S.z]=dichtbij(a,b);S.y=hoogte(S.x,S.z);S.h=S.yaw=Math.atan2(c-S.x,d-S.z);S.pit=n.includes('erk')||n==='Markt'?-.06:.1;S.cd=S.d;nt=0;for(const l of lopers)l.weg=true;tick(0)}
const kl=[0x7a2f3a,0x3d5a45,0x222831,0xc9b28a,0x56657d,0x8a5a2b,0xb7bcc2,0x31475e],hr=[0x20160f,0x6b4226,0xb58a4a,0x8d8d8d,0x3a2416],hd=[0xe2b08f,0xc58c65,0x8a5a3c,0xf0c5a5],pk=a=>a[Math.random()*a.length|0];
const lopers=[];for(let i=0;i<(coarse?7:14);i++){const p=new Personage({jas:pk(kl),broek:pk([0x23262e,0x3b4660,0x5a4a3c,0x1c1c1f]),haar:pk(hr),huid:pk(hd),sjaal:pk(kl),lang:Math.random()>.5,tas:Math.random()>.6});p.group.scale.setScalar(.94+Math.random()*.12);p.group.traverse(o=>o.layers.set(1));sc.add(p.group);lopers.push({p,x:0,z:0,h:0,v:1.1+Math.random()*.5,weg:true})}
function loper(l,dt){if(l.weg||Math.hypot(l.x-S.x,l.z-S.z)>75){for(let k=0;k<12;k++){const a=Math.random()*6.28,r=(l.weg?8:40)+Math.random()*(l.weg?50:30),x=S.x+Math.cos(a)*r,z=S.z+Math.sin(a)*r;if(open_(x,z)&&past(x,z,1.2)){l.x=x;l.z=z;l.h=Math.random()*6.28;l.weg=false;break}}if(l.weg)return}
  const vr=a=>{let d=0;while(d<7&&past(l.x+Math.sin(a)*(d+.7),l.z+Math.cos(a)*(d+.7),.45))d+=.7;return d};
  l.k=(l.k||0)-dt;if(l.k<0){l.k=.35;let b=-1,t=l.h;for(const o of[0,.35,-.35,.8,-.8,1.4,-1.4,2.4,-2.4,3.1]){const s=vr(l.h+o)-Math.abs(o)*1.5;if(s>b){b=s;t=l.h+o}}l.t=t}
  let d=((l.t-l.h+9.4248)%6.2832+6.2832)%6.2832-3.1416;l.h+=d*Math.min(1,dt*3);const px=l.x,pz=l.z;stap(l,Math.sin(l.h)*l.v*dt,Math.cos(l.h)*l.v*dt);const v=dt?Math.hypot(l.x-px,l.z-pz)/dt:0;l.p.group.position.set(l.x,hoogte(l.x,l.z),l.z);l.p.group.rotation.y=l.h;l.p.update(dt,v)}
const zit=maakZitten({stoelen:lief.stoelen,sp,S,sc,past,hoogte,splat:()=>splat,avond:()=>ti!==0||!splat});
// ---------- tijdstip
const K=h=>new T.Color(h),tijd=[
 {n:'Middag',s:[.25,.95,.80],c:0xfff1dc,i:4.6,top:0x2f6fc0,hor:0xb9d3e6,gl:0xfff0d0,cl:0xffffff,fog:0xb6cbdc,fd:.0013,e:.62,h:.72,ex:1.3,st:0,l:0,w:0x24352a},
 {n:'Gouden uur',s:[-.62,.44,.66],c:0xffcf9c,i:5.4,top:0x3f6da8,hor:0xf1c79c,gl:0xffa04a,cl:0xffd9b8,fog:0xdcb898,fd:.0021,e:.8,h:.6,ex:1.3,st:0,l:.35,w:0x2a2f22},
 {n:'Avond',s:[.5,.55,.5],c:0x8fa8e0,i:.55,top:0x0b1737,hor:0x3d4a78,gl:0x5a6aa0,cl:0x2c3558,fog:0x28335a,fd:.0028,e:2.2,h:2.4,ex:2.3,st:1,l:1,w:0x0a1218}];
let ti=0,hoekKlaar=false,splat=null;const pl=[0,1,2,3,4,5].map(()=>{const l=new T.PointLight(0xffb868,0,17,1.7);sc.add(l);return l});const sd=new T.Vector3();
// de ramen spiegelen de echte omgeving: eenmalig rondom gefotografeerd vanaf het midden van de Markt
let spT,spR;const spG=[gM,lM,glass,shopG,pM,lief.glas].filter(Boolean);function spiegel(i){if(i%3!==ti)return;const oud=[];sc.traverse(o=>{if(o.isLight&&o.isPointLight){oud.push([o,o.intensity]);o.intensity=0}});const w=water.visible;water.visible=false;spR??=new T.WebGLCubeRenderTarget(coarse?256:512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const k=new T.CubeCamera(.5,1500,spR);k.layers.enable(1);k.children.forEach(c=>c.layers.enable(1));k.position.set(-26,6.5,4);sky.position.set(-26,0,4);for(const m of spG)m.envMap=null;k.update(re,sc);spT?.dispose();spT=pm.fromCubemap(spR.texture);for(const m of spG){m.envMap=spT.texture;m.envMapIntensity=1.35;m.needsUpdate=true}water.visible=w;for(const[o,v]of oud)o.intensity=v}
function zet(i){ti=i%3;const q=tijd[ti];sd.set(...q.s).normalize();zonU.value.copy(sd);zetLicht(ti,[1.35,1.3,.12][ti],[2.1,2.5,1.][ti]).then(()=>hoekKlaar&&lichtHoek(ti,[2.1,2.5,1.][ti])).then(()=>spiegel(i));sun.color.set(q.c);sun.intensity=q.i;skyU.top.value.set(q.top);skyU.hor.value.set(q.hor);skyU.glow.value.set(q.gl).multiplyScalar(ti===2?.12:1);skyU.cl.value.set(q.cl);skyU.sd.value.copy(sd);skyU.st.value=q.st;sc.fog.color.set(q.fog);sc.fog.density=q.fd;hemi.color.set(ti===0?0xf3efe6:q.hor);hemi.groundColor.set(ti===2?0x1a1c28:0x8a7460);hemi.intensity=q.h;re.toneMappingExposure=q.ex;
  glass.emissiveIntensity=[0,.1,1.5][ti];shopG.emissiveIntensity=[.12,.35,1.4][ti];kerkR.emissiveIntensity=[0,.06,.55][ti];raadR.emissiveIntensity=[0,.05,.5][ti];lief.licht(ti);toros.licht(ti);lM.emissiveIntensity=glass.emissiveIntensity*1.5;dag.value=[.34,.26,.014][ti];beeld.lucht.zon.value.copy(sd);beeld.lucht.gloed.value.set(q.gl).multiplyScalar([.16,.42,.012][ti]);pM.emissiveIntensity=[.34,.6,1.15][ti];bulbM.color.set([0xe8e4d8,0xffd9a0,0xffd08a][ti]).multiplyScalar([.8,1.3,3][ti]);
  const u=water.material.uniforms;u.sunDirection.value.copy(sd);u.sunColor.value.set(q.c).multiplyScalar(ti===2?.1:.5);u.waterColor.value.set(q.w);
  sc.remove(sky);envS.add(sky);envT?.dispose();envT=pm.fromScene(envS,0,.1,2000);sc.add(sky);sc.environment=envT.texture;sc.environmentIntensity=q.e;tb&&(tb.textContent=q.n)}
// ---------- bediening
const T_={};let speelt=false,tb;const lock=()=>{if(!coarse)try{$('c').requestPointerLock()?.catch?.(()=>{})}catch{}};
addEventListener('keydown',e=>{if(!speelt)return;T_[e.code]=1;if(e.code==='KeyV'&&!e.repeat)vlucht();if(e.code==='KeyE'&&!e.repeat)doe();if(e.code==='Space'&&!e.repeat)zit.slok();if(e.code==='KeyT'&&!e.repeat)zet(ti+1);if(/Space|Arrow/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>{T_[e.code]=0});addEventListener('blur',()=>{for(const k in T_)T_[k]=0});
const kijk=(dx,dy,k)=>{S.yaw-=dx*k;S.pit=Math.max(-.62,Math.min(1.2,S.pit+dy*k))};
let sleep=null,joy=null,J=[0,0];const c=$('c');c.addEventListener('pointerdown',e=>{if(!speelt)return;c.focus();if(e.pointerType==='mouse'){if(document.pointerLockElement===c)zit.slok();else lock()}sleep={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(document.pointerLockElement===c)kijk(e.movementX,e.movementY,.0023);else if(sleep?.id===e.pointerId){kijk(e.clientX-sleep.x,e.clientY-sleep.y,.005);sleep.x=e.clientX;sleep.y=e.clientY}
  if(joy===e.pointerId){const b=$('joy').getBoundingClientRect();let x=(e.clientX-b.x-62)/50,y=(e.clientY-b.y-62)/50,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}J=[x,y];$('joy').firstChild.style.transform=`translate(${x*38}px,${y*38}px)`}});
const los=e=>{if(sleep?.id===e.pointerId)sleep=null;if(joy===e.pointerId){joy=null;J=[0,0];$('joy').firstChild.style.transform=''}};addEventListener('pointerup',los);addEventListener('pointercancel',los);$('joy').addEventListener('pointerdown',e=>{joy=e.pointerId});
addEventListener('wheel',e=>{S.d=Math.max(1.8,Math.min(14,S.d*(1+Math.sign(e.deltaY)*.09)))},{passive:true});
for(const n in plekken){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{naar(n);c.focus()};$('menu').append(b)}tb=document.createElement('button');tb.className='t';tb.title='Tijdstip wisselen (T)';tb.onclick=()=>{zet(ti+1);c.focus()};$('menu').append(tb);
let vogel=false,vh=0;const vb=document.createElement('button');vb.className='t';vb.textContent='Vogelvlucht';vb.title='Van bovenaf kijken (V)';function vlucht(){vogel=!vogel;vh=S.yaw+Math.PI;vb.textContent=vogel?'Terug naar straat':'Vogelvlucht'}vb.onclick=()=>{vlucht();c.focus()};$('menu').append(vb);const ib=document.createElement('button');ib.textContent='Info';ib.title='Besturing en bronnen';ib.onclick=()=>$('info').showModal();$('menu').append(ib);
// ---------- zitten en drinken: de hint is tegelijk de knop voor de telefoon
const dk=$('doe').children,doe=()=>{if(!vogel)zit.doe()};dk[0].onclick=()=>{zit.slok();c.focus()};dk[1].onclick=()=>{doe();c.focus()};let dw='';
function hint(){const a=vogel||!speelt?'':zit.zit?(zit.vol<.05?'Nog een biertje':'Neem een slok'):'',b=vogel||!speelt?'':zit.zit?'Sta op':!zit.bezig&&!S.lucht&&zit.dichtst()?'Ga zitten':'';if(dw===a+b)return;dw=a+b;[a,b].forEach((q,i)=>{dk[i].hidden=!q;dk[i].lastChild.textContent=q})}
// ---------- kaartje en borden
const mk=$('kaart').getContext('2d');let bt=0;
function bord(){let b='',d=1e9;for(const[x,z,n,k]of info.namen){let q=Math.hypot(x-S.x,z-S.z);if(k==='Water')continue;if(k==='Kunstwerk'){if(q>7)continue;q=0}if(q<d){d=q;b=n}}$('bord').textContent=b;
  let p=null;d=16;for(const q of info.panden){const e=Math.hypot(q[0]-S.x,q[1]-S.z);if(e<d){d=e;p=q}}const el=$('pand');el.replaceChildren();if(p){const s=document.createElement('b');s.textContent=p[2];el.append(s,document.createElement('br'),`gebouwd in ${p[3]}, ${String(p[5]).replace('.',',')} m hoog`,document.createElement('br'),p[4])}
  const s=2.4;mk.save();mk.fillStyle='#7d8a74';mk.fillRect(0,0,368,368);mk.translate(184,184);mk.scale(s/2,s/2);mk.drawImage(foto,-(S.x+360)*2,-(S.z+290)*2-20);mk.restore();mk.save();mk.translate(184,184);mk.rotate(Math.PI-S.h);mk.fillStyle='#f0a52b';mk.strokeStyle='#fff';mk.lineWidth=4;mk.beginPath();mk.moveTo(0,-20);mk.lineTo(13,14);mk.lineTo(0,7);mk.lineTo(-13,14);mk.closePath();mk.stroke();mk.fill();mk.restore()}
// ---------- lus
const doel=new T.Vector3(),cp=new T.Vector3();
function tick(dt){
  let f=(T_.KeyW||T_.ArrowUp?1:0)-(T_.KeyS||T_.ArrowDown?1:0)-J[1],s=(T_.KeyD||T_.ArrowRight?1:0)-(T_.KeyA||T_.ArrowLeft?1:0)+J[0];const l=Math.hypot(f,s),ren=T_.ShiftLeft||T_.ShiftRight||Math.hypot(...J)>.95;
  let v=0,echt=0;hint();if(zit.bezig)echt=zit.beweeg(dt,l>.1);else{if(l>.1){const a=S.yaw+Math.atan2(-s,f);let d=((a-S.h+9.4248)%6.2832+6.2832)%6.2832-3.1416;S.h+=d*Math.min(1,dt*10);v=(ren?5.6:1.9)*Math.min(1,l)}
  S.v+=(v-S.v)*Math.min(1,dt*8);const px=S.x,pz=S.z;if(S.v>.05)stap(S,Math.sin(S.h)*S.v*dt,Math.cos(S.h)*S.v*dt);echt=dt?Math.hypot(S.x-px,S.z-pz)/dt:0;
  const g=hoogte(S.x,S.z);if(T_.Space&&!S.lucht){S.vy=4.3;S.lucht=true}if(S.lucht){S.vy-=12.5*dt;S.y+=S.vy*dt;if(S.y<=g){S.y=g;S.lucht=false;S.vy=0}}else S.y+=(g-S.y)*Math.min(1,dt*14)}
  sp.group.position.set(S.x,S.y,S.z);sp.group.rotation.y=S.h;sp.update(dt,echt,S.lucht?1:0);zit.houding(dt);for(const q of lopers)loper(q,dt);if(Math.hypot(S.x-lfm.x,S.z-lfm.z)<60){lief.leef(dt);if(hoekKlaar)wandelaars([sp.group.position,...lopers.filter(l=>!l.weg).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,3).map(l=>l.p.group.position)])}
  // camera, trekt in als er een pand tussen zit
  const sh=.42*Math.min(1,S.d/4),rx=-Math.cos(S.yaw),rz=Math.sin(S.yaw);const oog=S.y+1.5-.45*zit.w;doel.set(S.x+rx*sh,oog,S.z+rz*sh);if(huis(doel.x,doel.z))doel.set(S.x,oog,S.z);const ch=Math.cos(S.pit),dx=-Math.sin(S.yaw)*ch,dy=Math.sin(S.pit),dz=-Math.cos(S.yaw)*ch;let m=S.d;for(let q=.3;q<S.d;q+=.12){const x=doel.x+dx*q,z=doel.z+dz*q;if(huis(x+dx*.35,z+dz*.35)||huis(x+.2,z)||huis(x-.2,z)||huis(x,z+.2)||huis(x,z-.2)||doel.y+dy*q<hoogte(x,z)+.22){m=q;break}}
  S.cd=m<S.cd?m:S.cd+(m-S.cd)*Math.min(1,dt*4);cp.set(doel.x+dx*S.cd,doel.y+dy*S.cd,doel.z+dz*S.cd);cam.position.copy(cp);cam.lookAt(doel.x-dx*6,doel.y-dy*6+.1,doel.z-dz*6);
  sp.group.visible=S.cd>.75;const w=170/sun.shadow.mapSize.x,fx=S.x+Math.sin(S.yaw)*38,fz=S.z+Math.cos(S.yaw)*38;sun.target.position.set(Math.round(fx/w/8)*w*8,0,Math.round(fz/w/8)*w*8);sun.position.copy(sun.target.position).addScaledVector(sd,260);
  sky.position.set(cam.position.x,0,cam.position.z);skyU.t.value+=dt;water.material.uniforms.time.value+=dt*.35;
  if((nt-=dt)<=0){nt=.25;for(const[o,b,d]of near)o.visible=Math.hypot(b.center.x-cam.position.x,b.center.z-cam.position.z)-b.radius<d;bord();
    const L=lampen.map(q=>[(q[0]-fx*.4-S.x*.6)**2+(q[2]-fz*.4-S.z*.6)**2,q]).sort((a,b)=>a[0]-b[0]);pl.forEach((p,i)=>{const q=L[i][1];p.position.set(...q);p.intensity=tijd[ti].l*(ti===2?150:9)*(q[3]??1)})}
  if(vogel){vh+=dt*.05;const a=vh+S.yaw*.0;cam.position.set(S.x+Math.sin(a)*150,95+S.pit*60,S.z+Math.cos(a)*150);cam.lookAt(S.x,12,S.z);sp.group.visible=true;sky.position.set(cam.position.x,0,cam.position.z)}
  sc.fog.density=tijd[ti].fd*(vogel?.45:1);re.shadowMap.autoUpdate=false;if(beurt++%(splat?.vol()?4:2)===0)re.shadowMap.needsUpdate=true;if(splat){splat.aan=ti===0;splat.weg(zit.stoel?.glas);splat.plan(cam);lief.groep.visible=!splat.getekend('liefhebber');if(!zitters){zitters=[];sc.traverse(o=>{if(/^terras_g\d/.test(o.name))zitters.push(o)})}for(const o of zitters)o.visible=ti!==0}
  // gasten van De Liefhebber: niet op jouw stoel en niet pal voor de camera
  for(const o of lief.gasten){o.getWorldPosition(cp);cp.y+=.95;o.visible=(ti!==0||!splat)&&o!==zit.stoel?.gast&&cp.distanceTo(cam.position)>1.15}
  beeld.render(sc,cam);if(splat)splat.teken(cam)}
function maat(){const w=innerWidth,h=innerHeight;re.setSize(w,h,false);beeld.maat(w*re.getPixelRatio()|0,h*re.getPixelRatio()|0);splat?.maat(w*re.getPixelRatio()|0,h*re.getPixelRatio()|0);cam.aspect=w/h;cam.fov=w<h?70:56;cam.updateProjectionMatrix()}addEventListener('resize',maat);maat();
helderGlas(lief.glas);if(blender)await bouwHoek({lief,mats,mF}).then(()=>hoekKlaar=true,e=>console.warn('hoek uit Blender niet geladen',e));lichtOveral(sc);if(blender)bouwSplat({bomen:sc.children.filter(o=>/^boom(blad|stam)$/.test(o.name)),re,sc,lief,stukken:[{naam:'liefhebber',x:.25,y:0,hoek:0,b:16.5,d:18,urls:['splat/lief_0.bin','splat/lief_1.bin'],zone:p=>Math.hypot(buiten(p.x,-8,8.5),buiten(p.y,.2,4.2),buiten(p.z,p.x>2.4?4.2:1.2,19.5))},...STUKKEN.map(q=>({...q,urls:[`splat/${q.naam}_0.bin`,`splat/${q.naam}_1.bin`]}))],mensen:[sp.group,...lopers.map(l=>l.p.group)]}).then(s=>{splat=s;maat();if(window.delft)window.delft.splat=s},e=>console.warn('terras uit Blender-beelden niet geladen',e));zet(0);naar('De Liefhebber');if(document.fonts)document.fonts.ready.then(()=>{});
var beurt=0,zitters=null; // gasten op de terrassen: overdag weg, net als in de Blender-beelden, zodat niemand verdwijnt als je dichterbij komt
let oud=performance.now(),fps=60,ft=0;function lus(n){requestAnimationFrame(lus);const ms=n-oud;oud=n;const dt=Math.min(.05,ms/1000);if(!speelt)S.yaw+=dt*.03;tick(dt);if(ms<200){fps+=(1000/Math.max(ms,1)-fps)*.05;ft+=dt;if(ft>2.5&&speelt){ft=0;const o=pr;if(fps<(splat?.vol()?26:38))pr=Math.max(.7,pr*.86);else if(fps>57&&pr<Math.min(devicePixelRatio,2))pr=Math.min(pr*1.06,2);if(o!==pr){re.setPixelRatio(pr);maat()}}}}
$('balk').textContent='Start game';$('balk').classList.add('klaar');go.setAttribute('aria-label','Start game');go.style.cursor='pointer';const begin=()=>{if(speelt)return;speelt=true;$('start').classList.add('weg');$('hud').classList.remove('weg');naar('De Liefhebber');c.focus();lock()};go.onclick=begin;if(vroeg)begin();
window.delft={S,sp,zit,toros,terr,lief,beeld,mk_,open_,bereik,lopers,vrij,huis,hoogte,tick,naar,zet,re,cam,sc,T_,past,info:()=>({fps,pr,calls:re.info.render.calls,tris:re.info.render.triangles})};
requestAnimationFrame(lus);

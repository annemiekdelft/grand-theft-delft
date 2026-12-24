// De Nieuwe Kerk en het stadhuis, nagebouwd naar foto's (Wikimedia Commons). Maten in meters.
// Alles gaat in bakken per materiaal: baksteen, blok (natuursteen met voegen), steen (gladde natuursteen), lei, goud/verf, glas.
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {balk} from './echt.js';
const pi=Math.PI,M4=T.Matrix4;let zaad=7;const R=()=>(zaad=(zaad*16807)%2147483647)/2147483647;
class Bak{
  constructor(){this.b={};this.m=[new M4()]}
  in(x,y,z,ry,f){const m=this.m.at(-1).clone().multiply(new M4().makeRotationY(ry||0).setPosition(x,y,z));this.m.push(m);f();this.m.pop()}
  // kleurverschil per onderdeel, zodat geen twee stenen gelijk zijn
  zet(k,g,c,v=.07){g=g.index?g.toNonIndexed():g;for(const n of Object.keys(g.attributes))if(n!=='position'&&n!=='normal')g.deleteAttribute(n);g.applyMatrix4(this.m.at(-1));const q=new T.Color(c),f=1-v+R()*v*2+(k==='blok'||k==='steen'?(R()-.5)*.12:0),n=g.attributes.position.count,a=new Float32Array(n*3);q.multiplyScalar(f);for(let i=0;i<n;i++)q.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));(this.b[k]??=[]).push(g)}
  // holtes donkerder maken (oog, plooi): f geeft per hoekpunt een factor
  tint(k,g0,c,f){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,t=[];for(let i=0;i<p.count;i++)t.push(f(p.getX(i),p.getY(i),p.getZ(i)));this.zet(k,g,c,0);const a=this.b[k].at(-1).attributes.color;for(let i=0;i<p.count;i++)a.setXYZ(i,a.getX(i)*t[i],a.getY(i)*t[i],a.getZ(i)*t[i])}
  doos(k,c,x0,x1,y0,y1,z0,z1,r=0){const w=x1-x0,h=y1-y0,d=z1-z0,g=r?balk(w,h,d,r):new T.BoxGeometry(w,h,d);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);this.zet(k,g,c)}
  vorm(k,c,s,z0,z1,seg=7){const g=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:seg});g.translate(0,0,z0);this.zet(k,g,c)}
  vlak(k,c,s,z){const g=new T.ShapeGeometry(s,8);g.translate(0,0,z);this.zet(k,g,c,0)}
  kegel(k,c,r1,r0,y0,y1,x=0,z=0,n=8,ry=0){const g=new T.CylinderGeometry(r1,r0,y1-y0,n,1);g.rotateY(ry);g.translate(x,(y0+y1)/2,z);const f=n<13?g.toNonIndexed():g;if(n<13)f.computeVertexNormals();this.zet(k,f,c)}
  bol(k,c,r,x,y,z,sy=1){const g=r<.1?new T.SphereGeometry(r,6,4):new T.SphereGeometry(r,10,8);g.scale(1,sy,1);g.translate(x,y,z);this.zet(k,g,c)}
  draai(k,c,pr,x,y,z,n=14){const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),n);g.translate(x,y,z);this.zet(k,g,c)}
  staaf(k,c,a,b,r,n=5){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyMatrix4(new M4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);this.zet(k,g,c)}
  ring(k,c,r,t,x,y,z,n=24,boog=pi*2,van=0){const g=new T.TorusGeometry(r,t,r<.5?4:5,n,boog);g.rotateZ(van);g.translate(x,y,z);this.zet(k,g,c)}
  driehoeken(k,c,p){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();this.zet(k,g,c,.03)}
  vier(k,c,a,b,d,e){this.driehoeken(k,c,[a,b,d,a,d,e])}
  klaar(){const u={};for(const k in this.b){const g=mergeGeometries(this.b[k]),p=g.attributes.position,n=g.attributes.normal,q=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i),h=Math.hypot(x,z);q[i*2]=h>.3?(p.getX(i)*z-p.getZ(i)*x)/h:p.getX(i);q[i*2+1]=h>.3?p.getY(i)/(k==='lei'?Math.max(h,.3):1):p.getZ(i)}g.setAttribute('uv',new T.BufferAttribute(q,2));u[k]=g}return u}
}
// omtrek van een boog: w breed, van y0 tot top y1, spits (s>.5) of rond (s=.5)
function boog(p,w,x,y0,y1,s=.95){const r=w*s,rise=Math.sqrt(Math.max(1e-6,r*r-(r-w/2)**2)),ys=y1-rise,a=Math.acos((r-w/2)/r);p.moveTo(x-w/2,y0);p.lineTo(x+w/2,y0);p.lineTo(x+w/2,ys);p.absarc(x+w/2-r,ys,r,0,a,false);if(s>.5)p.absarc(x-w/2+r,ys,r,pi-a,pi,false);else p.absarc(x,ys,r,pi/2,pi,false);p.lineTo(x-w/2,y0);return p}
const bs=(...a)=>boog(new T.Shape(),...a),bp=(...a)=>boog(new T.Path(),...a);
const rh=(x0,x1,y0,y1,P=T.Path)=>{const p=new P();p.moveTo(x0,y0);p.lineTo(x1,y0);p.lineTo(x1,y1);p.lineTo(x0,y1);p.closePath();return p};
const muur=(x0,x1,y0,y1,gaten=[])=>{const s=rh(x0,x1,y0,y1,T.Shape);s.holes.push(...gaten);return s};
const lijst=(w,x,y0,y1,b,s=.95)=>{const o=bs(w+2*b,x,y0,y1+b*1.25,s);o.holes.push(bp(w,x,y0+.001,y1,s));return o};
// gotisch traceerwerk: n lansetten met een roos erboven
function tracering(B,c,w,x,y0,y1,z,n=2,s=.95,t=.09){const r=w*s,rise=Math.sqrt(r*r-(r-w/2)**2),ys=y1-rise,b=w/n;for(let i=1;i<n;i++)B.doos('steen',c,x-w/2+i*b-t/2,x-w/2+i*b+t/2,y0,ys+b*.3,z-t,z+t);
  for(let i=0;i<n;i++)B.vorm('steen',c,lijst(b-t*1.6,x-w/2+(i+.5)*b,ys-.02,ys+b*.72,t*.8),z-t*.8,z+t*.8,5);
  const q=Math.min(w*.2,rise*.36);B.ring('steen',c,q,t*.6,x,ys+b*.72+q*.8,z,18);for(let i=0;i<4;i++)B.ring('steen',c,q*.42,t*.4,x+Math.cos(i*pi/2+pi/4)*q*.48,ys+b*.72+q*.8+Math.sin(i*pi/2+pi/4)*q*.48,z,10);
  for(let y=y0+1;y<ys;y+=1.05)B.doos('verf',0x2a2c2e,x-w/2,x+w/2,y-.02,y+.02,z-.03,z)}
// kruisbloem en pinakel met hogels
function bloem(B,k,c,x,y,z,m){B.doos(k,c,x-.09*m,x+.09*m,y,y+1.1*m,z-.09*m,z+.09*m);for(const[h,b]of[[.35,.34],[.75,.22]]){B.doos(k,c,x-b*m,x+b*m,y+h*m,y+(h+.17)*m,z-.1*m,z+.1*m);B.doos(k,c,x-.1*m,x+.1*m,y+h*m,y+(h+.17)*m,z-b*m,z+b*m)}B.bol(k,c,.13*m,x,y+1.12*m,z)}
function pinakel(B,c,x,y,z,b,h,ry=0){B.in(x,y,z,ry,()=>{const s=h*.42,a=b/2;B.doos('steen',c,-a,a,0,s,-a,a);B.doos('steen',c,-a*1.2,a*1.2,s*.94,s,-a*1.2,a*1.2);
  for(let i=0;i<4;i++)B.in(0,0,0,i*pi/2,()=>{const g=new T.Shape();g.moveTo(-a,s);g.lineTo(a,s);g.lineTo(0,s+b*1.15);B.vorm('steen',c,g,a*.72,a*1.12,1);B.doos('steen',c,-a*.55,a*.55,s*.12,s*.86,a,a*1.12)});
  B.kegel('steen',c,.03,a*1.12,s,h,0,0,4,pi/4);const n=Math.max(3,Math.round((h-s)/.55));for(let j=1;j<n;j++)for(let i=0;i<4;i++){const f=j/n,r=a*1.15*(1-f),q=b*.13*(1-f*.4);B.in(0,0,0,i*pi/2+pi/4,()=>B.doos('steen',c,-q,q,s+(h-s)*f-q,s+(h-s)*f+q,r-q*.4,r+q*1.8))}
  bloem(B,'steen',c,0,h-.1,0,b*.75)})}
// opengewerkte balustrade
function balus(B,c,x0,x1,y,h,z,soort=0){const w=x1-x0,d=.13;B.doos('steen',c,x0,x1,y,y+.17,z-d,z+d);B.doos('steen',c,x0,x1,y+h-.17,y+h,z-d*1.25,z+d*1.25);const n=Math.max(2,Math.round(w/(soort===1?.34:soort===2?.78:.62))),b=w/n;
  for(let i=0;i<=n;i++)if(soort!==1)B.doos('steen',c,x0+i*b-.05,x0+i*b+.05,y+.1,y+h-.1,z-d*.7,z+d*.7);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*b;if(soort===1)B.draai('steen',c,[[.07,0],[.09,.05],[.05,.1],[.11,.3],[.05,.62],[.09,.72],[.08,.78]].map(([r,t])=>[r*1.05,t/.78*(h-.34)]),x,y+.17,z,8);
    else if(soort===2){B.staaf('steen',c,[x-b/2,y+.17,z],[x,y+h-.17,z],.05,4);B.staaf('steen',c,[x+b/2,y+.17,z],[x,y+h-.17,z],.05,4)}
    else{const q=b*.36;B.ring('steen',c,q,.045,x,y+h*.6,z,12);B.vorm('steen',c,lijst(b*.62,x,y+.15,y+h*.42,.05),z-.05,z+.05,4)}}}
const acht=i=>i*pi/4,AP=Math.cos(pi/8),TAN=Math.tan(pi/8);
function prisma(B,k,c,ap,y0,y1,ap2=ap){B.kegel(k,c,ap2/AP,ap/AP,y0,y1,0,0,8,pi/8)}

export function nieuweKerk(){const B=new Bak(),bk=0x9d7d66,bd=0x7f6351,st=0xa59779,wt=0xbfb398,zw=0x5b534a,zd=0x453f39,go=0xe0b650,ij=0x24262a,nis=0x6f5746;
  const W=7.5; // halve breedte van de romp
  B.in(.7,0,-.7,0,()=>{
  // --- bakstenen onderbouw (0-45 m). Zijden: 3 = west (Markt), 1 = oost, 0 = zuid, 2 = noord
  for(const s of[0,1,2,3])B.in(0,0,0,s*pi/2,()=>{const west=s===3,x=W-.001;
    if(west){ // portaal met drie bogen
      B.vorm('baksteen',bk,muur(-x,x,0,9,[bp(4.9,0,.002,7.3,.9),bp(1.9,-4.7,.002,6.2,.9),bp(1.9,4.7,.002,6.2,.9)]),W-1.6,W);B.doos('baksteen',nis,-x,x,0,9,W-3.4,W-3.2);
      for(const[a,b,h]of[[0,4.9,7.3],[-4.7,1.9,6.2],[4.7,1.9,6.2]])for(let k=0;k<3;k++)B.vorm('steen',st,lijst(b-k*.44,a,0,h-k*.24,.24,.9),W-.12-k*.42,W+.16-k*.42,10);
      for(const a of[-1,1]){B.doos('verf',0x3a2417,a<0?-2.0:.03,a<0?-.03:2.0,.1,5.6,W-3.2,W-3.05);for(let k=0;k<4;k++)B.doos('verf',0x2a1810,a*1.02-.8,a*1.02+.8,.5+k*1.25,1.55+k*1.25,W-3.05,W-3.01);for(let k=0;k<3;k++)B.doos('goud',0x2a2a28,a<0?-1.9:.4,a<0?-.4:1.9,.9+k*1.9,.98+k*1.9,W-3.01,W-2.98)}
      B.vlak('glas',ij,bs(3.9,0,5.7,6.9,.9),W-3.1);B.doos('steen',st,-2.2,2.2,5.55,5.75,W-3.2,W-2.95);
      B.doos('steen',st,-x,x,8.9,9.4,W-.2,W+.45);balus(B,st,-5.6,5.6,9.4,1.25,W+.2);
      B.doos('steen',0x9d958a,-3.4,3.4,0,.16,W-3,W+1.1);B.doos('steen',0x9d958a,-3,3,.16,.32,W-3,W+.6);
    }else B.doos('baksteen',bk,-x,x,0,9,W-1.6,W);
    B.vorm('baksteen',bk,muur(-x,x,9,26.4,[bp(6.6,0,10.6,22.6,.9)]),W-1.6,W);B.doos('baksteen',nis,-3.6,3.6,10.4,23,W-1.75,W-1.55);
    for(let k=0;k<3;k++)B.vorm('steen',st,lijst(6.6-k*.5,0,10.6,22.6-k*.3,.27,.9),W-.1-k*.4,W+.2-k*.4,12);
    for(const[a,y,h]of[[-1.25,15.3,2.6],[1.25,15.3,2.6],[0,11.4,2.2]]){B.vlak('glas',ij,bs(.8,a,y,y+h,.9),W-1.52);B.vorm('steen',st,lijst(.8,a,y,y+h,.16,.9),W-1.56,W-1.4)}
    B.doos('steen',st,-x,x,26.3,26.7,W-.2,W+.22);
    B.vorm('baksteen',bk,muur(-x,x,26.7,45.2,[bp(2.15,-2.6,27.7,40.6),bp(2.15,2.6,27.7,40.6)]),W-1.6,W);
    for(const a of[-2.6,2.6]){B.doos('baksteen',bd,a-1.2,a+1.2,27.5,41,W-1.05,W-.95);for(let k=0;k<2;k++)B.vorm('steen',k?bd:st,lijst(2.15-k*.36,a,27.7,40.6-k*.25,.19),W-.08-k*.38,W+.13-k*.38);B.vlak('glas',ij,bs(.42,a,29.6,37.6),W-.93);B.vorm('steen',st,lijst(.42,a,29.6,37.6,.1),W-.96,W-.86);balus(B,st,a-1.2,a+1.2,26.7,1.05,W+.02)}
    for(let k=0;k<9;k++){const a=(R()-.5)*3,y=29+k*1.75;B.doos('verf',0x26282a,a-.04,a+.04,y,y+.75,W,W+.05);B.doos('verf',0x26282a,a-.16,a+.16,y+.34,y+.4,W,W+.05)}
    for(const y of[4.4,13.4,18])for(const a of[-1,1])B.doos('steen',st,a>0?5.2:-7.4,a>0?7.4:-5.2,y,y+.24,W-.1,W+.08);
    B.doos('steen',zw,-W-.3,W+.3,45.1,45.55,W-.5,W+.55);B.doos('steen',zw,-W-.3,W+.3,45.55,45.8,W-.5,W+.75);balus(B,zw,-6.4,6.4,45.8,1.3,W+.45);
    // waterspuwers
    for(const a of[-5,5])B.staaf('steen',zd,[a,45.3,W+.4],[a,45.5,W+1.9],.13);
    // hoeksteunberen: twee per hoek, met versneden kop en natuurstenen hoekblokken
    for(const a of[-1,1])for(const[y0,y1,u]of[[0,9.2,1.75],[9.2,18,1.55],[18,26.5,1.35],[26.5,35.5,1.12],[35.5,45.1,.85]]){const c=a*6.75,h=.95;B.doos('baksteen',bk,c-h,c+h,y0,y1,W-.4,W+u);
      const g=new T.Shape();g.moveTo(W-.1,y1+1);g.lineTo(W+u+.12,y1-.05);g.lineTo(W+u+.12,y1-.25);g.lineTo(W-.1,y1-.25);const e=new T.ExtrudeGeometry(g,{depth:2*h+.16,bevelEnabled:false});e.rotateY(-pi/2);e.translate(c+h+.08,0,0);if(y1<45)B.zet('steen',e,st);
      for(let y=y0+.2,k=0;y<y1-.8;y+=.62,k++)for(const b of[-1,1]){const l=k%2?.52:.3;B.doos('blok',st,Math.min(c+b*(h+.025),c+b*(h-l)),Math.max(c+b*(h+.025),c+b*(h-l)),y,y+.34,W+u-l*.7,W+u+.025)}
      B.vorm('steen',st,lijst(.72,c,y0+1.4,y1-1.6,.1),W+u,W+u+.09,5);
      if(y0===26.5||y0===9.2){const q=new T.Shape();q.moveTo(c-.95,y1-1.3);q.lineTo(c+.95,y1-1.3);q.lineTo(c,y1+.7);B.vorm('steen',st,q,W+u,W+u+.16,1);bloem(B,'steen',st,c,y1+.6,W+u-.05,.7)}}
  });
  B.doos('lood',0x5c5f60,-W,W,45.3,45.75,-W,W);B.doos('baksteen',nis,-5.7,5.7,9.2,45,-5.7,5.7);B.doos('baksteen',nis,-3.8,5.8,0,9.2,-5.8,5.8);
  for(const x of[-1,1])for(const z of[-1,1]){pinakel(B,zw,x*8,45.6,z*8,.62,3.7);
    // hoektorens naast de lichte achtkant
    B.in(x*5.75,45.6,z*5.75,pi/4,()=>{const a=1.05;B.doos('blok',wt,-a,a,0,13.6,-a,a);for(let i=0;i<4;i++)B.in(0,0,0,i*pi/2,()=>{for(const[y0,y1]of[[.7,6.1],[7.1,12.9]]){B.vorm('steen',wt,lijst(1.05,0,y0,y1,.12),a,a+.12,6);B.doos('steen',0x8d8470,-.5,.5,y0,y1-.8,a,a+.02);B.doos('steen',wt,-.05,.05,y0,y1-.6,a,a+.08)}B.doos('steen',wt,-a-.18,a+.18,6.3,6.75,a-.1,a+.24);B.doos('steen',wt,-a-.2,a+.2,13.4,13.8,a-.1,a+.28);balus(B,wt,-a,a,13.8,1,a+.1);pinakel(B,wt,a+.05,12.6,a+.05,.34,3.9)});
      B.kegel('blok',st,.08,.95,13.6,20.2,0,0,8);bloem(B,'steen',zw,0,20,0,.7);B.staaf('verf',0x33363a,[0,20.5,0],[0,22.4,0],.04);for(let i=0;i<4;i++){const q=i*pi/4;B.staaf('verf',0x33363a,[-Math.cos(q)*.6,21.7+Math.sin(q)*.6,0],[Math.cos(q)*.6,21.7-Math.sin(q)*.6,0],.03)}})}
  // --- lichte achtkant (45,6-66 m)
  const A=6.35,fa=A*TAN;prisma(B,'blok',0x6b6353,A-1.1,45.6,65);
  for(let i=0;i<8;i++)B.in(0,0,0,acht(i),()=>{const open=1;B.vorm('blok',wt,muur(-fa,fa,45.6,65.2,[bp(2.5,0,47.2,53.7,.9),bp(2.9,0,54.9,63.3,.9)]),A-1.1,A);
    for(let k=0;k<2;k++){B.vorm('steen',wt,lijst(2.5-k*.4,0,47.2,53.7-k*.25,.2,.9),A-.08-k*.36,A+.14-k*.36);B.vorm('steen',wt,lijst(2.9-k*.44,0,54.9,63.3-k*.26,.22,.9),A-.06-k*.34,A+.16-k*.34)}
    B.doos('verf',0x17181a,-1.3,1.3,47,54,A-1.02,A-1);for(const x of[-.42,.42])B.doos('steen',wt,x-.1,x+.1,47.2,52.7,A-.75,A-.5);B.doos('steen',wt,-1.25,1.25,49.9,50.15,A-.75,A-.5);for(const x of[-.84,0,.84])for(const y of[49.9,52.8])B.vorm('steen',wt,lijst(.62,x,y-.6,y,.1),A-.74,A-.52,4);
    for(let y=47.5;y<52.6;y+=.42){const g=new T.BoxGeometry(2.4,.05,.4);g.rotateX(.6);g.translate(0,y,A-.82);B.zet('verf',g,0x4a463f)}
    B.vorm('blok',st,bs(2.8,0,54.9,63.2,.9),A-.62,A-.5);tracering(B,wt,2.3,0,54.9,62.8,A-.42,2,.9,.11);
    B.doos('steen',wt,-fa-.05,fa+.05,54.1,54.5,A-.1,A+.2);B.doos('steen',wt,-fa-.1,fa+.1,64.7,65.2,A-.2,A+.42);balus(B,wt,-fa,fa,65.2,1.35,A+.25,2)});
  for(let i=0;i<8;i++)B.in(0,0,0,acht(i)+pi/8,()=>{const r=A/AP;B.doos('blok',wt,-.5,.5,45.6,57,r-.5,r+.72);B.doos('blok',wt,-.42,.42,57,65.2,r-.5,r+.42);B.doos('steen',wt,-.58,.58,56.7,57.15,r-.5,r+.85);B.doos('steen',zw,-.45,.45,65.2,68.6,r-.6,r+.5)});
  B.doos('lood',0x5c5f60,-5.4,5.4,65,65.3,-5.4,5.4);
  // --- zwarte klokkentoren met carillon (66-82 m)
  const C=5.55,fc=C*TAN;
  for(let i=0;i<8;i++)B.in(0,0,0,acht(i),()=>{B.vorm('blok',zw,muur(-fc,fc,65.3,82,[bp(2.55,0,67.4,80.6,.85)]),C-1,C);for(let k=0;k<3;k++)B.vorm('steen',k%2?zd:zw,lijst(2.55-k*.3,0,67.4,80.6-k*.17,.17,.85),C-.05-k*.3,C+.14-k*.3);
    B.doos('steen',zd,-1.2,1.2,67.2,68.3,C-.8,C-.4);const g=new T.Shape();g.moveTo(-1.3,67.4);g.lineTo(1.3,67.4);g.lineTo(1.3,67.7);g.lineTo(-1.3,67.7);
    tracering(B,zd,1.95,0,78,80.4,C-.55,2,.85,.09);
    // klokken hangen in rijen achter de opening
    for(let r=0;r<8;r++){const y=70.2+r*1.02,gr=i%2?.44-.03*r:.27-.012*r,n=i%2?1:r%2?3:2;B.doos('verf',0x1c1d1c,-1.1,1.1,y+gr*1.15,y+gr*1.15+.08,C-.85,C-.7);for(let k=0;k<n;k++)B.draai('verf',0x6c8478,[[.12,1],[.45,.96],[.58,.6],[.68,.3],[1,.02],[.93,0]].map(([a,b])=>[a*gr,b*gr*1.25]),(k-(n-1)/2)*.72,y-gr*.3,C-.78,12)}
    B.doos('steen',zw,-fc-.1,fc+.1,81.7,82.2,C-.3,C+.4);balus(B,zd,-fc,fc,82.2,1.15,C+.25);
    // siergevel met hogels
    const t=new T.Shape();t.moveTo(-fc*.86,83.2);t.lineTo(fc*.86,83.2);t.lineTo(0,88.6);t.closePath();const h=new T.Path();h.moveTo(-fc*.6,83.7);h.lineTo(fc*.6,83.7);h.lineTo(0,87.4);h.closePath();t.holes.push(h);B.vorm('steen',zw,t,C-.55,C-.1,1);const v=new T.Shape();v.moveTo(-fc*.7,83.4);v.lineTo(fc*.7,83.4);v.lineTo(0,87.8);B.vorm('steen',0x9a876a,v,C-.5,C-.35,1);
    for(const[x,y,q]of[[-.55,84.5,.42],[.55,84.5,.42],[0,85.6,.42],[0,84.4,.25]]){B.ring('steen',zd,q,.06,x,y,C-.25,14);for(let k=0;k<3;k++)B.ring('steen',zd,q*.42,.04,x+Math.cos(k*2.1+pi/2)*q*.45,y+Math.sin(k*2.1+pi/2)*q*.45,C-.25,8)}
    for(let k=1;k<7;k++)for(const a of[-1,1]){const f=k/7;B.doos('steen',zd,a*fc*.9*(1-f)-.13,a*fc*.9*(1-f)+.13,83.2+5.4*f,83.5+5.4*f,C-.5,C-.12)}bloem(B,'steen',zd,0,88.4,C-.32,1.5)});
  for(let i=0;i<8;i++)B.in(0,0,0,acht(i)+pi/8,()=>{const r=C/AP;B.doos('blok',zw,-.42,.42,65.3,74.5,r-.5,r+.85);B.doos('blok',zd,-.36,.36,74.5,82,r-.5,r+.55);B.doos('steen',zw,-.5,.5,74.2,74.7,r-.5,r+.98);for(let y=75.4;y<81.6;y+=.55)B.doos('steen',zd,-.16,.16,y,y+.26,r+.5,r+.78);pinakel(B,zd,0,81.8,r+.12,.62,6.6)});
  // wijzerplaten: open ring met gouden cijfers op de vier hoofdzijden
  const cijf=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<4;i++)B.in(0,0,0,i*pi/2,()=>{const y=70.9,z=C+.75;for(const[r,t]of[[2.55,.07],[1.62,.05],[2.32,.03]])B.ring('verf',0x1b1c1e,r,t,0,y,z,48);for(let k=0;k<60;k++){const a=k*pi/30;B.bol('goud',go,.055,Math.sin(a)*2.55,y+Math.cos(a)*2.55,z+.05)}
    for(let k=0;k<12;k++){const a=k*pi/6,s=cijf[k],b=.19;B.staaf('verf',0x1b1c1e,[Math.sin(a+.26)*1.62,y+Math.cos(a+.26)*1.62,z],[Math.sin(a+.26)*2.5,y+Math.cos(a+.26)*2.5,z],.03);[...s].forEach((l,j)=>{const o=(j-(s.length-1)/2)*b,pt=(u,v)=>[Math.sin(a)*(1.98+v)+Math.cos(a)*u,y+Math.cos(a)*(1.98+v)-Math.sin(a)*u,z+.06];const L=(u0,v0,u1,v1)=>B.staaf('goud',go,pt(u0,v0),pt(u1,v1),.045,4);if(l==='I')L(o,-.27,o,.27);if(l==='V'){L(o-.1,.27,o,-.27);L(o+.1,.27,o,-.27)}if(l==='X'){L(o-.1,.27,o+.1,-.27);L(o+.1,.27,o-.1,-.27)}})}
    for(const[u,l,t]of[[2.3,1.45,.09],[.25,2.15,.06]])B.staaf('goud',go,[-Math.sin(u)*.5,y-Math.cos(u)*.5,z+.12],[Math.sin(u)*l,y+Math.cos(u)*l,z+.12],t);B.bol('goud',go,.2,0,y,z+.12);for(const a of[.8,2.35,3.93,5.5])B.staaf('verf',0x1b1c1e,[Math.sin(a)*2.5,y+Math.cos(a)*2.5,z],[Math.sin(a)*1.9,y+Math.cos(a)*1.9,C-.3],.05)});
  prisma(B,'verf',0x151515,2.6,65.3,82);B.doos('lood',0x5c5f60,-4.6,4.6,82,82.3,-4.6,4.6);
  // --- spits
  const lk=0x8a9496,sp=[[82.3,4.1],[87,3.1],[93.6,1.95]];for(let i=0;i<2;i++)prisma(B,'lei',lk,sp[i][1],sp[i][0],sp[i+1][0],sp[i+1][1]);prisma(B,'lood',0x9aa2a2,2.35,93.5,94,2.4);prisma(B,'lei',lk,1.8,94,105.6,.16);
  for(let i=0;i<8;i++){const a=acht(i)+pi/8,p=(y,r)=>[Math.sin(a)*r/AP,y,Math.cos(a)*r/AP];B.staaf('lood',0xa9b0ae,p(82.3,4.12),p(87,3.12),.09);B.staaf('lood',0xa9b0ae,p(87,3.12),p(93.6,1.97),.08);B.staaf('lood',0xa9b0ae,p(94,1.82),p(105.6,.17),.07);
    B.in(0,0,0,acht(i),()=>{const g=new T.Shape();g.moveTo(-.86,94);g.lineTo(.86,94);g.lineTo(0,96.5);B.vorm('lood',0x929b9b,g,1.95,2.25,1);bloem(B,'lood',0x7f8888,0,96.3,2.1,.55);B.vlak('verf',0x17181a,bs(.6,0,94.2,95.3),2.27);if(i%2===0){B.doos('lood',0x8b9494,-.22,.22,89.3,90.1,2.6,3.05);B.doos('verf',0x17181a,-.13,.13,89.4,89.9,3.04,3.07)}});
    pinakel(B,0x7a8383,Math.sin(a)*2.5,93.4,Math.cos(a)*2.5,.24,3)}
  B.kegel('lood',0x8b9494,.45,.2,105.4,105.9);B.bol('goud',go,.34,0,106.2,0);B.staaf('verf',0x2b2d30,[0,106,0],[0,108.9,0],.06);B.staaf('verf',0x2b2d30,[-.75,107.5,0],[.75,107.5,0],.05);B.staaf('verf',0x2b2d30,[0,107.5,-.75],[0,107.5,.75],.05);B.bol('goud',go,.2,0,109,.1,1.3);B.doos('goud',go,-.03,.03,108.9,109.3,-.3,.42);
  });
  schip(B,{bk:0x957a62,st,wt,ij});return B.klaar()}

function schip(B,{bk,st,wt,ij}){const lk=0x747c7e,V=-.8,wd=(x0,x1,y0,y1,z,ry,fn)=>B.in(0,0,0,0,fn);
  // langs de lengte-as u; zijwand op v met n vensters
  const wand=(u0,u1,v,uit,y0,y1,n,w,h0,h1,L=3)=>{const s=uit>0?0:pi,m=(u0+u1)/2,l=(u1-u0)/2;B.in(m,0,v,s,()=>{const b=2*l/n,g=[...Array(n)].map((_,i)=>-l+(i+.5)*b);B.vorm('baksteen',bk,muur(-l,l,y0,y1,g.map(x=>bp(w,x,h0,h1,.8))),-.7,0);for(const x of g){B.vlak('kerkglas',0xffffff,bs(w,x,h0,h1,.8),-.42);tracering(B,st,w,x,h0,h1,-.34,L,.8,.08);B.vorm('steen',st,lijst(w,x,h0,h1,.18,.8),-.12,.1);B.doos('steen',st,x-w/2-.25,x+w/2+.25,h0-.22,h0,-.4,.2)}B.doos('steen',st,-l,l,y1-.35,y1+.1,-.4,.35);for(let y=y0+1.6;y<y1-1;y+=1.8)for(let i=0;i<=n;i++)B.doos('blok',st,Math.max(-l,-l+i*b-.8),Math.min(l,-l+i*b+.8),y,y+.2,-.1,.03);
    if(y0<2)for(let i=0;i<=n;i++){const x=-l+i*b;for(const[a,c,d]of[[0,4.2,1.6],[4.2,y1-1.2,1.1]]){B.doos('baksteen',bk,x-.45,x+.45,a,c,-.2,d);const g=new T.Shape();g.moveTo(-.1,c+.75);g.lineTo(d+.1,c-.05);g.lineTo(d+.1,c-.25);g.lineTo(-.1,c-.25);const e=new T.ExtrudeGeometry(g,{depth:1.04,bevelEnabled:false});e.rotateY(-pi/2);e.translate(x+.52,0,0);B.zet('steen',e,st)}}})};
  const dak=(u0,u1,v0,v1,ye,yr,vr)=>{B.vier('lei',lk,[u0,ye,v1],[u1,ye,v1],[u1,yr,vr],[u0,yr,vr]);B.vier('lei',lk,[u1,ye,v0],[u0,ye,v0],[u0,yr,vr],[u1,yr,vr]);B.doos('lood',0x8d9594,u0,u1,yr-.08,yr+.14,vr-.16,vr+.16)};
  // topgevel op u of v
  const top=(x,z,ry,h0,h1,ye,yr,r,w,vh0,vh1,L)=>B.in(x,0,z,ry,()=>{const s=new T.Shape();s.moveTo(h0,0);s.lineTo(h1,0);s.lineTo(h1,ye);s.lineTo(r,yr);s.lineTo(h0,ye);s.closePath();const c=(h0+h1)/2;s.holes.push(bp(w,c,vh0,vh1,.8));B.vorm('baksteen',bk,s,-.8,0);B.vlak('kerkglas',0xffffff,bs(w,c,vh0,vh1,.8),-.5);tracering(B,st,w,c,vh0,vh1,-.4,L,.8,.12);for(let k=0;k<2;k++)B.vorm('steen',st,lijst(w-k*.4,c,vh0,vh1-k*.25,.22,.8),-.12-k*.25,.12-k*.25);
    for(const[a,b,e,f]of[[h0,ye,r,yr],[r,yr,h1,ye]]){const l=Math.hypot(e-a,f-b),g=new T.BoxGeometry(l+.3,.3,1.1);g.rotateZ(Math.atan2(f-b,e-a));g.translate((a+e)/2,(b+f)/2+.12,-.4);B.zet('steen',g,st)}bloem(B,'steen',st,r,yr+.1,-.4,1);for(let y=1.4;y<ye;y+=.9)B.doos('blok',st,h0+.02,h1-.02,y,y+.2,-.1,.025);for(const a of[h0,h1]){B.doos('baksteen',bk,a-.6,a+.6,0,ye-.8,-.8,.9);B.doos('steen',st,a-.68,a+.68,ye-.9,ye-.55,-.8,1);for(let y=.5,k=0;y<ye-1.5;y+=.62,k++)B.doos('blok',st,a-.63,a+(k%2?.63:.2),y,y+.34,.5,.93)}});
  wand(8,51,5.6,1,14,20.9,8,2.1,16.6,20.2,2);wand(8,51,-7.2,-1,14,20.9,8,2.1,16.6,20.2,2);dak(7.8,57,-7.6,6,20.9,30.8,V);
  wand(-3.6,51,14,1,0,9.7,10,2.6,2.6,8.9,3);wand(9.5,51,-15.3,-1,0,9.7,8,2.6,2.6,8.9,3);
  dak(-4,51,5.5,14.4,9.7,17.4,9.6);dak(9.2,51,-15.7,-7.1,9.7,17.4,-11.1);
  top(-4,9.75,-pi/2,-4.25,4.25,9.9,17.9,.15,4.1,3.4,11.4,4);top(9.2,-11.3,-pi/2,-4.1,4.1,9.9,17.9,-.2,4,3.4,11.4,4);
  // traptorentje met spitsje aan de zuidkant van de toren
  B.in(-7.2,0,10.4,0,()=>{B.kegel('blok',0xa89a80,1.75,1.75,0,7.6,0,0,8,pi/8);B.kegel('steen',st,2,2,7.5,7.9,0,0,8,pi/8);B.kegel('lei',lk,.06,2.15,7.9,12.6,0,0,8,pi/8);bloem(B,'lood',0x7f8888,0,12.4,0,.6);for(let i=0;i<8;i+=1)B.in(0,0,0,acht(i),()=>{B.vlak('kerkglas',0xffffff,bs(.7,0,4.2,6.3),1.64);B.vorm('steen',st,lijst(.7,0,4.2,6.3,.13),1.6,1.76)})});
  // dwarsschip
  top(57,15.3,0,-6,6,20.5,30,0,4.6,6,18.5,3);top(57,-19.4,pi,-6,6,20.5,30,0,4.6,6,18.5,3);
  for(const s of[-1,1]){B.doos('baksteen',bk,57+s*5.9-.4,57+s*5.9+.4,0,20.5,-19,15)}
  B.vier('lei',lk,[63.4,20.5,-19],[63.4,20.5,15],[57,29.8,15],[57,29.8,-19].map(x=>x));B.vier('lei',lk,[50.6,20.5,15],[50.6,20.5,-19],[57,29.8,-19],[57,29.8,15]);
  // koor met omgang en veelhoekige sluiting
  wand(63,84,6,1,17,26,5,2.6,19.6,25.2,3);wand(63,84,-7.8,-1,17,26,5,2.6,19.6,25.2,3);dak(62,84,-8.2,6.4,26,36.3,V);wand(63,83,15,1,0,12.2,5,2.9,2.8,11,3);wand(63,83,-17,-1,0,12.2,5,2.9,2.8,11,3);
  B.vier('lei',lk,[62.8,12.2,15.4],[84,12.2,15.4],[84,19.4,6],[62.8,19.4,6]);B.vier('lei',lk,[84,12.2,-17.4],[62.8,12.2,-17.4],[62.8,19.4,-7.8],[84,19.4,-7.8]);
  const n=5,P=(r,i)=>{const a=-pi/2+i*pi/n;return[84+Math.cos(a)*r*.86,V+Math.sin(a)*r]};for(let i=0;i<n;i++){const[a,b]=[P(16.1,i),P(16.1,i+1)],[c,d]=[P(7,i),P(7,i+1)];for(const[p,q,y0,y1,w,h0,h1]of[[a,b,0,12.2,3,2.8,11],[c,d,17,26,2.4,19.6,25.2]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1])/2,ry=Math.atan2(q[1]-p[1],-(q[0]-p[0]))+0;B.in((p[0]+q[0])/2,0,(p[1]+q[1])/2,Math.atan2((q[1]-p[1]),-(q[0]-p[0])),()=>{B.vorm('baksteen',bk,muur(-l,l,y0,y1,[bp(w,0,h0,h1,.8)]),-.7,0);B.vlak('kerkglas',0xffffff,bs(w,0,h0,h1,.8),-.42);tracering(B,st,w,0,h0,h1,-.34,3,.8,.08);B.vorm('steen',st,lijst(w,0,h0,h1,.18,.8),-.12,.1);B.doos('steen',st,-l,l,y1-.35,y1+.1,-.4,.35);if(!y0)B.doos('baksteen',bk,-l-.5,-l+.5,0,10.6,-.3,1.4)})}
    B.vier('lei',lk,[a[0],12.2,a[1]],[c[0],19.4,c[1]],[d[0],19.4,d[1]],[b[0],12.2,b[1]]);B.driehoeken('lei',lk,[[c[0],26,c[1]],[84,36.3,V],[d[0],26,d[1]]])}}

// ---------------------------------------------------------------- stadhuis
export function stadhuis(){const B=new Bak(),st=0x6f6656,li=0x877d69,dk=0x4e473b,zw=0x4a443a,rd=0x641012,go=0xd9ac45,lk=0x6b7782,rm=0xb3a78f,D=29.4,W=13.1,Y1=5.85,Y2=11.5;
  const raam=(x,y0,y1,w,luik=true,schelp=0)=>{const a=w/2;B.doos('verf',0x17191c,x-a,x+a,y0,y1,-.62,-.58);B.doos('glas',0xffffff,x-a,x+a,y0,y1,-.4,-.38);
    B.doos('steen',li,x-a-.18,x-a,y0-.02,y1+.02,-.45,.1,.02);B.doos('steen',li,x+a,x+a+.18,y0-.02,y1+.02,-.45,.1,.02);B.doos('steen',li,x-a-.34,x+a+.34,y0-.26,y0,-.45,.24,.02);B.doos('steen',li,x-a-.3,x+a+.3,y1,y1+.26,-.45,.16,.02);
    const m=y0+(y1-y0)*.56;B.doos('steen',li,x-.09,x+.09,y0,y1,-.4,-.14,.02);B.doos('steen',li,x-a,x+a,m-.09,m+.09,-.4,-.14,.02);
    for(const s of[-1,1])for(const[p,q]of[[y0,m-.09],[m+.09,y1]]){const u0=s<0?x-a:x+.09,u1=s<0?x-.09:x+a;for(const u of[u0+.03,u1-.03])B.doos('verf',0x3a2d22,u-.03,u+.03,p,q,-.4,-.3);for(const v of[p+.03,q-.03])B.doos('verf',0x3a2d22,u0,u1,v-.03,v+.03,-.4,-.3);const n=Math.round((q-p)/.36);for(let k=1;k<n;k++)B.doos('verf',0x2b2925,u0,u1,p+(q-p)*k/n-.008,p+(q-p)*k/n+.008,-.38,-.36);for(let k=1;k<3;k++)B.doos('verf',0x2b2925,u0+(u1-u0)*k/3-.008,u0+(u1-u0)*k/3+.008,p,q,-.38,-.36)}
    if(luik)for(const s of[-1,1]){const c=x+s*(a+.2+.36),h=(y1-y0)*.52;B.doos('verf',rd,c-.35,c+.35,y0,y0+h,.06,.12,.012);for(const v of[.1,.5,.86])B.doos('verf',0x520d0f,c-.35,c+.35,y0+h*v,y0+h*v+.09,.12,.15);B.doos('verf',0x222222,c-s*.34-.03,c-s*.34+.03,y0+h*.12,y0+h*.18,.1,.2)}};
  // schelp in een boogveld boven de ramen op de verdieping
  const schelp=(x,y,r,c)=>{B.vorm('steen',dk,bs(2*r,x,y,y+r,.5),-.3,-.12,12);B.vorm('steen',li,lijst(2*r,x,y,y+r,.14,.5),-.12,.14,14);const n=9;for(let i=0;i<=n;i++){const a=pi*i/n;const g=new T.SphereGeometry(1,8,6);g.scale(r*.43,.085*r/.9,.1);g.translate(r*.5,0,0);g.rotateZ(a);g.translate(x,y+.05,-.04);B.zet(c===go?'goud':'steen',g,c)}B.bol(c===go?'goud':'steen',c,.2,x,y+.12,.06)};
  const pilaster=(x,y0,y1,b,glad)=>{B.doos('steen',st,x-b*.66,x+b*.66,y0,y0+.55,-.1,.46,.02);B.doos('steen',li,x-b*.6,x+b*.6,y0+.55,y0+.72,-.1,.42,.03);if(glad){B.doos('steen',st,x-b/2,x+b/2,y0+.7,y1-.75,-.1,.3);for(let i=0;i<5;i++)B.doos('steen',dk,x-b*.36+i*b*.18-.025,x-b*.36+i*b*.18+.025,y0+1,y1-1,.29,.312)}
      else for(let y=y0+.72;y<y1-.8;y+=.44){const q=Math.round((y-y0)/.44)%2;B.doos('blok',q?st:li,x-b*(q?.5:.58),x+b*(q?.5:.58),y,Math.min(y+.42,y1-.75),-.1,q?.28:.36,.02)}
      B.doos('steen',li,x-b*.56,x+b*.56,y1-.75,y1-.6,-.1,.36,.02);B.doos('steen',st,x-b*.5,x+b*.5,y1-.6,y1-.25,-.1,.32);for(const s of[-1,1]){B.ring('steen',li,.13,.06,x+s*b*.42,y1-.42,.34,12);B.bol('steen',li,.06,x+s*b*.42,y1-.42,.36)}B.doos('steen',li,x-b*.68,x+b*.68,y1-.27,y1,-.1,.48,.02)};
  const lijstwerk=(l,y,h,u)=>{for(const[a,b,d]of[[0,.3,.1],[.3,.62,.2],[.62,.8,.55],[.8,1,.72]])B.doos('steen',b>.7?li:st,-l-d*u,l+d*u,y+a*h,y+b*h,-.3,d*u+.06,.015);const n=Math.round(2*l/.42);for(let i=0;i<n;i++)B.doos('steen',li,-l+(i+.5)*2*l/n-.09,-l+(i+.5)*2*l/n+.09,y+h*.42,y+h*.63,0,.4*u)};
  const masker=(x,y,z)=>{B.bol('steen',dk,.17,x,y,z,1.25);B.bol('steen',dk,.06,x,y-.02,z+.17);for(const s of[-1,1])B.ring('steen',dk,.13,.05,x+s*.24,y+.02,z,8)};
  const vaas=(x,y,z,m,c=li,g='steen')=>{B.draai(g,c,[[.28,0],[.28,.08],[.1,.16],[.13,.24],[.34,.5],[.37,.72],[.2,.9],[.24,.98],[.1,1.08],[.14,1.2],[0,1.36]].map(a=>a.map(q=>q*m)),x,y,z,14)};
  // gebeeldhouwde figuur, kijkt naar +z. h hoogte, t trekjes: Justitia (zwaard en weegschaal) of een zittend/staand bijfiguur
  const figuur=(x,y,z,h,c,just=false)=>B.in(x,y,z,0,()=>{const N=just?56:32,H=just?30:14,G=(a,b,q)=>Math.exp(-((a/q)**2+(b/q)**2)),hc=c;
    // gewaad met plooien
    {const pr=[[0,.215],[.03,.225],[.12,.2],[.3,.172],[.45,.152],[.55,.135],[.6,.112],[.66,.122],[.72,.135],[.765,.128],[.795,.082],[.812,.042],[.85,.034]],rad=t=>{let i=0;while(i<pr.length-2&&pr[i+1][0]<t)i++;const[a,b]=[pr[i],pr[i+1]],f=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*f},pos=[],idx=[];
      for(let j=0;j<=H;j++){const t=j/H*.85;for(let i=0;i<=N;i++){const a=i/N*pi*2,diep=t<.6?.13*(1-t*.9):.05*Math.max(0,1-(t-.6)*5),pl=Math.cos(a*11+Math.sin(t*7)*.7+Math.sin(a*3)*1.2),kn=t<.55?.03*G(a-pi/2-.35,(t-.36)*3,.4):0,bo=t>.6?.024*(G(a-pi/2-.42,(t-.715)*8,.3)+G(a-pi/2+.42,(t-.715)*8,.3)):0,r=rad(t)*(1+diep*(pl*.6-.25*Math.max(0,-pl)))+kn+bo;pos.push(Math.cos(a)*r*h*(t>.6?1.12:1),t*h,Math.sin(a)*r*h*(t>.6?.82:.9))}}
      for(let j=0;j<H;j++)for(let i=0;i<N;i++){const p=j*(N+1)+i,q=p+N+1;idx.push(p,q,p+1,q,q+1,p+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();B.tint('steen',g,c,(X,Y,Z)=>{const a=Math.atan2(Z/.9,X),t=Y/h;if(t>.6)return t>.83?.6:1;const pl=Math.cos(a*11+Math.sin(t*7)*.7+Math.sin(a*3)*1.2);return Math.min(1,.8+.32*pl+t*.2)})}
    {const g=new T.TorusGeometry(.125*h,.012*h,6,32);g.rotateX(pi/2);g.scale(1,1,.85);g.translate(0,.605*h,0);B.zet('steen',g,c,0)}
    // sjerp schuin over de borst
    {const cu=new T.CatmullRomCurve3([[-.13,.79,.02],[-.07,.755,.1],[.02,.69,.125],[.1,.63,.095],[.145,.59,0]].map(p=>new T.Vector3(p[0]*h,p[1]*h,p[2]*h)));for(let k=0;k<3;k++){const g=new T.TubeGeometry(cu,16,.013*h,6);g.translate(k*.016*h,-k*.018*h,0);B.zet('steen',g,c,0)}}
    // hoofd met gezicht
    {const g=new T.SphereGeometry(1,just?72:28,just?60:20),p=g.attributes.position;const oog=s=>[s*.36,.1];for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Z>0){let n=0;
        n+=(Y<.16&&Y>-.34?.36*(.35+.65*(.16-Y)/.5):0)*Math.exp(-((X/(.075+.09*Math.max(0,.16-Y)))**2))*(Y<-.24?Math.max(0,1-(-.24-Y)*10):1);
        for(const s of[-1,1]){const[a,b]=oog(s);n+=-.2*G(X-a,(Y-b)*1.5,.2)+.11*G(X-a,(Y-b)*1.25,.115)+.09*G(X-a,(Y-.32)*2.6,.24)+.07*G(X-s*.5,Y+.22,.22)}
        n+=.13*G(X*.5,(Y+.47)*2.6,.13)+.13*G(X*.6,(Y+.6)*2.4,.13)-.11*G(X*.42,(Y+.535)*5,.11)+.17*G(X,Y+.86,.2);Z+=n}X*=Y<0?1+Y*.24:1;p.setXYZ(i,X*.064*h,Y*.086*h,Z*.07*h)}g.computeVertexNormals();
      B.tint('steen',g.translate(0,.918*h,.008*h),c,(X,Y,Z)=>{const a=X/(.064*h),b=(Y-.918*h)/(.086*h);if(Z<0)return .7;let d=0;for(const s of[-1,1])d+=.42*G(a-s*.3,(b-.17)*1.5,.17)+.5*G(a-s*.36,(b-.13)*3.2,.17)+.22*G(a-s*.36,(b-.04)*4,.15)+.3*G(a-s*.17,(b+.1),.13);d+=.6*G(a*.42,(b+.535)*7,.13)+.45*G(a,(b+.36)*3,.15)+.3*G(a,(b+.73)*3,.2);return Math.max(.28,1.08-d)})}
    // golvend haar met scheiding en losse lokken
    {const g=new T.SphereGeometry(1,64,40),p=g.attributes.position,golf=(X,Y,Z)=>Math.sin(Math.atan2(Math.abs(X),Z+.2)*16+Y*7);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),v=1+.045*golf(X,Y,Z),r=Z>.2?Math.min(1,Math.max(0,(Y-.5+Math.abs(X)*-.62)*6)):1,k=.62+.38*r;p.setXYZ(i,X*.08*h*v*(Z>.2?.86+.14*r:1),Y*.098*h*v,(Z*.084*v*k-.012)*h)}g.computeVertexNormals();B.tint('steen',g.translate(0,.928*h,0),hc,(X,Y,Z)=>.78+.26*golf(X/(.08*h),(Y-.928*h)/(.098*h),Z/(.084*h)));B.bol('steen',hc,.034*h,0,.945*h,-.09*h);
      for(const s of[-1,1])for(let k=0;k<3;k++){const cu=new T.CatmullRomCurve3([0,1,2,3,4].map(i=>new T.Vector3(s*(.06+.006*i+.007*Math.sin(i*2+k*2))*h,(.935-.04*i)*h,(-.028+k*.018+.008*Math.cos(i*2+k))*h)));B.zet('steen',new T.TubeGeometry(cu,14,.0125*h,7),hc,.12)}}
    const arm=(s,e,w)=>{const S0=[s*.125,.775,0],L=(a,b,r0,r1)=>{const A=new T.Vector3(...a).multiplyScalar(h),C=new T.Vector3(...b).multiplyScalar(h),d=C.clone().sub(A),g=new T.CylinderGeometry(r1*h,r0*h,d.length(),12,1);g.applyMatrix4(new M4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())));g.translate((A.x+C.x)/2,(A.y+C.y)/2,(A.z+C.z)/2);B.zet('steen',g,c,0)};L(S0,e,.043,.032);L(e,w,.031,.02);for(const[q,r]of[[S0,.044],[e,.034],[w,.026]]){const g=new T.SphereGeometry(r*h,12,9);g.translate(q[0]*h,q[1]*h,q[2]*h);B.zet('steen',g,c,0)}
      for(let k=0;k<4;k++){const g=new T.TorusGeometry((.043-.002*k)*h,.008*h,5,14);g.rotateX(pi/2);const f=.15+k*.17;g.translate((S0[0]+(e[0]-S0[0])*f)*h,(S0[1]+(e[1]-S0[1])*f)*h,(S0[2]+(e[2]-S0[2])*f)*h);B.zet('steen',g,c,0)}};
    if(just){const w=[-.225,.6,.15],q=[.225,.7,.17];arm(-1,[-.205,.62,.03],w);arm(1,[.21,.62,.05],q);
      B.staaf('goud',go,[w[0]*h,.53*h,w[2]*h],[w[0]*h,.65*h,w[2]*h],.011*h,8);B.doos('goud',go,(w[0]-.05)*h,(w[0]+.05)*h,.648*h,.664*h,(w[2]-.01)*h,(w[2]+.01)*h);{const s=new T.Shape();s.moveTo((w[0]-.014)*h,.664*h);s.lineTo((w[0]+.014)*h,.664*h);s.lineTo((w[0]+.011)*h,1.02*h);s.lineTo(w[0]*h,1.06*h);s.lineTo((w[0]-.011)*h,1.02*h);B.vorm('goud',go,s,(w[2]-.004)*h,(w[2]+.004)*h,1)}
      B.staaf('goud',go,[q[0]*h,.6*h,q[2]*h],[q[0]*h,.74*h,q[2]*h],.006*h,6);B.staaf('goud',go,[(q[0]-.085)*h,.7*h,q[2]*h],[(q[0]+.085)*h,.7*h,q[2]*h],.006*h,6);for(const s of[-1,1]){const X=(q[0]+s*.08)*h;for(let k=0;k<3;k++)B.staaf('goud',go,[X,.7*h,q[2]*h],[X+Math.cos(k*2.1)*.036*h,.555*h,q[2]*h+Math.sin(k*2.1)*.036*h],.0022*h,4);B.draai('goud',go,[[0,-.012*h],[.026*h,-.006*h],[.04*h,.006*h]],X,.552*h,q[2]*h,14)}
      {const g=new T.CylinderGeometry(.072*h,.066*h,.024*h,20,1,true);g.translate(0,.984*h,-.004*h);B.zet('goud',g,go,0)}for(let k=0;k<8;k++){const a=k*pi/4;B.kegel('goud',go,.001,.012*h,.99*h,1.03*h,Math.cos(a)*.069*h,Math.sin(a)*.069*h-.004*h,5)}}
    else{arm(-1,[-.19,.63,.06],[-.09,.6,.15]);arm(1,[.2,.64,.03],[.19,.5,.12])}});
  const wapen=(x,y,z,b,c,rand)=>{const s=new T.Shape();s.moveTo(-b/2,b*.55);s.lineTo(b/2,b*.55);s.lineTo(b/2,0);s.quadraticCurveTo(b/2,-b*.5,0,-b*.7);s.quadraticCurveTo(-b/2,-b*.5,-b/2,0);const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(x,y,z);B.zet('goud',g,c);for(const q of[-1,1]){B.ring('steen',rand,b*.26,b*.08,x+q*b*.68,y+b*.42,z+.02,14);B.ring('steen',rand,b*.2,b*.07,x+q*b*.62,y-b*.36,z+.02,14)}B.ring('steen',rand,b*.2,b*.07,x,y+b*.78,z,14)};
  // klimmende leeuw als uitgesneden silhouet; k=-1 kijkt de andere kant op
  const LP=[[-.05,.5],[-.16,.49],[-.21,.41],[-.31,.37],[-.27,.32],[-.19,.31],[-.2,.24],[-.33,.27],[-.42,.35],[-.45,.29],[-.36,.19],[-.22,.14],[-.2,.08],[-.34,.05],[-.44,.1],[-.46,.03],[-.34,-.03],[-.17,-.02],[-.1,-.12],[-.2,-.24],[-.3,-.28],[-.36,-.24],[-.4,-.31],[-.3,-.37],[-.13,-.32],[-.02,-.2],[.02,-.32],[-.05,-.43],[-.13,-.45],[-.1,-.5],[.06,-.5],[.13,-.36],[.16,-.16],[.21,-.1],[.31,-.12],[.35,.02],[.27,.14],[.3,.28],[.4,.36],[.37,.46],[.29,.42],[.2,.29],[.2,.12],[.25,.02],[.2,-.02],[.15,.12],[.13,.3],[.07,.43]];
  const leeuw=(x,y,z,m,c,k=1)=>{const p=new T.Shape();p.moveTo(LP[0][0]*k*m+x,LP[0][1]*m+y);p.splineThru(LP.slice(1).map(q=>new T.Vector2(q[0]*k*m+x,q[1]*m+y)));p.closePath();const g=new T.ExtrudeGeometry(p,{depth:.05*m,bevelEnabled:true,bevelSize:.012*m,bevelThickness:.03*m,bevelSegments:2,curveSegments:2});g.translate(0,0,z);B.zet(c===go?'goud':'verf',g,c)};
  const segment=(w,h,x,y,z0,z1,d,k)=>{const q=w/2,r2=(q*q+h*h)/(2*h),p=new T.Shape(),a=Math.asin(q/r2);p.absarc(x,y+h-r2,r2,pi/2-a,pi/2+a,false);if(d){const e=r2-d,b=Math.acos(Math.min(1,(r2-h)/e));p.absarc(x,y+h-r2,e,pi/2+b,pi/2-b,true)}p.closePath();B.vorm('steen',k,p,z0,z1,14)};
  // een gevel: halve breedte l, posities van ramen en pilasters
  const gevel=(l,rx,px,voor)=>{const w=1.62,g=[];for(const x of rx)g.push(rh(x-w/2,x+w/2,1.15,4.75),rh(x-w/2,x+w/2,6.95,9.75));if(voor)g.push(bp(1.7,0,.5,4.05,.5),bp(1.45,0,6.9,9.3,.5));
    B.vorm('blok',st,muur(-l,l,0,Y2,g),-.7,0,14);B.doos('blok',dk,-l-.12,l+.12,0,.75,-.3,.16);B.doos('steen',st,-l-.16,l+.16,.75,.9,-.3,.24,.03);
    for(const x of rx){raam(x,1.15,4.75,w);raam(x,6.95,9.75,w);for(let i=-2;i<=2;i++){const s=new T.Shape(),a=x+i*.4;s.moveTo(a-.17,5.02);s.lineTo(a+.17,5.02);s.lineTo(a+.21+i*.09,5.62);s.lineTo(a-.21+i*.09,5.62);B.vorm('steen',i%2?st:li,s,0,.12+(i?0:.12),1)}masker(x,5.34,.26);schelp(x,10.15,.95,voor&&Math.abs(x)<3?go:dk)}
    for(const x of px){pilaster(x,.85,Y1,.82,false);pilaster(x,Y1+.75,Y2,.74,true)}
    lijstwerk(l,Y1,.75,1);lijstwerk(l,Y2,.95,1.25);for(const x of px){B.doos('steen',li,x-.6,x+.6,Y1+.02,Y1+.46,0,.55,.02);B.doos('steen',li,x-.55,x+.55,Y2+.02,Y2+.58,0,.62,.02)}};
  const reling=(l,gat,z)=>{const y=Y2+.95,d=gat?[[-l,-gat],[gat,l]]:[[-l,l]];for(const[a,b]of d){balus(B,li,a,b,y,.95,z,1);const n=Math.round((b-a)/4.2);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;B.doos('steen',st,x-.32,x+.32,y,y+1.05,z-.26,z+.26,.02);B.doos('steen',li,x-.38,x+.38,y+1.02,y+1.16,z-.32,z+.32,.02);if(i%2)B.bol('steen',li,.3,x,y+1.52,z);else vaas(x,y+1.14,z,.85)}}};
  // --- voorgevel aan de Markt (z=0)
  const RX=[-10.6,-6.7,-2.86,2.86,6.7,10.6],PX=[-12.6,-8.65,-4.76,4.76,8.65,12.6];
  gevel(W,RX,PX,true);reling(W-.35,3.5,-.15);
  for(let i=0;i<4;i++)B.doos('steen',0xa29c8f,-2.7+i*.32,2.7-i*.32,i*.125,(i+1)*.125,-.6,2.0-i*.36,.02);
  {const hy=v=>.098-.0185*v,q=(k,c,a,b,e,f,d)=>B.vier(k,c,[a,hy(f)+d,f],[b,hy(f)+d,f],[b,hy(e)+d,e],[a,hy(e)+d,e]);q('steen',0x2c2a27,-5.4,5.4,-.1,8.3,0);B.doos('steen',0x64615c,-5.4,5.4,-.4,-.034,8.2,8.3);for(const s of[-1,1])B.vier('steen',0x64615c,...(s>0?[[5.4,-.4,8.3],[5.4,-.4,-.1],[5.4,hy(-.1),-.1],[5.4,hy(8.3),8.3]]:[[-5.4,-.4,-.1],[-5.4,-.4,8.3],[-5.4,hy(8.3),8.3],[-5.4,hy(-.1),-.1]]));for(let j=0;j<14;j++)for(let i=-1;i<12;i++){const a=Math.max(-5.4,-5.4+(i+(j%2)*.5)*.9)+.004,b=Math.min(5.4,-5.4+(i+1+(j%2)*.5)*.9)-.004;if(b-a>.05)q('steen',[0x6d6a64,0x787570,0x64615c,0x716d65][(i*7+j*5+20)%4],a,b,-.1+j*.6+.004,-.1+(j+1)*.6-.004,.004)}}
  // poort, balkon en nis erboven
  B.doos('verf',0x3a1f14,-.85,.85,.5,3.2,-.6,-.5);for(const s of[-1,1])for(const[a,b]of[[.65,1.7],[1.85,3.05]])B.doos('verf',0x4a2a1a,s*.43-.33,s*.43+.33,a,b,-.5,-.45,.01);B.doos('steen',li,-.85,.85,3.12,3.28,-.6,-.35);B.vlak('glas',0xffffff,bs(1.7,0,3.28,4.05,.5),-.5);for(let i=1;i<6;i++){const a=pi*i/6;B.staaf('verf',0x2b2925,[0,3.28,-.47],[Math.cos(a)*.8,3.28+Math.sin(a)*.76,-.47],.02)}
  for(let k=0;k<2;k++)B.vorm('steen',k?st:li,lijst(1.7-k*.24,0,.5,4.05-k*.1,.24,.5),-.1-k*.25,.2-k*.25,14);masker(0,4.2,.3);
  for(const s of[-1,1]){B.draai('steen',li,[[.3,0],[.3,.12],[.23,.2],[.24,1.2],[.19,2.9],[.26,3],[.26,3.12]],s*1.4,.62,.62,18);B.doos('steen',st,s*1.4-.32,s*1.4+.32,.3,.64,.1,1,.02);B.doos('steen',li,s*1.4-.32,s*1.4+.32,3.72,4,0,.98,.02);B.doos('steen',st,s*1.4-.3,s*1.4+.3,4,4.55,0,.92,.02);
    B.draai('steen',li,[[.2,0],[.2,.1],[.15,.16],[.16,.9],[.13,2],[.2,2.08],[.2,2.16]],s*1.15,7,.4,16);figuur(s*2.02,4.78,.6,.9,li)}
  B.doos('steen',li,-2.1,2.1,4.52,4.78,-.1,1.15,.03);{const s=new T.Shape();s.moveTo(-1.95,4.78);s.lineTo(1.95,4.78);s.lineTo(0,5.7);B.vorm('steen',st,s,0,.7,1);for(const q of[-1,1]){const g=new T.BoxGeometry(2.2,.17,1);g.rotateZ(-q*.44);g.translate(q*1.0,5.3,.45);B.zet('steen',g,li)}}
  B.doos('steen',li,-1.5,1.5,6.3,6.55,-.1,1.25,.03);for(const s of[-1,1])B.vorm('steen',st,(()=>{const p=new T.Shape();p.moveTo(s*1-.13,5.6);p.lineTo(s*1+.13,5.6);p.lineTo(s*1+.13,6.3);p.lineTo(s*1-.13,6.3);return p})(),0,.95,1);balus(B,rm,-1.4,1.4,6.55,.95,1.12,1);for(const s of[-1,1])B.in(s*1.4,0,.6,pi/2,()=>balus(B,rm,-.55,.55,6.55,.95,0,1));
  B.doos('verf',0x1d1a17,-.75,.75,6.6,9.3,-.6,-.5);B.vorm('steen',li,lijst(1.45,0,6.9,9.3,.2,.5),-.1,.22,14);B.doos('steen',li,-1.5,1.5,9.18,9.46,0,.68,.02);segment(2.9,.72,0,9.46,0,.36,0,st);segment(3.1,.8,0,9.46,.05,.66,.17,li);
  wapen(0,10.86,.3,.72,0x9c2620,go);leeuw(0,10.84,.46,.62,go);for(const s of[-1,1])leeuw(s*.86,10.72,.3,1.05,go,-s);
  // vergulde letters in de fries
  for(let i=0;i<34;i++){const x=-3.5+i*.212;if(i%7===6)continue;B.doos('goud',go,x-.055,x+.055,Y2+.33,Y2+.52,.2,.36)}
  // topgevel
  const gy=Y2+.95;B.doos('blok',st,-3.3,3.3,gy,gy+4.5,-1.3,-.35);for(const x of[-3,-1.35,1.35,3])pilaster(x*1,gy,gy+4.4,.5,true);B.in(0,0,-.35,0,()=>{for(const x of[-2.9,-1.45,1.45,2.9]){B.doos('steen',li,x-.28,x+.28,gy,gy+.4,0,.3,.02);B.doos('steen',st,x-.21,x+.21,gy+.4,gy+3.85,0,.2);B.doos('steen',li,x-.3,x+.3,gy+3.8,gy+4.1,0,.32,.02)}
    B.vorm('steen',dk,bs(1.6,0,gy+.7,gy+3.7,.5),-.02,.02,14);B.vorm('steen',li,lijst(1.6,0,gy+.7,gy+3.7,.2,.5),0,.24,14);B.doos('steen',li,-.75,.75,gy+.35,gy+.72,0,.62,.02);figuur(0,gy+.72,.3,2.5,0x9f947e,true);
    for(const s of[-1,1]){B.doos('steen',dk,s*2.18-.4,s*2.18+.4,gy+.8,gy+3.2,0,.05);B.vorm('steen',li,(()=>{const p=rh(s*2.18-.46,s*2.18+.46,gy+.74,gy+3.26,T.Shape);p.holes.push(rh(s*2.18-.36,s*2.18+.36,gy+.84,gy+3.16));return p})(),0,.12,1)}
    lijstwerk(3.3,gy+4.15,.62,.75);const y=gy+4.77;
    B.vorm('steen',st,(()=>{const p=new T.Shape();p.moveTo(-3.3,y);p.lineTo(3.3,y);p.quadraticCurveTo(2.2,y+.25,1.7,y+1.3);p.lineTo(-1.7,y+1.3);p.quadraticCurveTo(-2.2,y+.25,-3.3,y);return p})(),-.6,0,8);
    for(const s of[-1,1]){B.ring('steen',li,.42,.15,s*2.35,y+.42,-.1,18);B.ring('steen',li,.24,.11,s*1.75,y+1.4,-.1,14);vaas(s*3.05,y+.05,-.3,.95)}
    B.doos('blok',st,-1.25,1.25,y,y+2.5,-.6,0);for(const s of[-1,1])B.doos('steen',li,s*1.12-.15,s*1.12+.15,y+.1,y+2.35,0,.18,.02);wapen(0,y+1.35,.08,1.45,go,li);leeuw(0,y+1.33,.24,1.35,0x9a1c18);B.doos('steen',li,-1.5,1.5,y+2.45,y+2.75,-.7,.28,.02);for(let i=0;i<8;i++)B.doos('goud',go,-.8+i*.22-.05,-.8+i*.22+.05,y+2.52,y+2.68,.26,.3);
    B.vorm('steen',st,bs(1.9,0,y+2.75,y+3.6,.55),-.5,-.05,12);B.vorm('steen',li,lijst(1.9,0,y+2.75,y+3.6,.17,.55),-.55,.12,12);vaas(0,y+3.75,-.25,1.35)});
  // obelisken naast de topgevel
  for(const s of[-1,1]){const x=s*4.45;B.doos('steen',st,x-.42,x+.42,gy,gy+1.1,-.75,.09,.02);for(const q of[-.24,.24])B.bol('steen',li,.11,x+q,gy+1.2,-.1);B.kegel('steen',rm,.12,.42,gy+1.28,gy+4.9,x,-.33,4,pi/4);B.kegel('steen',rm,.01,.12,gy+4.9,gy+5.15,x,-.33,4,pi/4);B.bol('steen',li,.13,x,gy+5.22,-.33)}
  // --- zijgevels en achtergevel
  const L=D/2,zx=[-12.2,-8.15,-4.1,0,4.1,8.15,12.2],zp=[-14.2,-10.2,-6.1,-2.05,2.05,6.1,10.2,14.2];
  for(const s of[-1,1])B.in(s*W,0,-L,s*pi/2,()=>{gevel(L,zx,zp,false);reling(L-.35,3.6,-.15);
    // gezwenkte topgevel op de zijkant
    const y=gy;B.doos('blok',st,-3.4,3.4,y,y+3.1,-1,-.1);raam(0,y+.75,y+2.6,1.35,true);for(const x of[-3.05,3.05])B.doos('steen',li,x-.25,x+.25,y,y+3,-.1,.14,.02);B.in(0,0,-.1,0,()=>lijstwerk(3.4,y+3.05,.5,.6));B.vorm('blok',st,(()=>{const p=new T.Shape();p.moveTo(-3.3,y+3.55);p.lineTo(3.3,y+3.55);p.quadraticCurveTo(2,y+3.8,1.6,y+5.4);p.lineTo(-1.6,y+5.4);p.quadraticCurveTo(-2,y+3.8,-3.3,y+3.55);return p})(),-.9,-.1,8);B.vlak('verf',0x1a1c1f,bs(.9,0,y+3.9,y+5.1,.5),-.09);B.vorm('steen',li,lijst(.9,0,y+3.9,y+5.1,.16,.5),-.1,.05,10);for(const q of[-1,1]){B.ring('steen',li,.45,.16,q*2.45,y+4.05,-.35,18);B.ring('steen',li,.24,.1,q*1.7,y+5.5,-.35,14);vaas(q*3.1,y+3.6,-.4,.9)}B.doos('steen',li,-1.85,1.85,y+5.35,y+5.65,-1,.1,.02);B.vorm('steen',st,bs(2.4,0,y+5.65,y+6.7,.55),-.8,-.15,12);B.vorm('steen',li,lijst(2.4,0,y+5.65,y+6.7,.17,.55),-.85,0,12);vaas(0,y+6.85,-.45,1.2)});
  B.in(0,0,-D,pi,()=>{gevel(W,RX,PX,false);reling(W-.35,0,-.15)});
  // --- leien dak rond de toren
  const e=.75,a=W-e,ye=Y2+1,yr=19.2,ru=7.1,v0=-e,v1=-D+e,w0=-6.3,w1=-D+6.3;const q=[[-a,ye,v0],[a,ye,v0],[a,ye,v1],[-a,ye,v1]],t=[[-ru,yr,w0],[ru,yr,w0],[ru,yr,w1],[-ru,yr,w1]];for(let i=0;i<4;i++){const j=(i+1)%4;B.vier('lei',lk,q[i],q[j],t[j],t[i]);B.staaf('lood',0x8d979c,q[i],t[i],.1);B.staaf('lood',0x8d979c,t[i],t[j],.11)}B.doos('lood',0x666d70,-ru,ru,yr-.1,yr,w1,w0);
  const kapel=(x,y,z,ry,m)=>B.in(x,y,z,ry,()=>{B.doos('verf',0xd9d3c4,-.55*m,.55*m,0,1.35*m,-1.8*m,0);B.doos('lei',lk,-.62*m,.62*m,0,1.3*m,-1.9*m,-.12);for(const s of[-1,1]){const p=new T.Shape();p.moveTo(s*.02,.15*m);p.lineTo(s*.42*m,.15*m);p.lineTo(s*.42*m,1.15*m);p.lineTo(s*.02,1.15*m);B.vorm('verf',0xeae5d8,p,0,.05,1);const d=new T.Shape();d.moveTo(s*.42*m,.15*m);d.lineTo(s*.42*m,1.15*m);d.lineTo(s*.03,.65*m);B.vorm('verf',rd,d,.05,.07,1)}B.doos('verf',0xd9d3c4,-.72*m,.72*m,1.32*m,1.46*m,-1.9*m,.16);const k=new T.CylinderGeometry(.02,1.05*m,1.35*m,4);k.rotateY(pi/4);k.scale(1,1,1.05);k.translate(0,2.12*m,-.62*m);const f=k.toNonIndexed();f.computeVertexNormals();B.zet('lei',f,lk);B.bol('lood',0x9aa3a6,.11*m,0,2.86*m,-.62*m);B.staaf('lood',0x9aa3a6,[0,2.8*m,-.62*m],[0,3.3*m,-.62*m],.025)});
  const op=(f,v)=>[ye+(yr-ye)*f,v+(f)*(6.3-e)]; // hoogte en diepte op de helling
  for(const[x,f,m]of[[-9.6,.12,.95],[-6.7,.12,.95],[6.7,.12,.95],[9.6,.12,.95],[-7.2,.52,.8],[7.2,.52,.8]])kapel(x,op(f,0)[0],-e-op(f,0)[1]+.35,0,m);
  for(const s of[-1,1])for(const[x,f,m]of[[-10.4,.12,.95],[-6.6,.12,.95],[6.6,.12,.95],[10.4,.12,.95],[-7,.52,.8],[7,.52,.8]])B.in(s*W,0,-L,s*pi/2,()=>kapel(x,op(f,0)[0],-e-op(f,0)[1]*.95+.35,0,m));
  // schoorstenen met smeedijzeren kroon
  for(const[x,z]of[[-7.6,-7.2],[7.6,-7.2],[-7.4,-22.6],[7.4,-22.6]]){B.doos('blok',dk,x-.75,x+.75,17,21.6,z-.62,z+.62);for(const s of[-1,1])B.doos('steen',st,x+s*.62-.13,x+s*.62+.13,17.4,21.4,z-.68,z+.68);B.doos('steen',li,x-.95,x+.95,21.5,21.72,z-.82,z+.82,.02);B.doos('steen',st,x-1.05,x+1.05,21.72,21.95,z-.92,z+.92,.02);for(let i=0;i<4;i++){const c=pi/4+i*pi/2,p=(r,y)=>[x+Math.cos(c)*r,y,z+Math.sin(c)*r],K=[p(.95,21.95),p(1.05,22.5),p(.55,22.95),p(.12,23.3)];for(let k=0;k<3;k++)B.staaf('verf',0x2c2e31,K[k],K[k+1],.035);B.ring('verf',0x2c2e31,.14,.03,...p(1,22.5),10)}B.staaf('verf',0x2c2e31,[x,23.2,z],[x,24.2,z],.035);B.bol('goud',go,.1,x,23.75,z)}
  // --- De Steen: middeleeuwse toren
  B.in(.15,0,-20.35,0,()=>{const H=4.4,gs=0xb9b3a2,dg=0x8f897a;B.doos('blok',dg,-H-1.0,H+1.0,17,23.2,-H-1,H+1);for(let i=0;i<4;i++)B.in(0,0,0,i*pi/2,()=>{B.vier('lei',lk,[-H-1.5,23.3,H+1.5],[H+1.5,23.3,H+1.5],[H,25.1,H],[-H,25.1,H]);B.doos('steen',gs,-H-1.5,H+1.5,23,23.35,H+.7,H+1.5);for(const x of[-3,0,3]){B.doos('verf',0x17191c,x-.4,x+.4,21,22.3,H+1,H+1.03);B.vorm('steen',gs,(()=>{const p=rh(x-.55,x+.55,20.85,22.45,T.Shape);p.holes.push(rh(x-.4,x+.4,21,22.3));return p})(),H+1,H+1.12,1)}
      B.vorm('blok',gs,muur(-H,H,24.6,34,[bp(1.7,0,26.6,32.2,.9)]),H-.9,H,8);for(let k=0;k<2;k++)B.vorm('steen',k?dg:gs,lijst(1.7-k*.3,0,26.6,32.2-k*.2,.17,.9),H-.1-k*.35,H+.12-k*.35);B.doos('verf',0x131415,-.95,.95,26.4,32.5,H-.85,H-.83);B.doos('steen',gs,-.09,.09,26.6,31.4,H-.62,H-.42);for(let y=26.9;y<31;y+=.38){const g=new T.BoxGeometry(1.5,.05,.42);g.rotateX(.65);g.translate(0,y,H-.66);B.zet('verf',g,0x5a5246)}
      for(const x of[-2.75,2.75]){B.vorm('blok',dg,bs(1.15,x,26.8,31.4,.9),H-.02,H+.01);B.vorm('steen',gs,lijst(1.15,x,26.8,31.4,.13,.9),H,H+.1);B.doos('steen',gs,x-.05,x+.05,26.8,30.4,H,H+.08)}
      for(const x of[-H+.28,H-.28])for(let y=24.8,k=0;y<33.4;y+=.56,k++)B.doos('blok',0xc6c0ae,x-(k%2?.42:.28),x+(k%2?.42:.28),y,y+.4,H-.05,H+.05);
      for(let k=0;k<7;k++){const x=(R()-.5)*7.4,y=25.2+R()*7;if(Math.abs(x)<1.3)continue;B.doos('verf',0x22211e,x-.09,x+.09,y,y+.2,H,H+.015)}
      B.doos('steen',gs,-H-.12,H+.12,33.5,33.75,H-.2,H+.2);for(let x=-H+.25;x<H;x+=.52)B.doos('steen',gs,x-.11,x+.11,33.75,34.05,H-.1,H+.3);B.doos('steen',gs,-H-.42,H+.42,34.05,34.35,H-.3,H+.45);
      B.vier('lei',lk,[-H-.4,34.35,H+.4],[H+.4,34.35,H+.4],[.12,42.9,.12],[-.12,42.9,.12]);B.staaf('lood',0x8d979c,[-H-.4,34.35,H+.4],[-.12,42.9,.12],.1);
      // dakkapel met wijzerplaat
      B.doos('steen',gs,-1.45,1.45,34.35,37.2,H-2.4,H-.05);const p=new T.Shape();p.moveTo(-1.7,37.2);p.lineTo(1.7,37.2);p.lineTo(0,38.5);B.vorm('steen',gs,p,H-.6,H+.05,1);for(const s of[-1,1]){B.vier('lei',lk,...(s>0?[[1.75,37.15,H+.1],[1.75,37.15,H-3],[0,38.6,H-3],[0,38.6,H+.1]]:[[-1.75,37.15,H-3],[-1.75,37.15,H+.1],[0,38.6,H+.1],[0,38.6,H-3]]));B.doos('steen',gs,s*1.5-.16,s*1.5+.16,34.35,37.3,H-.3,H+.12);vaas(s*1.5,37.3,H-.1,.6)}vaas(0,38.5,H-.2,.6);
      const y=35.75,z=H-.02,sch=new T.CylinderGeometry(1.2,1.2,.06,40);sch.rotateX(pi/2);sch.translate(0,y,z);B.zet('verf',sch,0x15171b);B.ring('goud',go,1.2,.05,0,y,z+.05,40);B.ring('goud',go,.78,.02,0,y,z+.04,32);for(let k=0;k<12;k++){const c=k*pi/6;B.staaf('goud',go,[Math.sin(c)*.84,y+Math.cos(c)*.84,z+.05],[Math.sin(c)*1.1,y+Math.cos(c)*1.1,z+.05],.045,4)}B.staaf('goud',go,[0,y,z+.08],[Math.sin(2.3)*.62,y+Math.cos(2.3)*.62,z+.08],.05,4);B.staaf('goud',go,[0,y,z+.08],[Math.sin(.25)*1,y+Math.cos(.25)*1,z+.08],.035,4);
      B.in(H+.05,34.35,H+.05,0,()=>vaas(0,0,0,1))});
    B.doos('verf',0x131415,-3.4,3.4,24.6,34,-3.4,3.4);B.bol('goud',go,.3,0,43.2,0);B.staaf('verf',0x2c2e31,[0,42.7,0],[0,46.2,0],.05);B.staaf('verf',0x2c2e31,[-.6,44.6,0],[.6,44.6,0],.035);B.staaf('verf',0x2c2e31,[0,44.6,-.6],[0,44.6,.6],.035);B.doos('goud',go,-.02,.02,45.6,46.15,-.2,.8)});
  return B.klaar()}

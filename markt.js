// De gevels aan de Markt, pand voor pand nagemaakt aan de hand van foto's op Wikimedia Commons (vooral van Michiel1972).
// De foto's zijn alleen bekeken; er zit geen foto in deze pagina.
import * as T from 'three';import {part,merge} from './objecten.js';import {signTexture} from './texturen.js';import {balk} from './echt.js';import {rij,rijen} from './zaken.js';
const THREE_Oct=T.OctahedronGeometry,B=balk,wit=0xefece2,creme=0xe6dab4,st=0xd9cba6,zw=0x23252a;
// k: gevelkleur, p: 1 = geverfd of gepleisterd, top: geveltop, r: rijen ramen van onder naar boven [aantal, soort]
// soorten: s = schuifraam, r = met roeden, b = boog erboven; kleine letter k erachter = laag raam
// band: natuurstenen banden, pui: kleur van de winkelpui, luifel: [kleur, streepkleur], dk: dakkapel
const bruin=0x745247,donker=0x5c443d,rood=0x8c4d3e;
export const spec={
 1:{k:donker,top:'midden',r:[[3,'s'],[3,'s'],[3,'s'],[3,'sk']],band:0xd6bf86,pui:0xcdb98a,breed:1.5},
 3:{k:0x85594a,top:'kasteel',r:[[3,'s'],[3,'s']],band:0xd6bf86,pui:0x2a3040},
 5:{k:0x5f4740,top:'lijst',r:[[3,'s'],[3,'s'],[3,'sk']],pui:zw,luifel:[0x1d1e22],dk:1},
 9:{k:0x8f4a3e,top:'lijst',r:[[2,'s'],[2,'s']],pui:0x3a4a44,luifel:[0xb8322f]},
 11:{k:0x5d4139,top:'lijst',zwaar:0,r:[[4,'r']],pui:0,laag:'waag',tekst:'MDCCLXX'},
 17:{k:0x6e4d44,top:'fronton',r:[[5,'r'],[5,'rk']],pui:0,laag:'hoog',tekst:'MDCCLXV'},
 13:{k:0x7b5348,top:'rond',r:[[2,'s'],[2,'s']],pui:0xdcdcda,puih:6.4,luifel:[0xb05060,0xe8d8d8]},
 15:{k:0x653f39,top:'lijst',zwaar:1,r:[[2,'r'],[2,'r'],[2,'rk']],pui:0x565c62},
 19:{k:0x67504a,top:'trap2',r:[[4,'b']],kozijn:0xe3c56a,pui:0xd9b95c},
 23:{k:0x69544e,top:'lijst',r:[[2,'b'],[2,'b']],pui:zw,dk:1},
 25:{k:0x604941,top:'lijst',r:[[2,'s'],[2,'s']],pui:0x2b3440,dk:1},
 27:{k:0x74584c,top:'lijst',r:[[3,'s'],[3,'sk']],pui:wit,tekst:'HET GECROONT NETELDOECK'},
 29:{k:0x73594d,top:'lijst',r:[[3,'r']],pui:0x7b4c40,laag:'boog',dk:1},
 31:{k:0x6d4a41,top:'lijst',r:[[2,'s'],[2,'s']],pui:0x8a2a30,dk:1},
 33:{k:0x6b5044,top:'klok',r:[[3,'s'],[3,'sk']],pui:0x8a2a30,muuranker:1},
 37:{k:0x96503f,top:'lijst',r:[[2,'b'],[2,'b']],band:wit,pui:creme,dk:1},
 39:{k:0x70493c,top:'tuit',r:[[2,'s'],[2,'s']],pui:wit,luifel:[0xf2f0ea]},
 41:{k:0x855a49,top:'hals',r:[[2,'b'],[2,'b']],band:0xddcd9c,pui:zw},
 43:{k:0xecebe6,p:1,top:'lijst',r:[[2,'s'],[2,'s']],pui:zw,dk:1},
 45:{k:0x8b4a3b,top:'trap',r:[[3,'s'],[3,'sk']],band:st,pui:0x5a3324,tableau:1},
 47:{k:0x6b483f,top:'krul',r:[[2,'s'],[1,'s']],band:st,pui:wit,muuranker:1},
 49:{k:0x7a4e42,top:'lijst',r:[[5,'s'],[5,'sk']],pui:0x39424c,dk:1},
 53:{k:0xaebccb,p:1,top:'hals',r:[[2,'s'],[2,'sk']],pui:0x2c3a4c},
 55:{k:0x989ba3,p:1,top:'lijst',r:[[1,'s'],[1,'s']],pui:0,laag:'deur'},
 57:{k:0x97513b,top:'hals',r:[[2,'r']],pui:wit,luifel:[0x2d6a4a,0xeeeeea],topraam:'r'},
 59:{k:0x8a5543,top:'hals',r:[[2,'r']],pui:wit,topraam:'r'},
 61:{k:0x573f3a,top:'lijst',r:[[2,'s'],[2,'s'],[2,'sk']],band:wit,pui:0xd8cfb6,luifel:[0xeceade,0xbcd0b4],dk:1},
 63:{k:0x5b453d,top:'lijst',r:[[2,'s'],[2,'sk']],pui:0x3a2a22,dk:1},
 65:{k:0x6e5247,top:'lijst',r:[[2,'s'],[2,'sk']],pui:0xe8efe0},
 67:{k:0xe9e8e2,p:1,top:'lijst',r:[[2,'s'],[2,'sk']],pui:0x20483a,luifel:[0x17513a],raamluifel:[0x17513a],dk:2,dakrood:1},
 69:{k:0xe3ddd6,p:1,top:'lijst',r:[[2,'s'],[2,'sk']],pui:0xf0eee8,luifel:[0x3b4a40],dk:2,goud:1},
 71:{k:0x5e4640,top:'lijst',r:[[2,'s'],[2,'s']],pui:0xe8e4da},
 73:{k:0x5b4238,top:'lijst',r:[[2,'s'],[2,'s']],pui:0xe9e2cc,dk:1},
 75:{k:0x6e5044,top:'lijst',r:[[2,'sk']],pui:wit,dk:1},
 77:{k:0x6b4c42,top:'lijst',r:[[2,'s']],pui:0xe2cf55,luifel:[0x4684bd],dk:2,dakrood:1},
 81:{k:0xdeddd2,p:1,top:'lijst',r:[[3,'s']],pui:0xe6e4da,raamluifel:[0xcdb078,0xe6d3a4],dk:1},
 83:{k:0xe6dcb0,p:1,top:'lijst',r:[[3,'s']],pui:0xeadb9c,raamluifel:[0xcdb078,0xe6d3a4],dk:1},
 85:{k:0xc3cfe2,p:1,top:'lijst',r:[[1,'serre']],pui:0,laag:'ramen'},
 2:{k:0x8d4b3c,top:'trap',r:[[2,'r'],[2,'r']],band:st,pui:0xeae6da,luik:0x9c2a2c,topraam:'r'},
 4:{k:0xa34640,p:1,top:'lijst',lijstkleur:0x5a564e,r:[[2,'r'],[2,'rk']],pui:0,laag:'ramen',luik1:1,dk:1},
 6:{k:0xededea,p:1,top:'lijst',r:[[2,'s'],[2,'sk']],pui:zw,luifel:[0x1f2c55],dk:2},
 8:{k:0x8a4540,p:1,top:'lijst',lijstkleur:0x9a958a,r:[[2,'s']],pui:zw,luifel:[0x1f2c55],dk:2},
 10:{k:0xe8e6da,p:1,top:'lijst',r:[[3,'s']],kozijn:0x6e2e2e,pui:zw,luifel:[0x1f2c55],dk:1},
 12:{k:0xf0f0ee,p:1,top:'lijst',r:[[3,'b']],pui:zw,luifel:[0x1c6fc4],dk:2},
 14:{k:0x59423c,top:'lijst',r:[[3,'b'],[3,'b']],pui:0x34507e,luifel:[0xcaa04a]},
 18:{k:0x86403a,p:1,top:'lijst',r:[[2,'s'],[2,'s']],pui:0x34507e,luifel:[0xcaa04a]},
 20:{k:0x7b5e51,top:'lijst',lijstkleur:creme,r:[[2,'s'],[2,'sk']],pui:0xe9e6da,luifel:[0xe9e7dc,0x3d7a58]},
 24:{k:0x70574c,top:'lijst',r:[[2,'s'],[2,'sk']],pui:0xe5e0d0,luifel:[0xf0eee6]},
 28:{k:0x6a4f45,top:'lijst',r:[[2,'r'],[2,'r']],pui:0xa0512f,tekst:'PRINSES DAPHNILA'},
 30:{k:0x98493a,top:'lijst',r:[[3,'b'],[2,'b']],band:wit,pui:0x17191c,luifel:[0x17181a],dk:1,dakrood:1},
 32:{k:0xeaecec,p:1,top:'lijst',r:[[2,'s'],[2,'sk']],pui:zw,luifel:[0xf0ece0],raamluifel:[0xf4f2ec],tekst:'HET GULDEN ABC'},
 34:{k:0xb56a62,p:1,top:'lijst',r:[[2,'s'],[2,'sk']],pui:zw,luifel:[0xf0ece0],raamluifel:[0xf4f2ec]},
 36:{k:0x70544a,top:'lijst',r:[[3,'s'],[3,'s'],[3,'rk']],pui:0xe9e2cc,luifel:[0xf2f0e6]},
 38:{k:0x7a5646,top:'lijst',r:[[2,'s'],[2,'sk']],pui:creme,luifel:[0xeee9da],raamluifel:[0xf2efe6]},
 40:{k:0x664c42,top:'lijst',r:[[3,'s'],[3,'sk']],pui:creme,luifel:[0xeee9da],raamluifel:[0xf2efe6]},
 44:{k:0x74584b,top:'lijst',r:[[3,'s'],[3,'sk']],pui:0xe6e2d6,luifel:[0x2f7ac0]},
 46:{k:0x674b43,top:'balustrade',r:[[2,'b'],[2,'b']],pui:0x33383c,luifel:[0xeee9da]},
 481:{k:0x7a5e4e,top:'lijst',lijstkleur:creme,r:[[2,'s'],[2,'sk']],pui:0xd9b95c,luifel:[0xe3a93c,0xf3ead0],raamluifel:[0xe39a35,0xf3e8cc]},
 482:{k:0x6f5145,top:'lijst',r:[[2,'s'],[2,'s']],pui:0xe6e2d6,luifel:[0xe3a93c],dk:2},
 52:{k:0x7d5b4a,top:'lijst',r:[[2,'s'],[2,'s']],band:0xd9c79c,pui:0xb48a52},
 60:{k:0x7d5b49,top:'tuit',r:[[2,'r']],pui:0x20242c,tegels:1,topraam:'r'},
 64:{k:0xd5d3d4,p:1,top:'klok',r:[[2,'r'],[2,'r']],pui:0x20242c,tegels:1},
 66:{k:0x7c4a3c,top:'hals',r:[[2,'s']],pui:0x1c4a38,luifel:[0x2d7a58,0xeeeee6],topraam:'s'},
 68:{k:0x6e5246,top:'lijst',r:[[2,'s']],pui:0x3b4a40,dk:1},
 70:{k:0x6c4b41,top:'lijst',r:[[3,'s']],kozijn:0xe9e4d2,pui:0,laag:'leeg',puih:3.6,latei:0x7a4d42,dk:1},
 72:{k:0x515a60,p:1,top:'lijst',r:[[2,'s']],breed:.92,pui:0,laag:'leeg',puih:3.6,latei:0x515a60},
 76:{k:0x85503f,top:'lijst',lijstkleur:0xe9e4d2,r:[[4,'s']],breed:1.12,pui:0,laag:'woon',puih:3.7,latei:0xb99a62,dk:1,dakrood:1}};
const nummer=m=>({'014265':46,'014266':481,'014270':482,'028892':1,'028893':3,'014166':41,'002254':18})[m.id.slice(-6)]??m.nr.find(n=>spec[n]);
export const huisnummer=m=>nummer(m);
export function bouwMarkt(rows,hoogte,apart=[]){const muur=[],stuc=[],hout=[],glas=[],licht=[],pui=[],borden=[],zet=[],lijst=[];
 const etal=(G,n)=>{const u=G.attributes.uv,r=rij(n);for(let i=0;i<u.count;i++)u.setY(i,1-(r+1-Math.min(.995,Math.max(.005,u.getY(i))))/rijen);return G};
 for(const m of rows){const n=nummer(m),q=spec[n];if(!q||apart.includes(n))continue;let sd=n*7919%2147483647;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  const Nx=Math.cos(m.a),Nz=-Math.sin(m.a),W=m.W+.04,g=hoogte(m.x+Nx,m.z+Nz),M=new T.Matrix4().compose(new T.Vector3(m.x,g,m.z),new T.Quaternion().setFromEuler(new T.Euler(0,m.a+Math.PI/2,0)),new T.Vector3(1,1,1));
  const F=.24,H=[],mu=[],ho=[],gl=[],li=[],pu=[],box=(c,x,y,z,w,h,d,rz=0,rx=0)=>ho.push(part(B(w,h,d),c,x,y,z,rx,0,rz));
  const gevel=['trap','klok','hals','tuit','krul','trap2'].includes(q.top),nok=Math.max(m.top,m.nok-.2)-g,ph=q.puih??(q.laag==='hoog'?4.3:3.75),nr=q.r.length;
  let he=Math.max(m.l,m.r)-g;if(gevel){he=Math.min(Math.min(m.l,m.r)-g,nok-W*.55);he=Math.max(he,ph+nr*2.35)}else he=Math.max(he,ph+nr*2.1+.5);
  const top=gevel?Math.max(nok,he+W*.5+.6):he,h2=W/2,koz=q.kozijn??wit,lk=q.lijstkleur??wit;
  // omtrek
  const s=new T.Shape();s.moveTo(-h2,-.5);s.lineTo(h2,-.5);
  const rand=(half,cx,e,t,soort)=>{ // rechterkant omhoog, linkerkant omlaag; geeft punten
   const P=[],D=t-e;if(soort==='trap'){const k=Math.max(4,Math.round(D/.72));for(let i=0;i<k;i++){const x=half-(half-.38)*i/(k-1)*1;P.push([x,e+D*(i)/k],[x,e+D*(i+1)/k])}}
   else if(soort==='tuit')P.push([half,e],[.42,t-.75],[.42,t]);
   else if(soort==='klok'){for(let i=0;i<=14;i++){const a=i/14;P.push([half*(1-.62*(.5-.5*Math.cos(Math.PI*Math.min(1,a*1.15)))),e+D*.8*a**.92])}P.push([half*.38,t-.16],[half*.22,t],)}
   else if(soort==='hals'){P.push([half,e]);const w=half*.44;for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;P.push([w+(half-w)*(1-Math.sin(a)),e+.12+D*.55*(1-Math.cos(a))])}P.push([w,t-.3]);for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;P.push([w*Math.cos(a),t-.3+.3*Math.sin(a)])}}
   else if(soort==='krul'){P.push([half,e],[half,e+.45],[half*.74,e+.45],[half*.74,e+D*.42],[half*.52,e+D*.42],[half*.52,e+D*.68]);for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;P.push([half*.52*Math.cos(a),e+D*.68+D*.32*Math.sin(a)])}}
   const L=P.map(([x,y])=>[cx-x,y]).reverse();return[...P.map(([x,y])=>[cx+x,y]),...L]};
  let O=[];if(q.top==='trap2')O=[...rand(W*.27,W*.23,he,top,'trap'),...rand(W*.23,-W*.27,he,top-1.1,'trap')];else if(gevel)O=rand(h2,0,he,top,q.top);
  else if(q.top==='rond')for(let i=0;i<=12;i++){const a=i/12;O.push([h2-W*a,he+.75*Math.sin(Math.PI*a)])}
  else O=[[h2,he],[-h2,he]];
  O.forEach(([x,y])=>s.lineTo(x,y));s.closePath();
  // afdeklijst langs een geveltop
  if(gevel||q.top==='rond')for(let i=1;i<O.length;i++){const[a,b]=[O[i-1],O[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.06||Math.abs(b[0]-a[0])<.03)continue;box(q.p?wit:st,(a[0]+b[0])/2,(a[1]+b[1])/2+.03,F-.12,l+.05,.09,.44,Math.atan2(b[1]-a[1],b[0]-a[0])%Math.PI)}
  const raam=(x,y,w,h,t,kk=koz)=>{H.push([x-w/2,y,x+w/2,y+h]);const z=F-.13,f=.085;
   box(kk,x-w/2+f/2,y+h/2,z,f,h,.12);box(kk,x+w/2-f/2,y+h/2,z,f,h,.12);box(kk,x,y+h-f/2,z,w,f,.12);box(kk,x,y+f/2,z,w,f,.12);
   const mid=t[0]==='r'?.5:.56;box(kk,x,y+h*mid,z,w-.1,.05,.09);if(t[0]==='r'){const nx=w>1.25?4:3,ny=h>1.6?4:3;for(let i=1;i<nx;i++)box(kk,x-w/2+w*i/nx,y+h/2,z-.01,.028,h-.1,.05);for(let i=1;i<ny;i++)if(i*2!==ny)box(kk,x,y+h*i/ny,z-.01,w-.1,.028,.05)}
   else if(w>1.5)box(kk,x,y+h/2,z,.06,h-.1,.09);
   const G=part(new T.PlaneGeometry(w,h),0xffffff,x,y+h/2,F-.2);(R()<.38?li:gl).push(G);
   if(!q.p&&R()<.7&&t[0]!=='r')for(const e of[-1,1])box(0xe9e6dc,x+e*w*.36,y+h*.5,F-.19,w*.16,h*.94,.01); // gordijnen
   box(q.p?wit:0xb9b2a4,x,y-.05,F+.03,w+.2,.09,.22);
   if(t[0]==='b'){for(let i=-2;i<=2;i++)box(q.p?0xf6f6f4:q.band??0x9a5a48,x+i*(w+.24)/5,y+h+.17-Math.abs(i)*Math.abs(i)*.035,F+.015,(w+.26)/5+.02,.27,.1,-i*.12);box(q.p?wit:st,x,y+h+.2,F+.03,.17,.36,.12)}
   else box(q.latei??(q.p?0xf2f1ec:0x8a5847),x,y+h+.09,F-.005,w+.14,.18,.05)};
  // verdiepingen
  const vk=(he-ph-(gevel?.1:.55))/q.r.reduce((a,[,t])=>a+(t.includes('k')?.72:1),0);let y=ph+.1;const ry=[];
  q.r.forEach(([a,t],ri)=>{const v=vk*(t.includes('k')?.72:1),laag=t.includes('k');
   if(t==='serre'){const w=W*.68,x=-W*.12;raam(x,y+.7,w,v-1.3,'r');box(wit,x,y+.35,F+.05,w+.2,.6,.12);for(let i=0;i<22;i++)box(wit,x-w/2+w*i/21,y+v-.42,F+.08,.07,.3,.1);y+=v;return}
   const w=Math.min(q.breed??1.28,(W-.5)/a-.38)*(laag?.96:1),h=Math.min(laag?1.25:2.25,v*(laag?.68:.72)),yy=y+(v-h)*.5;ry.push([yy,h]);
   const sp=(W-.3)/a;for(let i=0;i<a;i++){const x=-W/2+.15+sp*(i+.5);raam(x,yy,w,h,t);
    if(q.luik)box(q.luik,x+(i?1:-1)*(w/2+.24),yy+h*.27,F+.03,.42,h*.5,.05);
    if(q.raamluifel){const[c1,c2]=q.raamluifel;luif(x,yy+h+.12,w+.25,.62,c1,c2)}}
   if(q.luik1&&ri===nr-1)box(0x22272a,0,yy-.35,F+.03,.95,h+.9,.06);
   y+=v});
  function luif(x,y,w,d,c1,c2){const k=c2?Math.max(3,Math.round(w/.26)):1,a=.5;for(let i=0;i<k;i++){const c=i%2&&c2?c2:c1,xx=x-w/2+w*(i+.5)/k;ho.push(part(B(w/k+.004,.025,d/Math.cos(a)),c,xx,y-d*Math.tan(a)/2,F+d/2,a));ho.push(part(B(w/k+.004,.2,.02),c,xx,y-d*Math.tan(a)-.09,F+d))}}
  // ramen in de top
  if(gevel){const D=top-he;if(q.top==='trap2'){raam(W*.23,he+.35,.85,1.35,'s');for(const e of[-1,1])raam(W*.23+e*.95,he+.25,.42,.85,'s');raam(-W*.27,he+.35,.75,1.25,'s')}
   else if(D>2){const w=q.top==='tuit'||q.top==='trap'?Math.min(1.25,W*.24):Math.min(1.15,W*.25),t=q.topraam??'s';raam(0,he+(q.top==='krul'?.9:.3),w,Math.min(1.7,D*.4),t);if(D>4)raam(0,he+D*.58,.62,.8,'r')}}
  // stenen banden om de ramen heen
  if(q.band)for(let yy=ph+.5;yy<he-.3;yy+=.86){let x=-h2;const g_=H.filter(r=>r[1]<yy+.09&&r[3]>yy-.09).sort((a,b)=>a[0]-b[0]);for(const r of[...g_,[h2,0,h2,0]]){if(r[0]-x>.08)box(q.band,(x+r[0])/2,yy,F+.008,r[0]-x-.01,.15,.03);x=r[2]}}
  if(q.muuranker)for(const[yy,h]of ry)for(const x of[-h2+.22,0,h2-.22])box(0x1d1d1f,x,yy+h+.35,F+.03,.05,.55,.04);
  // kroonlijst
  if(!gevel&&q.top!=='rond'){const z=q.zwaar?1.35:1;box(lk,0,he-.32*z,F+.02,W,.5*z,.1);box(lk,0,he-.03,F+.17,W+.06,.14,.46);box(lk,0,he+.07,F+.22,W+.12,.09,.58);box(lk,0,he-.57*z,F+.05,W,.07,.16);if(q.zwaar)for(let i=0;i<4;i++)box(lk,-h2+.4+(W-.8)*i/3,he-.42,F+.16,.24,.62,.3)}
  if(q.top==='fronton'){const t=new T.Shape();t.moveTo(-W*.36,0);t.lineTo(W*.36,0);t.lineTo(0,1.75);t.closePath();ho.push(part(new T.ExtrudeGeometry(t,{depth:.4,bevelEnabled:false}),0xe9e4d4,0,he+.1,F-.2));for(const e of[-1,1])box(wit,e*W*.18,he+.1+.93,F+.12,W*.385,.17,.62,-e*Math.atan(1.75/(W*.36)));ho.push(part(new T.SphereGeometry(.42,12,8),0xcaa33e,0,he+.72,F+.2,0,0,0,1,1.15,.3))}
  if(q.top==='midden'){box(q.k,0,he+.55,F-.12,1.7,1,.35);box(q.band,0,he+1.1,F-.1,1.1,.16,.45);for(const e of[-1,1])box(q.band,e*.55,he+1.2,F-.1,.98,.14,.45,-e*.42)}
  if(q.top==='kasteel'){box(q.k,0,he+1.1,F-.35,1.75,2.4,.95);raam(0,he+.35,.8,1.25,'b');H.pop();gl.push(part(new T.PlaneGeometry(.75,1.2),0xffffff,0,he+.95,F+.14));for(const yy of[.2,1.9,2.3])box(q.band,0,he+yy,F-.33,1.95,.16,1.08);for(let i=-2;i<=2;i++)box(q.k,i*.42,he+2.6,F-.35,.24,.42,.98);for(let i=0;i<16;i++)if(Math.abs(i-7.5)>3)box(q.band,-h2+.2+(W-.4)*i/15,he+.35,F,.11,.5,.14);for(const e of[-1,1])box(q.band,e*(h2/2+.45),he+.65,F,h2-.95,.12,.24)}
  if(q.top==='balustrade'){for(let i=0;i<16;i++)box(0x4b403c,-h2+.2+(W-.4)*i/15,he+.45,F-.02,.1,.55,.12);box(0x4b403c,0,he+.76,F-.02,W,.12,.22);for(const e of[-1,1])box(q.k,e*(h2-.2),he+.55,F-.05,.42,1,.4)}
  // dakkapel
  if(q.dk&&!gevel){const w=q.dk===2?1.35:1.15,hh=1.35,z=q.dk===2?F-.2:-.55,yy=he+(q.dk===2?.1:.45);box(wit,0,yy+hh/2,z-.5,w,hh,1);gl.push(part(new T.PlaneGeometry(w*.7,hh*.72),0xffffff,0,yy+hh*.5,z+.012));box(wit,0,yy+hh*.5,z+.02,.05,hh*.72,.03);box(wit,0,yy+hh+.05,z-.45,w+.3,.12,1.25);if(q.dk===2)for(const e of[-1,1])ho.push(part(new T.CylinderGeometry(.26,.26,.16,12),wit,e*(w/2+.16),yy+.26,z-.05,Math.PI/2))
   ;box(q.dakrood?0xa5563a:0x4a4748,0,he+.75,-1.35,Math.min(W*.8,3.6),1.5,.12,0,-.72)}
  // begane grond
  const deur=(x,w,h,c)=>{H.push([x-w/2,-.02,x+w/2,h]);box(c,x,(h-.55)/2,F-.14,w-.12,h-.55,.07);box(koz,x-w/2+.05,h/2,F-.1,.1,h,.16);box(koz,x+w/2-.05,h/2,F-.1,.1,h,.16);box(koz,x,h-.05,F-.1,w,.1,.16);box(koz,x,h-.55,F-.1,w,.07,.14);gl.push(part(new T.PlaneGeometry(w-.15,.45),0xffffff,x,h-.29,F-.15));for(const yy of[.5,1.4])box(new T.Color(c).multiplyScalar(1.25).getHex(),x,yy,F-.1,w*.6,.65,.03);ho.push(part(new T.SphereGeometry(.035,8,6),0xd9b04a,x+w*.32,1.05,F-.07));box(0xa9a69c,x,.02,F+.15,w+.2,.12,.5)};
  if(q.laag==='hoog'){const sp=(W-.4)/5;for(let i=0;i<5;i++){const x=-W/2+.2+sp*(i+.5);i===2?(deur(x,1.5,3.5,0x2b3a34),box(wit,x,3.75,F+.1,2.1,.25,.35)):raam(x,.75,1.3,2.9,'r')}box(0x57534c,0,.2,F+.03,W,.5,.08);box(0x3c3835,0,ph+.05,F+.03,W,.1,.1)}
  else if(q.laag==='waag'){const h=ph-.55;box(wit,0,h+.22,F+.45,W,.2,1.15);box(wit,0,h+.36,F+.5,W+.1,.1,1.3);box(wit,0,h+.06,F+.35,W-.1,.14,.8); // brede witte luifel met donkere deuren eronder
   for(const x of[-W*.33,0,W*.33]){const w=W*.25;H.push([x-w/2,-.02,x+w/2,h-.1]);box(0x1c1d1f,x,(h-.1)/2,F-.16,w,h-.1,.07);for(const e of[-1,1]){box(0x26282b,x+e*w*.245,h*.27,F-.11,w*.42,h*.4,.04);box(0x26282b,x+e*w*.245,h*.7,F-.11,w*.42,h*.36,.04)}box(0x101112,x,(h-.1)/2,F-.1,.05,h-.1,.05)}box(0x77736a,0,.12,F+.03,W,.34,.08)}
  else if(q.laag==='ramen'){for(const x of[-W*.33,-W*.08])raam(x,.75,1.15,2.1,n===4?'r':'s');deur(W*.27,1.05,2.75,n===4?0x25282b:0xdfe4ea);box(n===4?0x777777:0xa9b4c8,0,.15,F+.02,W,.4,.06)}
  else if(q.laag==='leeg')H.push([-h2+.03,-.02,h2-.03,ph-.12]);
  else if(q.laag==='woon'){const sp=(W-.3)/4,c=0xd8cfb4,X=i=>-h2+.15+sp*(i+.5);for(let i=0;i<4;i++)i===2?deur(X(i),1.1,2.95,0x26332c):raam(X(i),.85,1.12,2.1,'s',0x2c3431); // crème gepleisterde onderpui
   let x=-h2;for(let i=0;i<5;i++){const w=i===2?.56:.58,e=i<4?X(i)-w:h2;box(c,(x+e)/2,ph/2-.05,F+.02,e-x,ph-.1,.06);if(i<4){box(c,X(i),3.33,F+.02,w*2,.62,.06);if(i!==2)box(c,X(i),.4,F+.02,w*2,.76,.06);x=X(i)+w}}
   box(0xe9e4d2,0,ph-.12,F+.08,W,.2,.2);box(0x6d6a63,0,.14,F+.06,W,.36,.05);for(const i of[1,3]){box(0x4a4c4c,X(i),.3,F+.45,1.5,.5,.45);for(let k=0;k<46;k++)ho.push(part(new THREE_Oct(.07+R()*.05),[0x3f6433,0x55743c,0x2f4d28][k%3],X(i)+(R()-.5)*1.4,.62+R()*.55,F+.45+(R()-.5)*.4,R()*6,R()*6))}}
  else if(q.laag==='deur'){deur(W*.18,1,2.7,0x26365c);if(W>2.8)raam(-W*.25,.8,.85,1.9,'s')}
  else if(q.laag==='boog'){for(const e of[-1,1]){const x=e*W*.24,w=W*.36;H.push([x-w/2,-.02,x+w/2,2.65]);gl.push(part(new T.PlaneGeometry(w*.5,1.5),0xffffff,x+e*w*.2,1.6,F-.19));box(0x1f2622,x-e*w*.27,1.1,F-.18,w*.38,2.2,.06);box(wit,x+e*w*.2,1.6,F-.17,.05,1.5,.04);box(wit,x+e*w*.2,1.6,F-.17,w*.5,.05,.04);for(let i=-3;i<=3;i++)box(i%2?0x9a5c4a:0xcbb98e,x+i*(w+.5)/7,2.95-i*i*.055,F+.05,(w+.5)/7,.42,.14,-i*.16);for(const k of[-1,1])for(let i=0;i<6;i++)box(i%2?0xcbb98e:0x86503f,x+k*(w/2+.16),.2+i*.42,F+.05,.34,.4,.14)}box(0xe8e2ca,0,3.45,F+.05,W,.24,.2)}
  else{const w=W-.36,h=ph-.75,c=q.pui,l=new T.Color(c).getHSL({}).l,li_=l>.5?new T.Color(c).multiplyScalar(.9).getHex():new T.Color(c).lerp(new T.Color(0xffffff),.12).getHex();H.push([-w/2,-.02,w/2,h+.02]);
   const dx=(n%3-1)*w*.3,z=F-.05;box(c,0,h/2+.02,F-.24,w,h,.04);
   box(c,-w/2+.09,h/2,z,.2,h,.26);box(c,w/2-.09,h/2,z,.2,h,.26);box(c,0,h+.14,z+.06,W-.06,.42,.34);box(li_,0,h+.4,z+.12,W,.1,.5);box(li_,0,h-.09,z+.03,W-.1,.05,.38);
   // ruiten links en rechts van de deur
   const d=1.1,vak=[[-w/2+.2,dx-d/2],[dx+d/2,w/2-.2]],bl=q.tegels?.62:.42,rh=h-.15-bl-.62;
   for(const[a,b]of vak){if(b-a<.35){box(c,(a+b)/2,h/2,z-.08,b-a+.05,h,.12);continue}const k=Math.max(1,Math.round((b-a)/1.7));box(c,(a+b)/2,bl/2,z-.02,b-a,bl,.18);box(li_,(a+b)/2,bl+.02,z+.04,b-a,.06,.26);
     for(let i=0;i<k;i++){const x0=a+(b-a)*i/k,x1=a+(b-a)*(i+1)/k,ww=x1-x0;const G=new T.PlaneGeometry(ww,rh+.6),u=G.attributes.uv,o=R();for(let j=0;j<4;j++)u.setX(j,o+u.getX(j)*Math.min(1,ww/3));pu.push(part(etal(G,n),0xffffff,(x0+x1)/2,bl+(rh+.6)/2,F-.17));if(i)box(c,x0,h/2,z-.06,.08,h-.1,.12)}
     box(c,(a+b)/2,bl+rh,z-.06,b-a,.08,.12);for(let i=1;i<(b-a)/.36;i++)box(c,a+i*.36,bl+rh+.3,z-.07,.035,.55,.06);
     if(q.tegels)box(0xdfe6ee,(a+b)/2,bl+rh+.3,z-.09,b-a,.5,.03),[...Array(Math.floor((b-a)/.2))].forEach((_,i)=>box(0x3a66a8,a+.1+i*.2,bl+rh+.3+(i%2?.08:-.08),z-.07,.1,.16,.02))}
   box(li_,dx-d/2,h/2,z-.03,.09,h,.18);box(li_,dx+d/2,h/2,z-.03,.09,h,.18);pu.push(part(etal(new T.PlaneGeometry(d-.1,h-.5),n),0xffffff,dx,(h-.5)/2+.45,F-.21));box(l>.5?li_:c,dx,.3,F-.18,d-.1,.6,.05);box(li_,dx,2.2,z-.05,d,.07,.12);for(const e of[-1,1])box(c,dx+e*(d/2-.1),1.2,F-.17,.11,2.1,.05);
   box(0x8d8a82,0,.04,F+.02,W,.16,.24)
   ;if(q.luifel)luif(0,h+.42,W-.15,1.75,...q.luifel);
   if(q.tableau){box(0xc9d3dc,0,ph+.12,F+.03,W*.8,.42,.06);for(let i=0;i<12;i++)box(0x41689c,-W*.37+W*.74*i/11,ph+.12+(i%2?.06:-.06),F+.07,.17,.2,.02)}
   box(q.p?q.k:0,0,-9,0,.01,.01,.01)}
  if(q.goud)for(const x of[-W*.38,0,W*.38]){ho.push(part(new T.SphereGeometry(.26,10,8),0xd4a938,x,ph+.5,F+.05,0,0,0,.8,1.25,.35))}
  // muur met echte openingen
  for(const[a,b,c,d]of H){const h=new T.Path();const X0=Math.max(a,-h2+.02),X1=Math.min(c,h2-.02),Y0=Math.max(b,-.49);h.moveTo(X0,Y0);h.lineTo(X0,d);h.lineTo(X1,d);h.lineTo(X1,Y0);h.closePath();s.holes.push(h)}
  const e=part(new T.ExtrudeGeometry(s,{depth:F+.12,bevelEnabled:false}),q.k,0,0,-.12),u=e.attributes.uv,p=e.attributes.position,N=e.attributes.normal;for(let i=0;i<p.count;i++)u.setXY(i,Math.abs(N.getX(i))>.5?p.getZ(i):p.getX(i)+n,p.getY(i)+g);
  if(!q.p){const c=e.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*1.3+.012,c.getY(i)*1.3+.012,c.getZ(i)*1.3+.012)}
  mu.push(e);const naar=(a,b)=>{for(const x of a){x.applyMatrix4(M);b.push(x)}};naar(mu,q.p?stuc:muur);naar(ho,hout);naar(gl,glas);naar(li,licht);naar(pu,pui);
  if(q.tekst){const c=document.createElement('canvas');c.width=1024;c.height=80;const x=c.getContext('2d');x.fillStyle='#4a5560';x.font="600 50px Alegreya,Georgia,serif";x.textAlign='center';x.textBaseline='middle';x.fillText(q.tekst,512,42,1000);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const b=new T.Mesh(new T.PlaneGeometry(W*.9,W*.9*.078),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8}));b.applyMatrix4(M.clone().multiply(new T.Matrix4().makeTranslation(0,he-.3,F+.075)));borden.push(b)}
  zet.push(n);lijst.push({n,m,W,ph,q,M})}
 return{muur:merge(muur),stuc:merge(stuc),hout:merge(hout),glas:merge(glas),licht:merge(licht),pui:merge(pui),borden,lijst,aantal:zet.length}}

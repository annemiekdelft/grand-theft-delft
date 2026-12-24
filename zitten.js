// Zitten en bier drinken. Alles staat hier in de maten van het personage: voorkant +z, rechterhand op -x.
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z),zacht=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k,draai=(a,b,k)=>a+((((b-a+Math.PI)%6.28318+6.28318)%6.28318)-Math.PI)*k;
const BOVEN=.275,ONDER=.285,ZIT=1.15,OP=.95,SLOK=3.1,SLOKKEN=5;
// eigen glas bier: glas, bier dat zakt en een schuimlaag die meezakt
function maakGlas(){const g=new T.Group(),M=(ge,m)=>{const e=new T.Mesh(ge,m);e.castShadow=true;g.add(e);return e},L=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),28);
  const glas=new T.MeshPhysicalMaterial({color:0x5d6b68,transparent:true,opacity:.1,roughness:.03,envMapIntensity:2,depthWrite:false,side:2}),bier=new T.MeshStandardMaterial({color:0xb8780a,roughness:.12,emissive:0xa86a04,emissiveIntensity:.14}),schuim=new T.MeshStandardMaterial({color:0xf6efdc,roughness:.8});
  const b=M(new T.CylinderGeometry(1,1,1,24).translate(0,.5,0),bier),s=M(new T.CylinderGeometry(1,1,1,24).translate(0,.5,0),schuim),v=M(L([[0,0],[.0315,0],[.0325,.004],[.0385,.158],[.0375,.16]]),glas);v.castShadow=false;v.renderOrder=3;
  g.vol=n=>{const h=.118*n,r=.0298+.0045*(h/.15);b.visible=n>.01;b.scale.set(r,Math.max(h,.001),r);b.position.y=.01;const d=mix(.004,.02,n);s.scale.set(r+.0008,d,r+.0008);s.position.y=.01+h};g.vol(1);g.traverse(o=>o.layers.enable(5));g.visible=false;return g}
// viltje onder het glas
function maakVilt(){const g=new T.Group();for(const[b,h,k]of[[.1,.003,0xc9a14a],[.088,.0042,0x1b1e22]]){const e=new T.Mesh(new T.BoxGeometry(b,h,b),new T.MeshStandardMaterial({color:k,roughness:.85}));e.receiveShadow=true;g.add(e)}g.traverse(o=>o.layers.enable(5));g.visible=false;return g}
// arm met twee botten: breng de hand naar punt p (maten van de romp) en meng met de houding die er al is
const Y=V(0,-1,0),_a=V(),_b=V(),_c=V(),_d=V(),_m=new T.Matrix4(),_q=new T.Quaternion(),_r=new T.Quaternion();
function reik([a,e,s],p,k){if(k<=0)return;_a.copy(p).sub(a.position);const d=Math.min(BOVEN+ONDER-.004,Math.max(.1,_a.length()));_a.normalize();
  const c=(BOVEN*BOVEN+d*d-ONDER*ONDER)/(2*BOVEN*d),z=Math.sqrt(Math.max(0,1-c*c));_b.set(s*.55,-1,-.35);_b.addScaledVector(_a,-_b.dot(_a)).normalize(); // elleboog wijst omlaag en iets naar buiten
  _c.copy(_a).multiplyScalar(c).addScaledVector(_b,z);_d.copy(_a).multiplyScalar(d).addScaledVector(_c,-BOVEN).normalize();const bocht=Math.acos(T.MathUtils.clamp(_c.dot(_d),-1,1));
  const y=_c.clone().negate(),v=_d.clone().addScaledVector(_c,-_d.dot(_c)).normalize(),x=V().crossVectors(y,v);_q.setFromRotationMatrix(_m.makeBasis(x,y,v));a.quaternion.slerp(_q,k);_r.setFromAxisAngle(_b.set(1,0,0),-bocht);e.quaternion.slerp(_r,k)}
export function maakZitten({stoelen,sp,S,sc,past,hoogte,splat,avond}){
  const glas=maakGlas(),vilt=maakVilt();sc.add(glas,vilt);let st=0,t=0,stoel=null,van=null,w=0,vol=1,begin=1,slok=-1,bij=-1,los=false,snel=0,d1=0,d0=0,yaw0=0,pit0=0,tijd=0;
  const rust=[V(),V()],hand=V(),mond=V(),tafel=V(),plek=V(),rand=V(),greep=V(),stand=new T.Quaternion(),as=V(1,0,0),p=V(),inv=new T.Matrix4();
  const vrij=q=>!(q.gast&&avond());
  function dichtst(){let b=null,m=1.35;for(const q of stoelen){if(!vrij(q))continue;const d=Math.hypot(q.x-S.x,q.z-S.z)-.25*((q.x-S.x)*Math.sin(S.h)+(q.z-S.z)*Math.cos(S.h));if(d<m){m=d;b=q}}return b}
  function klaar(){stoel?.toon();splat()?.weg(null);glas.visible=vilt.visible=false;stoel=null;st=0;w=0;slok=bij=-1}
  const op_=()=>{st=3;t=0;d1=S.d};
  const Z={get stoel(){return stoel},get st(){return st},get w(){return w},get bezig(){return st>0},get zit(){return st===2},get vol(){return vol},get slokt(){return slok>=0||bij>=0},glas,dichtst,
    // E: gaan zitten of opstaan
    doe(){if(st===0){if(S.lucht)return;const q=dichtst();if(!q)return;stoel=q;van={x:S.x,z:S.z,y:S.y,h:S.h};st=1;t=0;los=false;vol=1;slok=bij=-1;d0=S.d;yaw0=S.yaw;pit0=S.pit;q.weg();glas.visible=vilt.visible=true;vilt.position.set(q.glas[0],q.glas[1]-.0012,q.glas[2]);vilt.rotation.y=q.tafel}else if(st===2&&slok<0)op_()},
    slok(){if(st!==2||slok>=0||bij>=0)return;if(vol<.05)bij=0;else{slok=0;begin=vol}},
    // meteen terug naar staan, bijvoorbeeld als je via het menu ergens anders heen gaat
    weg(){if(!st)return;S.d=d0;klaar()},
    // neemt het lopen over zolang je zit; geeft de loopsnelheid voor de benen terug
    beweeg(dt,lopen){t+=dt;const px=S.x,pz=S.z,q=stoel;S.v=0;S.vy=0;S.lucht=false;
      if(st===1){const k=zacht(t/.7);S.x=mix(van.x,q.x,k);S.z=mix(van.z,q.z,k);S.y=mix(van.y,q.y,k);S.h=draai(van.h,q.h,zacht(t/.8));w=zacht((t-.4)/(ZIT-.4));const c=zacht(t/ZIT);S.d=mix(d0,Math.min(d0,2.3),c);S.yaw=draai(yaw0,q.h+1.45,c);S.pit=mix(pit0,.2,c);if(t>=ZIT){st=2;t=0;w=1}}
      else if(st===2){if(!lopen)los=true;else if(los&&slok<0)op_()}
      else if(st===3){const k=zacht((t-.3)/(OP-.3));w=1-zacht(t/.6);S.x=mix(q.x,van.x,k);S.z=mix(q.z,van.z,k);S.y=mix(q.y,hoogte(van.x,van.z),k);S.h=draai(q.h,Math.atan2(van.x-q.x,van.z-q.z),k);S.d=mix(d1,d0,zacht(t/OP));
        if(t>=OP){S.x=van.x;S.z=van.z;if(!past(S.x,S.z))zoek:for(let r=.1;r<4;r+=.1)for(let a=0;a<24;a++){const X=van.x+Math.cos(a*.2618)*r,Y=van.z+Math.sin(a*.2618)*r;if(past(X,Y)){S.x=X;S.z=Y;break zoek}}klaar()}}
      if(slok>=0){slok+=dt;vol=Math.max(0,begin-zacht((slok-1.25)/.75)/SLOKKEN);if(slok>=SLOK)slok=-1}
      if(bij>=0){bij+=dt;vol=zacht(bij/.8);if(bij>=.8){bij=-1;vol=1}}
      snel=dt?Math.hypot(S.x-px,S.z-pz)/dt*(1-w):0;return snel},
    // na sp.update: zithouding, arm en glas
    houding(dt){if(!st)return;tijd+=dt;const r=sp.romp,h=sp.hoofd,k=w;
      // 0-0,5 s pakken, tot 1,2 naar de mond, tot 2,05 drinken, tot 2,7 terugzetten, daarna loslaten
      const u=slok,pak=u<0?0:zacht(u/.5)*(1-zacht((u-2.65)/.45)),op=u<0?0:zacht((u-.5)/.7)*(1-zacht((u-2.05)/.6)),kip=u<0?0:zacht((u-1.05)/.35)*(1-zacht((u-1.95)/.3)),leun=pak*(1-op);
      sp.heup.position.y=mix(sp.heup.position.y,.56,k);sp.heup.rotation.y*=1-k;for(const[b,q,f,s]of sp.been){b.rotation.x=mix(b.rotation.x,-1.5,k);b.rotation.z=s*.07*k;q.rotation.x=mix(q.rotation.x,1.45,k);f.rotation.x=mix(f.rotation.x,.05,k)}
      sp.rok.scale.set(mix(sp.rok.scale.x,1.02,k),mix(1,.45,k),mix(sp.rok.scale.z,1.25,k));r.rotation.x=mix(r.rotation.x,.04+.24*leun-.05*kip+Math.sin(tijd*1.3)*.008,k);h.rotation.x=mix(h.rotation.x,.03+.1*leun-.3*kip,k);h.rotation.y=Math.sin(tijd*.35)*.22*k*(1-Math.max(pak,op));
      sp.group.updateMatrixWorld(true);inv.copy(r.matrixWorld).invert();const g=sp.group;
      // het glas is de baas, de hand volgt; tafel en mond in de maten van het personage
      tafel.set(...stoel.glas);g.worldToLocal(tafel);h.localToWorld(mond.set(0,.108,.108));g.worldToLocal(mond);
      stand.setFromAxisAngle(as,-(.42+.75*(1-vol))*kip-.12*op);plek.copy(mond).sub(rand.set(0,.155,-.034).applyQuaternion(stand));plek.y-=(1-kip)*.02*op;p.lerpVectors(tafel,plek,op);p.y+=Math.sin(Math.PI*op)*.03;
      if(u>=0){glas.position.copy(g.localToWorld(plek.copy(p)));glas.quaternion.copy(g.quaternion).multiply(stand)}else{glas.position.set(...stoel.glas);glas.quaternion.copy(g.quaternion)}
      glas.vol(vol);glas.visible=true;
      greep.set(-.052,.072,-.022).applyQuaternion(stand).add(p);
      for(const i of[0,1]){const s=i?1:-1;rust[i].set(s*.245,.74,.17);hand.copy(rust[i]);if(!i&&pak>0){hand.lerp(greep,pak);hand.y+=Math.sin(Math.PI*pak)*.05*(op>0?0:1)}g.localToWorld(hand).applyMatrix4(inv);reik(sp.arm[i],hand,k)}}};
  return Z}

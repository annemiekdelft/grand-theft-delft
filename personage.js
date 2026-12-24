// Opgebouwd figuur met scharnierende ledematen. De voorkant kijkt naar +z.
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
function P(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,rz=0){g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(sx,sy,sz)));const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const S=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b),limb=(r1,r2,l)=>{const p=[];for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push(new T.Vector2(Math.sin(a)*r2,-l-Math.cos(a)*r2*.8))}for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push(new T.Vector2(Math.cos(a)*r1,Math.sin(a)*r1*.8))}p[0].x=p.at(-1).x=0;return new T.LatheGeometry(p,14)};
const prof=(a,s=20)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),s);
export class Personage{
  constructor(o={}){o={jas:0x27406b,broek:0x2b2f3a,haar:0x4a2f1d,huid:0xe2b08f,sjaal:0xe08a2c,schoen:0x6b4326,tas:true,lang:true,...o};
    const g=this.group=new T.Group(),h=this.heup=new T.Group();h.position.y=.93;g.add(h);
    const M=(p,...q)=>{const m=new T.Mesh(mergeGeometries(q),mat);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
    const J=(p,x,y,z)=>{const j=new T.Group();j.position.set(x,y,z);p.add(j);return j};
    const jd=new T.Color(o.jas).multiplyScalar(.72).getHex();
    M(h,P(prof([[0,-.13],[.17,-.12],[.175,0],[.16,.1],[0,.1]]),o.broek,0,0,0,1,1,.74));
    this.rok=M(h,P(prof([[.235,-.3],[.225,-.29],[.19,-.05],[.168,.1]]),o.jas,0,0,0,1,1,.8));this.rok.material=mat.clone();this.rok.material.side=T.DoubleSide;
    const r=this.romp=J(h,0,.08,0);
    const parts=[P(prof([[0,-.02],[.165,-.02],[.172,.1],[.198,.27],[.2,.37],[.165,.44],[.075,.485],[0,.49]]),o.jas,0,0,0,1,1,.66),P(new T.TorusGeometry(.17,.012,6,24),jd,0,.02,0,1,.68,1.4,Math.PI/2),
      P(new T.BoxGeometry(.012,.4,.01),jd,0,.2,.133),P(new T.TorusGeometry(.078,.036,8,18),o.sjaal,0,.485,.004,1,.95,1.25,Math.PI/2-.12),P(new T.CapsuleGeometry(.032,.2,4,8),o.sjaal,.045,.36,.135,1.2,1,.6,-.12,.06)];
    for(const y of[.1,.2,.3])parts.push(P(S(.011,8,6),0xd8c9a0,.03,y,.14));
    if(o.tas)parts.push(P(new T.CapsuleGeometry(.115,.16,6,14),0x9a5b2e,0,.24,-.185,1.05,1,.62),P(new T.BoxGeometry(.15,.11,.04),0x7c4622,0,.17,-.262),P(new T.TorusGeometry(.13,.014,6,16),0x7c4622,.1,.3,-.01,.38,1.05,1,0,0).rotateY(0),P(new T.CapsuleGeometry(.016,.26,3,6),0x7c4622,.105,.32,.118,1,1,1,.1),P(new T.CapsuleGeometry(.016,.26,3,6),0x7c4622,-.105,.32,.118,1,1,1,.1));
    M(r,...parts);
    const k=this.hoofd=J(r,0,.5,.005);
    const hp=[P(new T.CylinderGeometry(.047,.055,.1,12),o.huid,0,.03,0),P(S(.1,24,18),o.huid,0,.155,.006,.88,1.14,.98),P(S(.018,10,8),o.huid,0,.142,.104,.8,1.15,1),P(S(.02,8,8),o.huid,.088,.15,0,.5,1.1,.9),P(S(.02,8,8),o.huid,-.088,.15,0,.5,1.1,.9),
      P(S(.106,24,16),o.haar,0,.183,-.014,.93,1.06,1.0)];
    for(const s of[-1,1])hp.push(P(S(.0125,10,8),0xf6f3ee,s*.035,.166,.088,1.15,.8,.6),P(S(.0075,8,8),0x2b1c12,s*.035,.166,.0945,1,1,.6),P(new T.BoxGeometry(.03,.006,.008),o.haar,s*.036,.19,.095,1,1,1,0,-s*.12));
    hp.push(P(new T.CapsuleGeometry(.0042,.026,3,6),0xa85b4c,0,.103,.094,1,1,1,0,Math.PI/2),P(S(.1,18,12),o.huid,0,.15,.02,.8,.98,.86));
    if(o.lang)hp.push(P(S(.052,14,12),o.haar,0,.225,-.105),P(S(.1,16,12),o.haar,0,.13,-.04,.95,.95,.72));
    M(k,...hp);
    this.arm=[];this.been=[];
    for(const s of[-1,1]){const a=J(r,s*.205,.395,0),e=J(a,0,-.275,0);M(a,P(limb(.062,.047,.27),o.jas));M(e,P(limb(.047,.038,.21),o.jas),P(prof([[.044,0],[.047,.02],[.044,.045]],14),jd,0,-.235,0),P(S(.04,12,10),o.huid,0,-.285,.006,.72,1.25,.95),P(S(.014,8,6),o.huid,-s*.022,-.275,.03,.9,1.8,.9));this.arm.push([a,e,s]);
      const b=J(h,s*.092,-.05,0),q=J(b,0,-.42,0),v=J(q,0,-.4,0);M(b,P(limb(.088,.06,.41),o.broek));M(q,P(limb(.06,.044,.37),o.broek));M(v,P(S(.055,14,10),o.schoen,0,-.022,.045,.86,.72,2.15),P(new T.CylinderGeometry(.05,.053,.09,12),o.schoen,0,.02,0),P(new T.BoxGeometry(.088,.018,.23),0x2a1d15,0,-.056,.045));this.been.push([b,q,v,s])}
    this.t=Math.random()*6;this.m=0;this.ren=0}
  update(dt,v,lucht=0){const S=Math.sin,m=this.m+=((Math.min(v/1.5,1))-this.m)*Math.min(1,dt*9),r=this.ren+=((Math.min(Math.max((v-2)/3.4,0),1))-this.ren)*Math.min(1,dt*7);
    this.t+=dt*(v<.1?1:v*(3.75-1.65*r)+.4);const t=this.t;
    for(const[b,q,f,s]of this.been){const p=t+(s>0?Math.PI:0),sw=S(p);b.rotation.z=0;b.rotation.x=-(sw*(.46+.42*r)+.12*r)*m;q.rotation.x=(Math.max(0,S(p+1.15+.2*r))**1.4*(.85+.9*r)+.06)*m;f.rotation.x=(Math.max(0,-sw)*.42-Math.max(0,sw)*.22)*m;if(lucht){b.rotation.x=s>0?-.75:.2;q.rotation.x=.8}}
    for(const[a,e,s]of this.arm){const p=t+(s>0?0:Math.PI);a.rotation.y=e.rotation.y=e.rotation.z=0;a.rotation.x=-S(p)*(.38+.55*r)*m+.02;a.rotation.z=s*(.09+.07*r+.012*S(this.t*1.4)*(1-m));e.rotation.x=-(.14+(.22+1.15*r)*m+Math.max(0,S(p))*.25*m)}
    this.heup.position.y=.93+(Math.abs(S(t+.35))*.038*(1+r)-.03)*m;this.heup.rotation.y=S(t)*.09*m;this.romp.rotation.set(.03+.15*r*m+S(performance.now()/900)*.012*(1-m),-S(t)*.17*m,0);this.hoofd.rotation.set(-.12*r*m,S(t)*.08*m,0);this.rok.scale.set(1+.05*m,1,1+.22*m+.12*r)}
}

// Toont de uit Blender-beelden gebouwde 3D-scène (Gaussian splats) van het terras bovenop de game.
// Mensen worden eerst als diepte getekend, zodat ze goed vóór of achter de scène staan.
import * as T from 'three';
// Elk stuk van de Markt is een eigen scène; stukken laden als je in de buurt komt en gaan weer weg als je ver genoeg bent.
export const buiten=(a,l,h)=>Math.max(l-a,a-h,0);
export async function bouwSplat({re,sc,lief,stukken,mensen,bomen=[],bijLaden=()=>{}}){
  const {SparkRenderer,SplatMesh,SplatFileType,SplatEdit,SplatEditSdf}=await import('@sparkjsdev/spark');
  const o=lief.wereld(0,0,0),x=lief.wereld(1,0,0),hoek=-Math.atan2(x[2]-o[2],x[0]-o[0]);
  const anker=new T.Object3D();anker.position.set(...o);anker.rotation.y=hoek;anker.updateMatrixWorld(true);
  const S=stukken.map(q=>{const h=(q.hoek??0)*Math.PI/180,c=Math.cos(h),n=Math.sin(h);
    // afstand (m) tot het gebied dat Blender van alle kanten heeft gezien; p in de maten van De Liefhebber
    return{...q,stand:'leeg',k:0,naar:r=>-(r.x*n+r.z*c)/Math.max(Math.hypot(r.x,r.z),1e-4),rand:p=>{const X=p.x-q.x,Y=-p.z-q.y,u=X*c+Y*n,w=X*n-Y*c;return Math.max(Math.abs(u)-q.b/2,-w,w-q.d-1.5)},ver:q.zone??(p=>{const X=p.x-q.x,Y=-p.z-q.y,u=X*c+Y*n,w=X*n-Y*c;return Math.hypot(buiten(u,-q.b/2,q.b/2),buiten(p.y,.2,4.2),buiten(w,1.2,q.d+1.5))})}});
  // één plek waar de puntjes wegvallen: daar staat het losse glas dat je kunt pakken
  const WEG=[0,-99,0],leegte=()=>{const e=new SplatEdit({softEdge:.004}),d=[[.074,.103,.108],[.05,.1,.085]].map(([radius,half,y])=>{const s=new SplatEditSdf({type:'cylinder',opacity:0,radius});s.scale.set(1,half,1);s.dy=y;e.addSdf(s);return s});e.zet=p=>d.forEach(s=>s.position.set(p[0],p[1]+s.dy,p[2]));e.zet(WEG);return e};
  async function laad(q){q.stand='laadt';try{
    const delen=await Promise.all(q.urls.map(async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return new Uint8Array(await r.arrayBuffer())}));
    const meshes=delen.map(fileBytes=>new SplatMesh({fileBytes,fileType:fileBytes[0]===80?SplatFileType.PCSOGSZIP:SplatFileType.SPZ}));await Promise.all(meshes.map(m=>m.initialized));
    const wereld=new T.Scene(),wrap=new T.Group();wrap.position.copy(anker.position);wrap.rotation.y=hoek;for(const m of meshes){m.rotation.x=-Math.PI/2;if(q.licht)m.recolor.setScalar(q.licht);wrap.add(m)}wereld.add(wrap);
    const spark=new SparkRenderer({renderer:re,sortRadial:true,maxStdDev:Math.sqrt(7),minAlpha:1.5/255,enableLod:false,clipXY:1.12});wereld.add(spark);
    Object.defineProperty(spark.uniforms.encodeLinear,'value',{get:()=>false,set(){}}); // Spark zou de kleuren anders nog eens omzetten
    const gat=leegte();wereld.add(gat);Object.assign(q,{gat,meshes,wereld,spark,stand:'klaar',warm:0});bijLaden(q)}catch(e){q.stand='fout';q.weer=performance.now()+15000;console.warn('stuk uit Blender-beelden niet geladen',q.naam,e)}}
  function ruim(q){for(const m of q.meshes)m.dispose?.();q.spark.dispose?.();q.meshes=q.wereld=q.spark=q.gat=null;q.stand='leeg';q.k=0}
  let volgende=0;
  function beheer(p){const nu=performance.now();if(nu<volgende)return;volgende=nu+300;
    const rij=S.map(q=>[q.ver(p),q]).sort((a,b)=>a[0]-b[0]);
    rij.forEach(([d,q],i)=>{if(q.stand==='klaar'&&(d>45||i>4&&d>20))ruim(q)});
    if(!S.some(q=>q.stand==='laadt')){const q=rij.find(([d,q],i)=>d<22&&i<4&&(q.stand==='leeg'||q.stand==='fout'&&nu>q.weer));if(q)laad(q[1])}}
  const rt=new T.WebGLRenderTarget(4,4,{type:T.UnsignedByteType,depthBuffer:true,samples:0}),diep=new T.MeshBasicMaterial({colorWrite:false});
  rt.texture.colorSpace=T.SRGBColorSpace;rt.texture.internalFormat='RGBA8'; // kleuren uit Blender ongewijzigd doorgeven
  const vlek=new T.Mesh(new T.PlaneGeometry(1.15,.8).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=smoothstep(1.,.05,length(u));gl_FragColor=vec4(0.,0.,0.,a*.55);}'})),vs=new T.Scene();vlek.frustumCulled=false;vs.add(vlek);
  const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:rt.texture},k:{value:1}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=texture2D(t,u)*k;}'}));q.frustumCulled=false;
  const qs=new T.Scene();qs.add(q);const qc=new T.OrthographicCamera(-1,1,1,-1,0,1),kl=new T.Color(),v=new T.Vector3(),kr=new T.Vector3();
  // bomen staan niet in de Blender-scènes: eerst hun diepte, mét de vorm van de bladeren, dan blijft de boom uit de game zichtbaar
  const bs=new T.Scene();for(const b of bomen){const m=new T.MeshBasicMaterial({map:b.material.map,alphaTest:b.material.alphaTest,side:T.DoubleSide,colorWrite:false});if(b.material.map)m.onBeforeCompile=s=>b.material.onBeforeCompile(s);const e=new T.InstancedMesh(b.geometry,m,b.count);e.instanceMatrix=b.instanceMatrix;e.boundingSphere=b.boundingSphere;bs.add(e)}
  const s={aan:true,stukken:S,rt,q,forceer:null,k:0,vol:n=>s.aan&&S.some(q=>q.k>=1&&(!n||q.naam===n)),maat(w,h){rt.setSize(w,h)},
    L:[],A:[],i0:0,
    weg(p){WEG.splice(0,3,...(p??[0,-99,0]));for(const q of S)if(q.gat)q.gat.zet(WEG)},
    // staat dit stuk nu echt volledig in beeld? Een buurstuk dat er helemaal overheen ligt, slaat de rest over
    getekend:n=>{const i=s.L.findIndex(q=>q.naam===n);return i>=s.i0&&i>=0&&s.A[i]>=1},
    // vóór het tekenen van de game: welke stukken komen erbij en hoe sterk
    plan(cam){v.copy(cam.position);anker.worldToLocal(v);if(s.aan)beheer(v);s.k=0;
      for(const q of S){q.k=s.aan&&q.stand==='klaar'?(s.forceer??1-T.MathUtils.smoothstep(q.ver(v),.3,q.vaag??2)):0;if(q.k>.002)q.k=Math.min(q.k,q.warm=Math.min(1,q.warm+.05));else q.warm=0;s.k=Math.max(s.k,q.k)}
      // stadhuis en kerk reiken tot over de terrassen ernaast: ze gaan daar alleen voor als je naar ze kijkt
      cam.getWorldDirection(kr).applyAxisAngle(T.Object3D.DEFAULT_UP,-hoek);
      // vaste volgorde; op de grens vloeit het ene stuk in het andere over. Wat helemaal bedekt wordt, slaan we over
      const L=s.L=S.filter(q=>q.k>.002),R=L.map(q=>q.rand(v)+(q.vaag?10*(1-T.MathUtils.smoothstep(q.naar(kr),.25,.7)):0)),A=s.A=L.map((q,i)=>i?q.k*T.MathUtils.smoothstep(Math.min(...R.slice(0,i))-R[i],-.8,.8):q.k);
      s.i0=Math.max(0,A.findLastIndex(a=>a>=1))},
    teken(cam){if(s.k<=.002)return;const{L,A}=s;
      re.getClearColor(kl);const ca=re.getClearAlpha(),ac=re.autoClear,M=cam.layers.mask,sh=re.shadowMap.autoUpdate,nu=re.shadowMap.needsUpdate;re.shadowMap.autoUpdate=re.shadowMap.needsUpdate=false;re.autoClear=false;
      for(let i=s.i0;i<L.length;i++){const q=L[i];if(A[i]<=.002)continue;
        re.setRenderTarget(rt);re.setClearColor(0,0);re.clear(true,true,true);
        cam.layers.set(5);sc.overrideMaterial=diep;const bg=sc.background;sc.background=null;re.render(sc,cam);sc.background=bg;sc.overrideMaterial=null;cam.layers.mask=M;if(bs.children.length)re.render(bs,cam);
        re.render(q.wereld,cam);for(const g of mensen){if(!g.visible||g.position.distanceToSquared(cam.position)>400)continue;vlek.position.copy(g.position);vlek.position.y+=.03;vlek.rotation.y=g.rotation.y;re.render(vs,cam)}
        re.setRenderTarget(null);s.q.material.uniforms.k.value=A[i];re.render(qs,qc)}
      re.autoClear=ac;re.setClearColor(kl,ca);re.shadowMap.autoUpdate=sh;re.shadowMap.needsUpdate=nu}};
  for(const g of mensen)g.traverse(o=>o.layers.enable(5));
  return s}

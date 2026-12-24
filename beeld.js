// Beeldverwerking: contactschaduw (ambient occlusion), gloed en kleurafwerking.
import * as T from 'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function maakBeeld(re,ao=true){
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();q.frustumCulled=false;sc.add(q);
  const M=(f,u,o={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...o}),V=v=>({value:v});
  const H={type:T.HalfFloatType,depthBuffer:false},rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});
  const a1=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),a2=a1.clone(),b1=new T.WebGLRenderTarget(4,4,H),b2=b1.clone();
  const mA=M(`varying vec2 u;uniform sampler2D dep;uniform mat4 inv;uniform vec2 px;uniform float pf;
    vec3 P(vec2 s){vec4 c=inv*vec4(vec3(s,texture2D(dep,s).x)*2.-1.,1.);return c.xyz/c.w;}
    void main(){vec3 p=P(u);if(-p.z>90.){gl_FragColor=vec4(1.);return;}
      vec3 l=p-P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.))-p,d=p-P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y))-p;
      vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,s=0.;
      for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,R=i%2==0?.38:1.5,a=g+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*f*min(R*pf/-p.z,.16);o.x*=px.x/px.y;
        vec3 v=P(u+o)-p;float vv=dot(v,v),k=max(R*R-vv,0.)/(R*R);s+=k*k*max(dot(v,n)-.012-.0012*-p.z,0.)/(sqrt(vv)+.03);}
      gl_FragColor=vec4(vec3(mix(clamp(1.-s*.2,0.,1.),1.,smoothstep(45.,90.,-p.z))),1.);}`,{dep:V(rt.depthTexture),inv:V(new T.Matrix4()),px:V(new T.Vector2()),pf:V(1)});
  const mB=M(`varying vec2 u;uniform sampler2D t,dep;uniform vec2 d;uniform vec2 nf;float z(vec2 s){float k=texture2D(dep,s).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-k*(nf.y-nf.x));}
    void main(){float c=z(u),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=u+d*float(i);float k=exp(-float(i*i)*.14)*step(abs(z(q)-c),.05*c+.02);s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,.001)),1.);}`,{t:V(null),dep:V(rt.depthTexture),d:V(new T.Vector2()),nf:V(new T.Vector2())});
  const mH=M(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,u+px*(vec2(i%2,i/2)*2.-1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}`,{t:V(rt.texture),px:V(new T.Vector2()),th:V(1.6)});
  const mG=M(`varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)*.045);s+=texture2D(t,u+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t:V(null),d:V(new T.Vector2())});
  const mC=M(`varying vec2 u;uniform sampler2D t,a,b;uniform float ab,tijd;uniform sampler2D dep;uniform vec2 px;uniform mat4 inv,wereld;uniform vec3 zon,gloed;
    void main(){vec3 c=texture2D(t,u).rgb,m=min((texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25,vec3(8.));if(max(c.r,max(c.g,c.b))<4.)c=max(c+clamp(c-m,-.12,.12)*.45,0.);float o=mix(1.,texture2D(a,u).r,ab);c*=mix(vec3(o),vec3(1.),.12*vec3(1.,.6,.35));c+=texture2D(b,u).rgb*.16;{vec4 w=inv*vec4(vec3(u,texture2D(dep,u).x)*2.-1.,1.);vec3 r=w.xyz/w.w;float d=min(length(r),600.);r=normalize(mat3(wereld)*r);float k=max(dot(r,zon),0.);c+=gloed*(pow(k,5.)*.75+.12)*(1.-exp(-d*.0045));}
      vec2 v=u-.5;c*=1.-dot(v,v)*.42;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,1.24);g=max(g,0.);g=pow(g,vec3(1.12));vec3 z=pow(g,vec3(1./2.2));z=mix(z,z*z*(3.-2.*z),.42);g=pow(z,vec3(2.2));gl_FragColor.rgb=max(g,0.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+tijd,vec2(12.98,78.23)))*43758.5)-.5)*.011;}`,{t:V(rt.texture),a:V(a2.texture),b:V(b1.texture),ab:V(ao?.6:0),tijd:V(0),dep:V(rt.depthTexture),px:V(new T.Vector2()),inv:V(new T.Matrix4()),wereld:V(new T.Matrix4()),zon:V(new T.Vector3(0,1,0)),gloed:V(new T.Color(0))},{toneMapped:true});
  const pas=(m,doel)=>{q.material=m;re.setRenderTarget(doel);re.render(sc,cam)};
  return{lucht:mC.uniforms,maat(w,h){rt.setSize(w,h);const s=ao?.5:.25;for(const r of[a1,a2])r.setSize(w*s|0,h*s|0);for(const r of[b1,b2])r.setSize(w>>2,h>>2);mA.uniforms.px.value.set(1/w,1/h);mH.uniforms.px.value.set(1/w,1/h);mC.uniforms.px.value.set(1/w,1/h)},
    render(s,c){re.setRenderTarget(rt);re.render(s,c);
      if(ao){mA.uniforms.inv.value.copy(c.projectionMatrixInverse);mA.uniforms.pf.value=c.projectionMatrix.elements[5]*.5;pas(mA,a1);mB.uniforms.nf.value.set(c.near,c.far);mB.uniforms.t.value=a1.texture;mB.uniforms.d.value.set(1/a1.width,0);pas(mB,a2);mB.uniforms.t.value=a2.texture;mB.uniforms.d.value.set(0,1/a1.height);pas(mB,a1);mC.uniforms.a.value=a1.texture}
      pas(mH,b1);for(const k of[1,2]){mG.uniforms.t.value=b1.texture;mG.uniforms.d.value.set(k/b1.width,0);pas(mG,b2);mG.uniforms.t.value=b2.texture;mG.uniforms.d.value.set(0,k/b1.height);pas(mG,b1)}
      mC.uniforms.inv.value.copy(c.projectionMatrixInverse);mC.uniforms.wereld.value.copy(c.matrixWorld);mC.uniforms.tijd.value=performance.now()%997;pas(mC,null)}}}

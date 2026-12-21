import{A as e,B as t,C as n,D as r,F as i,I as a,K as o,L as s,M as c,P as l,S as u,T as d,U as f,V as p,W as m,_ as h,a as g,b as _,c as v,d as y,f as b,h as x,i as S,j as C,k as w,l as T,m as ee,n as te,o as ne,p as re,q as ie,r as ae,s as oe,t as se,u as ce,v as le,x as ue,y as de,z as E}from"./devices-DlZLRzI0.js";import{n as fe}from"./main-B5QdqQef.js";var pe=`
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`,me=`
uniform sampler2D uTex;
uniform sampler2D uStatus;
uniform vec2 uSize;
uniform float uRadius;
uniform float uView;
uniform float uScroll;
uniform vec3 uBar;
uniform vec3 uInk;
uniform float uBarH;
uniform float uKind;
uniform float uBright;
uniform float uSheen;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying float vDepth;

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float d = sdBox(p, uSize * 0.5, uRadius);
  float aa = max(fwidth(d), 1e-5);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  if (mask < 0.002) discard;

  float yTop = 1.0 - vUv.y;
  vec3 col;
  if (yTop < uBarH) {
    vec4 s = texture2D(uStatus, vec2(vUv.x, 1.0 - yTop / uBarH));
    // phones: white glyphs tinted with the ink colour; browser: a full-colour toolbar
    col = uKind < 0.5 ? mix(uBar, uInk, s.a) : s.rgb;
  } else {
    float yc = (yTop - uBarH) / (1.0 - uBarH);
    float ty = uScroll * (1.0 - uView) + yc * uView;
    col = texture2D(uTex, vec2(vUv.x, 1.0 - ty)).rgb;
  }

  if (uKind < 0.5) {
    // Dynamic Island
    float iw = uSize.x * 0.315;
    float ih = uSize.x * 0.093;
    vec2 ic = vec2(0.0, uSize.y * 0.5 - uSize.x * 0.028 - ih * 0.5);
    float di = sdBox(p - ic, vec2(iw, ih) * 0.5, ih * 0.5);
    col = mix(vec3(0.0), col, smoothstep(-aa, aa, di));
    // home indicator
    vec2 hc = vec2(0.0, -uSize.y * 0.5 + uSize.x * 0.03);
    float dh = sdBox(p - hc, vec2(uSize.x * 0.35, uSize.x * 0.014) * 0.5, uSize.x * 0.007);
    col = mix(uInk, col, smoothstep(-aa, aa, dh));
  }

  float band = vUv.x * 0.55 + yTop * 0.45 + uSheen;
  float sheen = exp(-pow((band - 0.5) / 0.15, 2.0)) * 0.05;
  col = col * uBright + sheen;

  float f = smoothstep(uFogNear, uFogFar, vDepth);
  col = mix(col, uFogColor, f);
  gl_FragColor = vec4(col, mask);
  #include <colorspace_fragment>
}`,he=`
uniform vec2 uCenter;
uniform float uAspect;
uniform vec3 uBase;
uniform vec3 uLift;
uniform vec3 uWarm;
uniform float uWarmI;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 q = (vUv - uCenter) * vec2(uAspect, 1.0);
  float d = length(q);
  vec3 col = mix(uBase, uLift, exp(-d * d * 2.4));
  col += uWarm * exp(-d * d * 9.0) * uWarmI;
  float v = length((vUv - 0.5) * vec2(uAspect, 1.0));
  col *= mix(1.0, 0.72, smoothstep(0.35, 1.25, v));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
}`,ge=[{key:`hero`,kind:`phone`,tex:`tex/suong-m.webp`,bar:`#f3e9dd`,ink:`#141414`,land:{p:[.4,-.04,.55],r:[.07,-.4,.035]},port:{p:[.08,-.1,.5],r:[.06,-.3,.03]}},{key:`oborot`,kind:`phone`,tex:{ru:`tex/oborot-ru.webp`,en:`tex/oborot-en.webp`},bar:`#f2f2f7`,ink:`#111111`,land:{p:[1.8,.2,-.95],r:[.03,-.6,-.05]},port:{p:[.62,.66,-1.5],r:[.03,-.52,-.06]}},{key:`minimum`,kind:`phone`,tex:`tex/minimum-m.webp`,bar:`#000000`,ink:`#ffffff`,land:{p:[-1.5,-.16,-.5],r:[0,.52,.06]},port:{p:[-.6,-.48,-1.1],r:[0,.46,.06]}},{key:`browser`,kind:`browser`,tex:`tex/suong-d.webp`,bar:`#202023`,ink:`#ffffff`,scroll:.03,url:`xbaox.github.io/suong-cafe`,land:{p:[-.65,.36,-2.8],r:[.03,.22,0]},port:{p:[-.2,1.12,-3.8],r:[.03,.16,0]}},{key:`blpv`,kind:`phone`,tex:`tex/blpv-m.webp`,bar:`#494c31`,ink:`#ffffff`,scroll:.04,land:{p:[3.05,-.4,-2.55],r:[0,-.54,.04]},port:{p:[.9,-1.2,-3],r:[0,-.46,.05]}}];function D(D,{state:O,onProgress:_e,onLoad:ve,still:k=!1,lang:ye=`en`,root:be=``}={}){let xe=(e,t)=>be+(typeof e.tex==`string`?e.tex:e.tex[t]),A=new _({canvas:D,antialias:!0,alpha:!1,powerPreference:`high-performance`}),Se=matchMedia(`(pointer: coarse)`).matches;A.setPixelRatio(Math.min(window.devicePixelRatio||1,Se?2:1.6)),A.toneMapping=7,A.toneMappingExposure=1,A.setClearColor(`#0b0b0c`,1);let j=new t,Ce=new de(A);j.environment=Ce.fromScene(new le,.04).texture,j.environmentIntensity=.85,Ce.dispose();let M=new d(`#0b0b0c`);j.fog=new w(M,7.5,15);let N={color:{value:M},near:{value:7.5},far:{value:15}},we=new r(`#ffffff`,1.3);we.position.set(3,4,5);let Te=new r(`#ff5a36`,2.4);Te.position.set(-4,-1,-3);let Ee=new r(`#9fb4ff`,.8);Ee.position.set(4,2,-4),j.add(we,Te,Ee);let P=new i(30,1,.05,60);P.position.set(0,0,6.2);let F=new p({vertexShader:se,fragmentShader:he,depthTest:!1,depthWrite:!1,uniforms:{uCenter:{value:new o(.5,.5)},uAspect:{value:1},uBase:{value:M},uLift:{value:new d(`#1f1e24`)},uWarm:{value:new d(`#3a140d`)},uWarmI:{value:.7}}}),I=new c(new a(2,2),F);I.frustumCulled=!1,I.renderOrder=-10,j.add(I);let De=new l({color:328966,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.05}),Oe=new l({color:0x9a99a0,roughness:.26,metalness:1}),ke=new l({color:1447448,roughness:.4,metalness:.2}),Ae=new l({color:3815999,roughness:.35,metalness:.9}),L=new C;L.onProgress=(e,t,n)=>_e&&_e(t/n),L.onLoad=()=>ve&&ve();let je=new f(L),R=Math.min(8,A.capabilities.getMaxAnisotropy()),Me=T(`phone`,1024),z=new n(Me);z.anisotropy=R;let Ne=T(`browser`,2048),B=new n(Ne);B.colorSpace=E,B.anisotropy=R;let Pe=()=>{re(Me),ee(Ne,ge[3].url),z.needsUpdate=!0,B.needsUpdate=!0};Pe(),document.fonts&&document.fonts.load&&Promise.all([document.fonts.load(`600 40px ${g}`),document.fonts.load(`500 40px ${g}`)]).then(Pe,()=>{});let Fe=y(),V=new e;j.add(V);let H=ge.map((t,n)=>{let r=v[t.kind],i=new e,s=new c(ce(t.kind),t.kind===`phone`?[De,Oe]:[ke,Ae]);i.add(s),t.kind===`phone`&&te.forEach(([e,t],n)=>{let a=new c(Fe[n],Oe);a.position.set(e*(r.w/2+.0015),t*r.h,0),i.add(a)});let l=r.w-2*r.inset,u=r.h-2*r.inset,f=je.load(xe(t,ye),e=>{let t=e.image,n=u*(1-r.barH);m.uView.value=Math.min(1,n/l*(t.width/t.height))});f.colorSpace=E,f.anisotropy=R;let m={uTex:{value:f},uStatus:{value:t.kind===`phone`?z:B},uSize:{value:new o(l,u)},uRadius:{value:Math.max(.004,r.r-r.inset)},uView:{value:.3},uScroll:{value:0},uBar:{value:new d(t.bar)},uInk:{value:new d(t.ink)},uBarH:{value:r.barH},uKind:{value:+(t.kind===`browser`)},uBright:{value:0},uSheen:{value:0},uFogColor:N.color,uFogNear:N.near,uFogFar:N.far},h=new c(new a(l,u),new p({uniforms:m,vertexShader:pe,fragmentShader:me,transparent:!0}));return h.position.z=r.depth/2+r.bevel+.0015,i.add(h),V.add(i),{cfg:t,group:i,u:m,intro:0,phase:n*1.7+.4}}),U=H[0],W=new c(new a(3.6,3.6),new p({vertexShader:oe,fragmentShader:ne,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:new d(`#ff4a26`)},uI:{value:0}}}));W.renderOrder=-5,j.add(W);let G=Se?50:90,K=new Float32Array(G*3),Ie=new Float32Array(G);for(let e=0;e<G;e++)K[e*3]=(Math.random()-.5)*7.5,K[e*3+1]=(Math.random()-.5)*4.8,K[e*3+2]=-3.2+Math.random()*4.6,Ie[e]=Math.random();let q=new u;q.setAttribute(`position`,new ue(K,3)),q.setAttribute(`aSeed`,new ue(Ie,1));let J={uTime:{value:0},uPx:{value:A.getPixelRatio()},uI:{value:0}},Le=new s(q,new p({uniforms:J,vertexShader:S,fragmentShader:ae,transparent:!0,depthWrite:!1,blending:2}));Le.frustumCulled=!1,j.add(Le);let Y=1,X=1,Z={t:0,x:0,b:0},Q=!0,$={x:0,y:0,sx:0,sy:0},Re=new m,ze=new ie;function Be(){let e=D.parentElement;Y=Math.max(1,e.clientWidth),X=Math.max(1,e.clientHeight),A.setSize(Y,X,!1),P.aspect=Y/X,F.uniforms.uAspect.value=Y/X}function Ve(){return b((Y/X-.55)/(1.45-.55))}function He(){if(!Q)return;Re.update();let e=k?0:Re.getElapsed(),t=Ve(),n=t>.5,r=b(O.expand),i=b(O.focus),a=b(O.dive);$.sx+=($.x-$.sx)*.05,$.sy+=($.y-$.sy)*.05;let o=1-a;V.rotation.y=$.sx*.11*o,V.rotation.x=$.sy*.06*o,H.forEach((r,o)=>{let s=r.cfg,c=h(b(r.intro)),l=x(s.port.p[0],s.land.p[0],t),u=x(s.port.p[1],s.land.p[1],t),d=x(s.port.p[2],s.land.p[2],t),f=x(s.port.r[0],s.land.r[0],t),p=x(s.port.r[1],s.land.r[1],t),m=x(s.port.r[2],s.land.r[2],t),g=Math.sin(e*.6+r.phase)*.035*(1-i*.7),_=Math.sin(e*.4+r.phase)*.018*(1-i),v=l,y=u+g,S=d,C=f,w=p+_,T=m+_*.6;if(r===U)v=x(v,0,i),y=x(y,0,i),S=x(S,0,i),C=x(C,.02,i),w=x(w,n?-.26:-.14,i),T=x(T,0,i),C=x(C,0,a),w=x(w,0,a),T=x(T,0,a),y=x(y,0,a);else{let e=s.kind===`browser`?[2.3,.9]:[3.2,1.4];v=x(v,v*e[0]+Math.sign(v||1)*e[1],i),y=x(y,y*1.5,i),S=x(S,S-2.2,i)}if(y-=(1-c)*2.6,S-=(1-c)*1.2,C+=(1-c)*.85,r.group.position.set(v,y,S),r.group.rotation.set(C,w,T),r.u.uBright.value=b(c*1.6-.45),r.u.uSheen.value=w*.45+$.sx*.08-.12,r===U){let t=.035*(.5-.5*Math.cos(e*.22))*(1-i);r.u.uScroll.value=t+b(O.scroll)*.6}else s.scroll&&(r.u.uScroll.value=(.5-.5*Math.cos(e*.12+o))*(s.kind===`browser`?.6:1))}),W.position.copy(U.group.position),W.position.z-=.7;let s=h(b(U.intro));W.material.uniforms.uI.value=(.28+.22*i)*s*(1-a),J.uTime.value=e,J.uI.value=s*(1-a);let c=x(6.9,6.2,t),l=x(5.6,4.4,t),u=x(x(c,l,i),.95,a);P.position.set($.sx*.12*o,-$.sy*.08*o,u),P.lookAt(ze.set(0,0,0));let d=Y-2*Z.x,f=X-Z.t-Z.b,p=Math.max(.3,Math.min(d/Y,f/X));P.zoom=x(p,1,r);let m=Y/2,g=Z.t+f/2,_=n?Y*.67:Y/2,v=n?X*.5:X*.44,y=x(m,Y/2,r),S=x(g,X/2,r);y=x(y,_,i),S=x(S,v,i),y=x(y,Y/2,a),S=x(S,X/2,a),P.setViewOffset(Y,X,Y/2-y,X/2-S,Y,X),P.updateProjectionMatrix(),F.uniforms.uCenter.value.set(y/Y,1-S/X),F.uniforms.uWarmI.value=.55+.35*i,A.render(j,P)}function Ue(){let e=fe.timeline();return[U,H[1],H[2],H[4],H[3]].forEach((t,n)=>{e.to(t,{intro:1,duration:2.2,ease:`expo.out`},n*.12)}),e}function We(){H.forEach(e=>{e.intro=1})}function Ge(e){k||($.x=e.clientX/window.innerWidth*2-1,$.y=e.clientY/window.innerHeight*2-1)}return window.addEventListener(`pointermove`,Ge,{passive:!0}),Be(),{state:O,tick:He,resize:Be,intro:Ue,settle:We,setCard(e){Z=e},setActive(e){Q=e},get active(){return Q},setLang(e){H.forEach(t=>{typeof t.cfg.tex!=`string`&&new f().load(xe(t.cfg,e),e=>{e.colorSpace=E,e.anisotropy=R,t.u.uTex.value.dispose(),t.u.uTex.value=e,k&&He()})})}}}export{D as createStage};
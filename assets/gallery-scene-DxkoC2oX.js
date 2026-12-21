import{A as e,B as t,C as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N as p,O as ee,P as m,R as te,S as ne,T as h,V as g,_ as re,a as _,b as ie,c as v,d as ae,f as y,g as oe,h as se,i as ce,k as le,l as ue,m as de,n as fe,o as pe,p as me,q as he,r as ge,s as _e,t as ve,u as ye,v as be,w as xe,x as Se,y as Ce,z as we}from"./devices-DlZLRzI0.js";import{t as b}from"./main-CT2e6L2U.js";var Te=`#0b0b0c`,Ee=30,De=`
uniform vec2 uCenter;
uniform float uAspect;
uniform vec3 uBase;
uniform vec3 uLift;
uniform vec3 uGlow;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 q = (vUv - uCenter) * vec2(uAspect, 1.0);
  float d2 = dot(q, q);
  vec3 col = mix(uBase, uLift, exp(-d2 * 2.2));
  col += uGlow * (exp(-d2 * 5.5) * 0.20 + exp(-d2 * 1.4) * 0.05);
  float v = length((vUv - 0.5) * vec2(uAspect, 1.0));
  col *= mix(1.0, 0.7, smoothstep(0.35, 1.25, v));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 200.0;
}`,Oe=`
varying vec3 vP;
varying float vFace;
varying float vDepth;
void main() {
  vP = position;
  vFace = normal.z;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`,ke=`
uniform vec2 uSize;
uniform float uR;
uniform vec3 uA;
uniform vec3 uB;
uniform vec4 uS1;
uniform vec4 uS2;
uniform vec2 uSoft;
uniform float uBright;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vP;
varying float vFace;
varying float vDepth;
float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec3 col;
  float d = sdBox(vP.xy, uSize * 0.5, uR);
  if (vFace > 0.0) {
    vec2 q = vP.xy / uSize + 0.5;
    float g = length((q - vec2(0.24, 0.92)) * vec2(0.92, 1.0));
    col = mix(uA, uB, smoothstep(0.0, 1.12, g));
    float s1 = 1.0 - smoothstep(-uSoft.x, uSoft.x, sdBox(vP.xy - uS1.xy - vec2(0.02, -0.55) * uSoft.x, uS1.zw, 0.08));
    float s2 = 1.0 - smoothstep(-uSoft.y, uSoft.y, sdBox(vP.xy - uS2.xy - vec2(0.02, -0.55) * uSoft.y, uS2.zw, 0.08));
    col *= 1.0 - 0.5 * max(s1 * step(0.001, uS1.z), s2 * step(0.001, uS2.z));
    col += smoothstep(-0.014, 0.0, d) * 0.12;
  } else {
    col = uB * 0.62;
    col += smoothstep(-0.014, 0.0, d) * 0.06;
  }
  col *= uBright;
  col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`,Ae=`
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`,je=`
uniform sampler2D uTex;
uniform sampler2D uStatus;
uniform vec2 uSize;
uniform float uRadius;
uniform float uBarH;
uniform float uKind;
uniform float uView;
uniform float uA;
uniform float uB;
uniform float uPush;
uniform vec3 uBarA;
uniform vec3 uBarB;
uniform vec3 uInkA;
uniform vec3 uInkB;
uniform float uOn;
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
  float yc = clamp((yTop - uBarH) / (1.0 - uBarH), 0.0, 1.0);
  float edge = 1.0 - uPush;
  float onB = step(edge, vUv.x) * step(0.0001, uPush);
  vec3 ca = texture2D(uTex, vec2(min(vUv.x + uPush * 0.3, 1.0), uA + yc * uView)).rgb;
  vec3 cb = texture2D(uTex, vec2(max(vUv.x - edge, 0.0), uB + yc * uView)).rgb;
  float shade = 1.0 - uPush * (0.3 + 0.35 * exp(-(edge - vUv.x) * 9.0));
  vec3 page = mix(ca * shade, cb, onB);
  vec4 s = texture2D(uStatus, vec2(vUv.x, 1.0 - min(yTop / uBarH, 1.0)));
  vec3 bar = mix(uBarA * shade, uBarB, onB);
  vec3 ink = mix(uInkA, uInkB, onB);
  float inBar = 1.0 - step(uBarH, yTop);
  vec3 top = uKind < 0.5 ? mix(bar, ink, s.a) : s.rgb;
  vec3 col = mix(mix(vec3(0.012), page, uOn), top, inBar * (uKind < 0.5 ? uOn : 1.0));

  if (uKind < 0.5) {
    float iw = uSize.x * 0.315;
    float ih = uSize.x * 0.093;
    vec2 ic = vec2(0.0, uSize.y * 0.5 - uSize.x * 0.028 - ih * 0.5);
    float di = sdBox(p - ic, vec2(iw, ih) * 0.5, ih * 0.5);
    col = mix(vec3(0.0), col, smoothstep(-aa, aa, di));
    vec2 hc = vec2(0.0, -uSize.y * 0.5 + uSize.x * 0.03);
    float dh = sdBox(p - hc, vec2(uSize.x * 0.35, uSize.x * 0.014) * 0.5, uSize.x * 0.007);
    col = mix(ink, col, smoothstep(-aa, aa, dh));
  }

  float band = vUv.x * 0.55 + yTop * 0.45 + uSheen;
  col = col * uBright + exp(-pow((band - 0.5) / 0.15, 2.0)) * 0.05;
  col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
  gl_FragColor = vec4(col, mask);
  #include <colorspace_fragment>
}`,Me=`
uniform sampler2D uTex;
uniform float uBright;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying float vDepth;
void main() {
  float a = texture2D(uTex, vUv).a;
  float far = smoothstep(uFogNear, uFogFar, vDepth);
  gl_FragColor = vec4(vec3(1.0), a * uBright * mix(0.95, 0.34, far));
  #include <colorspace_fragment>
}`,Ne={land:{R:3,step:.98,pitch:.86,lift:.42,face:.9,D:7.8,fog:[7.2,14.5],slab:{w:2.62,h:1.66,r:.13},duo:{wide:{x:-.235,y:.045,z:.13,s:.735,ry:.02,rz:0},a:{x:.9,y:-.075,z:.36,s:.85,ry:-.13,rz:0}},phones:{a:{x:.4,y:-.02,z:.38,s:.95,ry:-.12,rz:-.05},b:{x:-.44,y:.02,z:.14,s:.86,ry:.1,rz:.065}}},port:{R:1.66,step:.92,pitch:1.3,lift:.3,face:.84,D:7.4,fog:[7,12.4],slab:{w:1.54,h:2.12,r:.13},duo:{a:{x:0,y:-.02,z:.32,s:1.1,ry:-.1,rz:0}},phones:{a:{x:.2,y:-.06,z:.36,s:1,ry:-.1,rz:-.045},b:{x:-.3,y:.08,z:.12,s:.88,ry:.1,rz:.06}}}},Pe=.055,Fe=.018,Ie=1.05,Le=1/Math.sqrt(Fe*Ie),Re=e=>Fe+1.032*Math.sin(Math.PI*e)**2,ze=2.3,Be=.75;function Ve(Ve,{works:x,lang:He,root:Ue=``,still:S=!1,onIndex:We,onReady:Ge}={}){let C=x.length,w=new ie({canvas:Ve,antialias:!0,alpha:!1,powerPreference:`high-performance`}),Ke=matchMedia(`(pointer: coarse)`).matches,T=Math.min(window.devicePixelRatio||1,Ke?2:1.6);w.setPixelRatio(T),w.toneMapping=7,w.setClearColor(Te,1);let E=Math.min(8,w.capabilities.getMaxAnisotropy()),D=new t,qe=new Ce(w);D.environment=qe.fromScene(new be,.04).texture,D.environmentIntensity=.85,qe.dispose();let O=new h(Te);D.fog=new le(O,7,14);let k={uFogColor:{value:O},uFogNear:{value:7},uFogFar:{value:14}},Je=new r(`#ffffff`,1.4);Je.position.set(3,4,5);let Ye=new r(`#ffffff`,2.2);Ye.position.set(-4,-1,-3),D.add(Je,Ye);let A=new a(Ee,1,.05,60),j=new g({vertexShader:ve,fragmentShader:De,depthTest:!1,depthWrite:!1,uniforms:{uCenter:{value:new u(.5,.5)},uAspect:{value:1},uBase:{value:O},uLift:{value:new h(`#1c1b20`)},uGlow:{value:new h(x[0].glow)}}}),M=new f(new c(2,2),j);M.frustumCulled=!1,M.renderOrder=-10,D.add(M);let N=new e;D.add(N);let Xe=new m({color:328966,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.05}),Ze=new m({color:0x9a99a0,roughness:.26,metalness:1}),Qe=new m({color:1447448,roughness:.4,metalness:.2}),$e=new m({color:3815999,roughness:.35,metalness:.9}),et=ye(`phone`),tt=ye(`browser`),nt=ae(),rt={};for(let e of[`phone`,`browser`]){let t=v[e];rt[e]=new c(t.w-2*t.inset,t.h-2*t.inset)}let P={};for(let e of[`land`,`port`]){let{w:t,h:n,r}=Ne[e].slab,i=.008,a=new ee(oe(t-2*i,n-2*i,r-i),{depth:Pe,bevelEnabled:!0,bevelThickness:i,bevelSize:i,bevelSegments:3,curveSegments:20});a.translate(0,0,-.0275),P[e]=a}let it=ue(`phone`,1024),F=new n(it);F.anisotropy=E;let I=new i(new Uint8Array([12,12,13,255]),1,1);I.colorSpace=we,I.needsUpdate=!0;function at(e,t){let n=v[e],r={uTex:{value:I},uStatus:{value:t},uSize:{value:new u(n.w-2*n.inset,n.h-2*n.inset)},uRadius:{value:Math.max(.004,n.r-n.inset)},uBarH:{value:n.barH},uKind:{value:+(e===`browser`)},uView:{value:1},uA:{value:0},uB:{value:0},uPush:{value:0},uBarA:{value:new h},uBarB:{value:new h},uInkA:{value:new h},uInkB:{value:new h},uOn:{value:0},uBright:{value:1},uSheen:{value:0},...k},i=new f(rt[e],new g({uniforms:r,vertexShader:Ae,fragmentShader:je,transparent:!0}));return i.position.z=n.depth/2+n.bevel+.0015,{mesh:i,u:r}}function ot(){let t=new e;t.add(new f(et,[Xe,Ze])),fe.forEach(([e,n],r)=>{let i=new f(nt[r],Ze);i.position.set(e*(v.phone.w/2+.0015),n*v.phone.h,0),t.add(i)});let n=at(`phone`,F);return t.add(n.mesh),{group:t,u:n.u,kind:`phone`}}function st(t){let r=new e;r.add(new f(tt,[Qe,$e]));let i=ue(`browser`,1600),a=new n(i);a.colorSpace=we,a.anisotropy=E;let o=at(`browser`,a);return r.add(o.mesh),{group:r,u:o.u,kind:`browser`,redraw:()=>{de(i,t),a.needsUpdate=!0}}}function ct(){let e=document.createElement(`canvas`);e.width=1024,e.height=256;let t=new n(e);t.anisotropy=E;let r=new f(new c(1,.25),new g({uniforms:{uTex:{value:t},uBright:{value:1},...k},vertexShader:Ae,fragmentShader:Me,transparent:!0,depthWrite:!1}));return r.rotation.y=Math.PI,r.position.z=-.0395,{mesh:r,draw(n){let r=e.getContext(`2d`);r.clearRect(0,0,1024,256);let i=190;r.font=`600 ${i}px ${_}`;let a=r.measureText(n).width;a>980&&(i=Math.floor(i*980/a)),r.font=`600 ${i}px ${_}`,r.fillStyle=`#fff`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(n,512,134),t.needsUpdate=!0}}}let L=x.map((t,n)=>{let r=new e,i=new m({color:new h(t.slab[0]).lerp(new h(t.slab[1]),.35),roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.12}),a={uSize:{value:new u(1,1)},uR:{value:.1},uA:{value:new h(t.slab[0])},uB:{value:new h(t.slab[1])},uS1:{value:new l},uS2:{value:new l},uSoft:{value:new u(.1,.1)},uBright:{value:1},...k},o=new f(P.land,[new g({uniforms:a,vertexShader:Oe,fragmentShader:ke}),i]);o.userData.index=n,r.add(o);let s=ct();r.add(s.mesh);let c=ot();r.add(c.group);let d=null,p=null;return t.look===`phones`?(d=ot(),r.add(d.group)):(p=st(t.shown||t.url),r.add(p.group)),N.add(r),{w:t,i:n,group:r,slab:o,su:a,label:s,a:c,b:d,wide:p,d:n,play:0,glow:new h(t.glow),hover:0,hoverTo:0}}),lt=()=>{me(it),F.needsUpdate=!0,L.forEach(e=>{e.wide&&e.wide.redraw(),e.label.draw(b(e.w,R).name)})},R=He;lt(),document.fonts&&document.fonts.load&&Promise.all([document.fonts.load(`600 40px ${_}`,`Оборот Oborot 9:41`),document.fonts.load(`500 40px ${_}`)]).then(lt,()=>{});let z=new f(new ne,new p({color:`#ffffff`,transparent:!0,opacity:.2}));N.add(z);function ut(e){let t=[];for(let n=-C/2-1;n<=C/2+1.001;n+=.1)t.push(new he(Math.sin(n*e.step)*(e.R-.1),-n*e.pitch,Math.cos(n*e.step)*(e.R-.1)-e.R));z.geometry.dispose(),z.geometry=new o(new xe(t),420,.007,6,!1)}let B=new f(new c(6.4,6.4),new g({vertexShader:_e,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:new h(x[0].glow)},uI:{value:.22}}}));B.position.z=-.6,B.renderOrder=-5,D.add(B);let dt=Ke?60:120,V=new Float32Array(dt*3),ft=new Float32Array(dt);for(let e=0;e<dt;e++)V[e*3]=(Math.random()-.5)*9,V[e*3+1]=(Math.random()-.5)*4.8,V[e*3+2]=-5+Math.random()*7.4,ft[e]=Math.random();let pt=new ne;pt.setAttribute(`position`,new Se(V,3)),pt.setAttribute(`aSeed`,new Se(ft,1));let mt={uTime:{value:0},uPx:{value:T},uI:{value:.8}},ht=new d(pt,new g({uniforms:mt,vertexShader:ce,fragmentShader:ge,transparent:!0,depthWrite:!1,blending:2}));ht.frustumCulled=!1,D.add(ht);let H=null,U=``,gt=(e,t)=>{e.t=t,e.group.visible=!!t,t&&e.group.scale.setScalar(t.s)},_t=e=>{let t=v[e.kind];return e.t?[e.t.x,e.t.y,t.w*e.t.s/2,t.h*e.t.s/2]:[0,0,0,0]};function vt(e){e!==U&&(U=e,H=Ne[e],k.uFogNear.value=H.fog[0],k.uFogFar.value=H.fog[1],D.fog.near=H.fog[0],D.fog.far=H.fog[1],ut(H),L.forEach(t=>{let n=H[t.w.look];t.slab.geometry=P[e],t.su.uSize.value.set(H.slab.w,H.slab.h),t.su.uR.value=H.slab.r,gt(t.a,n.a),t.b&&gt(t.b,n.b),t.wide&&gt(t.wide,n.wide);let r=t.b||t.wide;t.su.uS1.value.set(..._t(t.a)),t.su.uS2.value.set(...r?_t(r):[0,0,0,0]),t.su.uSoft.value.set(.05+t.a.t.z*.42,r&&r.t?.05+r.t.z*.42:.1);let i=H.slab.w*(e===`land`?.8:.86);t.label.mesh.scale.set(i,i,1)}))}let yt=new Map,W=[],bt=0,xt=!1,St=!0;async function Ct(e){let t=await fetch(e);if(!t.ok)throw Error(`${t.status} ${e}`);let n=await t.blob(),r;if(window.createImageBitmap){if(r=await createImageBitmap(n),Ke&&r.width>500)try{let e=await createImageBitmap(r,{resizeWidth:480,resizeHeight:Math.round(r.height*480/r.width),resizeQuality:`high`});r.close(),r=e}catch{}}else r=new Image,r.src=URL.createObjectURL(n),await r.decode();let i=new s(r);return i.flipY=!1,i.colorSpace=we,i.anisotropy=E,i.needsUpdate=!0,i.userData={ratio:r.width/r.height},w.initTexture(i),i}function wt(e,t,n){let r=yt.get(n);if(!r||(t===`wide`?e.wideUrl:e.phoneUrl)!==n)return;let i=t===`wide`?e.w.wide:e.w.phone;(t===`wide`?[e.wide]:[e.a,e.b]).forEach(e=>{if(!e)return;let t=v[e.kind],n=t.w-2*t.inset,a=(t.h-2*t.inset)*(1-t.barH);e.u.uTex.value=r,e.u.uView.value=i.frames?1/b(i.frames,R):Math.min(1,a/n*r.userData.ratio),e.on=1})}function Tt(){for(;bt<2&&W.length;){W.sort((e,t)=>Math.abs(e.it.d)-Math.abs(t.it.d));let e=W.shift();yt.has(e.url)?wt(e.it,e.slot,e.url):(bt+=1,Ct(e.url).then(t=>{yt.set(e.url,t),wt(e.it,e.slot,e.url)},()=>{}).then(()=>{--bt,St&&(St=!1,Ge&&Ge()),Tt()}))}}function Et(){xt=!0,L.forEach(e=>{let t=H[e.w.look],n=Ue+b(e.w.phone.src,R);if(e.phoneUrl!==n&&(e.phoneUrl=n,W.push({it:e,slot:`phone`,url:n})),e.wide&&t.wide){let t=Ue+b(e.w.wide.src,R);e.wideUrl!==t&&(e.wideUrl=t,W.push({it:e,slot:`wide`,url:t}))}}),Tt()}let G={phase:0,vel:0,target:null,auto:!S,drag:!1,rest:0,linger:1.2,pace:1},K={p:+!!S},q=0,Dt=e=>((e+C/2)%C+C)%C-C/2,Ot=e=>(e%C+C)%C;function kt(e){if(!G.drag){if(G.target!==null){let t=2*Math.sqrt(34);for(let n=0;n<4;n++)G.vel+=(34*(G.target-G.phase)-t*G.vel)*(e/4),G.phase+=G.vel*(e/4);Math.abs(G.target-G.phase)<6e-4&&Math.abs(G.vel)<.004&&(G.phase=G.target,G.vel=0,G.target=null,G.rest=G.linger)}else G.rest>0?(G.rest-=e,G.vel=0):G.auto?(G.vel=Re(G.phase-Math.floor(G.phase))*G.pace,G.phase+=G.vel*e):G.vel=0}}let At=()=>G.target===null?G.phase:G.target;function jt(e,t=S){t||S?(G.phase=e,G.vel=0,G.target=null):G.target=e,G.rest=0}function Mt(){let e=G.phase-Math.round(G.phase);return y(Math.atan(Math.sqrt(Ie/Fe)*Math.tan(Math.PI*Math.max(-.4999,Math.min(.4999,e))))/Math.PI+.5)}let J=1,Y=1,X={cx:.5,cy:.5,s:100},Z={x:0,y:0,sx:0,sy:0},Nt=new h(x[0].glow),Q={last:0,t:0},$=0,Pt=0;function Ft(e,t,n){let r=e.w,i=r.phone;t>.5&&!S?e.play+=n*t:t<.02&&e.play>0&&(e.play=0);let a=(e,t,n)=>{let r=i.bars[t]||i.bars[0],a=i.bars[n]||i.bars[0];(e.fa!==t||e.fb!==n)&&(e.fa=t,e.fb=n,e.uBarA.value.set(r[0]),e.uInkA.value.set(r[1]),e.uBarB.value.set(a[0]),e.uInkB.value.set(a[1]))};if(i.scroll){let t=Math.max(0,e.play-.9)/13,n=.5-.5*Math.cos(Math.min(t,1)*Math.PI);e.a.u.uA.value=(1-e.a.u.uView.value)*n,a(e.a.u,0,0)}else{let t=b(i.frames,R),n=3.05,r=Math.floor(e.play/n),o=e.play-r*n,s=t>1?re(y((o-ze)/Be)):0;[e.a,e.b].forEach((e,n)=>{if(!e)return;let i=(r+n)%t,o=(r+1+n)%t;e.u.uA.value=i/t,e.u.uB.value=o/t,e.u.uPush.value=s,a(e.u,i,o)})}if(e.wide&&r.wide.scroll){let t=Math.max(0,e.play-.9)/13;e.wide.u.uA.value=(1-e.wide.u.uView.value)*(.5-.5*Math.cos(Math.min(t,1)*Math.PI))}}function It(e){let t=Q.t;Z.sx+=(Z.x-Z.sx)*.06,Z.sy+=(Z.y-Z.sy)*.06;let n=Math.max(-1,Math.min(1,G.vel*.55));N.rotation.z=-n*.03,N.rotation.x=Z.sy*.025,N.rotation.y=Z.sx*.05,L.forEach(n=>{let r=Dt(n.i-G.phase);n.d=r;let i=Math.abs(r),a=re(y(1-i)),o=re(y(K.p*1.9-i*.16));if(n.group.visible=i<C/2-.15&&o>.001,!n.group.visible)return;n.hover+=(n.hoverTo-n.hover)*.12;let s=r*H.step+(1-o)*1.5,c=H.R*(1+(1-o)*.7),l=H.lift*a+n.hover*.12;n.group.position.set(Math.sin(s)*(c+l),-r*H.pitch-(1-o)*2.4,Math.cos(s)*(c+l)-H.R),n.group.rotation.set(Z.sy*.07*a,s*H.face+Z.sx*.13*a+(S?0:Math.sin(t*.5+n.i)*.012*a),0);let u=se(se(.42,.62,y(2-i)),1,a)*(1+n.hover*.35)*o;n.su.uBright.value=u,n.label.mesh.material.uniforms.uBright.value=.9*o,[n.a,n.b,n.wide].forEach((r,i)=>{if(!r||!r.t)return;let o=r.t,c=.1*a*(i===0?1:.5),l=S?0:Math.sin(t*.9+n.i*1.3+i*1.7)*.011*a;r.group.position.set(o.x+Z.sx*.03*a*(i===0?1:.4),o.y+l,Pe/2+o.z+c),r.group.rotation.set(0,o.ry*(.5+a*.5),o.rz),r.u.uOn.value+=((r.on||0)-r.u.uOn.value)*Math.min(1,e*5+ +!!S),r.u.uBright.value=u,r.u.uSheen.value=Math.sin(s)*.5+Z.sx*.08-.12}),Ft(n,a,e)});let r=L[Ot(Math.round(G.phase))];Nt.lerp(r.glow,Math.min(1,e*3.2+ +!!S)),j.uniforms.uGlow.value.copy(Nt),B.material.uniforms.uColor.value.copy(Nt),B.material.uniforms.uI.value=.2*K.p,z.material.opacity=.22*y(K.p*1.4-.4),mt.uTime.value=S?0:t,A.position.set(Z.sx*.1,-Z.sy*.06,H.D),A.lookAt(0,0,0),A.aspect=J/Y,A.zoom=X.s*2*H.D*Math.tan(Ee*Math.PI/360)/Y,A.setViewOffset(J,Y,J/2-X.cx,Y/2-X.cy,J,Y),A.updateProjectionMatrix(),j.uniforms.uAspect.value=J/Y,j.uniforms.uCenter.value.set(X.cx/J,1-X.cy/Y),w.render(D,A)}function Lt(e=performance.now()){let t=Q.last?(e-Q.last)/1e3:.016;Q.last=e;let n=Math.min(.05,Math.max(.001,t));Q.t+=n,kt(n);let r=Ot(Math.round(G.phase));r!==q&&(q=r,We&&We(q)),It(n),Pt+=1,t<.25&&($+=+(t>.03)),Pt>=90&&($>50&&T>1&&(T=Math.max(1,T*.8),w.setPixelRatio(T),w.setSize(J,Y,!1),mt.uPx.value=T),Pt=0,$=0)}let Rt=new te,zt=new u;function Bt(e,t){zt.set(e/J*2-1,1-t/Y*2),A.updateMatrixWorld(),Rt.setFromCamera(zt,A);let n=Rt.intersectObjects(L.filter(e=>e.group.visible&&Math.abs(e.d)<2.6).map(e=>e.slab),!1)[0];return n?n.object.userData.index:-1}return vt(`land`),{M:G,N:C,aim:At,intro:K,secPerWork:Le,get index(){return q},get wide(){return U===`land`},get slab(){return H.slab},tick:Lt,render:()=>It(.016),progress:Mt,pick:Bt,load:Et,resize(e,t,n){J=Math.max(1,e),Y=Math.max(1,t),w.setSize(J,Y,!1);let r=n!==U;vt(n),r&&xt&&Et()},setView(e){Object.assign(X,e)},view:X,pointer(e,t){Z.x=e,Z.y=t},hover(e){L.forEach(t=>{t.hoverTo=+(t.i===e&&Math.abs(t.d)>.5)})},go(e,t=!1){let n=Math.round(At());jt(n+Dt(e-Ot(n)),t)},nudge(e){jt(Math.round(At())+e)},settle(e=G.phase,t=e){let n=Math.round(e);e-t>.1&&(n=Math.max(n,Math.floor(t+.15)+1)),e-t<-.1&&(n=Math.min(n,Math.ceil(t-.15)-1)),jt(n)},setLang(e){R=e,lt(),xt&&Et()},wake(){Q.last=0},solo(e){G.auto=!1,G.target=null,G.phase=e,G.vel=0,K.p=1,L.forEach(t=>{t.i===e?N.add(t.group):N.remove(t.group)}),z.visible=ht.visible=B.visible=!1,L[e].slab.geometry=new c(3.6,2.28),L[e].slab.material=L[e].slab.material[0]||L[e].slab.material,L[e].su.uSize.value.set(3.6,2.28),L[e].play=0,[L[e].a,L[e].b,L[e].wide].forEach(e=>{e&&(e.u.uOn.value=e.on||0)})},ready:e=>[L[e].a,L[e].b,L[e].wide].every(e=>!e||!e.t||e.on)}}export{Ve as createGallery};
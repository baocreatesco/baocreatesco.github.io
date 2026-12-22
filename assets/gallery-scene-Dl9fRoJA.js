import{A as e,B as t,C as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N as p,O as ee,P as m,R as te,S as ne,T as h,V as g,_ as re,a as _,b as ie,c as v,d as ae,f as y,g as oe,h as se,i as ce,k as le,l as ue,m as de,n as fe,o as pe,p as me,q as he,r as ge,s as _e,t as ve,u as ye,v as be,w as xe,x as Se,y as Ce,z as we}from"./devices-DlZLRzI0.js";import{t as b}from"./main-CKu_g4iJ.js";var Te=`#0b0b0c`,Ee=30,De=`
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
}`,Ne={land:{R:3,step:.98,pitch:.86,lift:.42,face:.9,D:7.8,fog:[7.2,14.5],slab:{w:2.62,h:1.66,r:.13},duo:{wide:{x:-.235,y:.045,z:.13,s:.735,ry:.02,rz:0},a:{x:.9,y:-.075,z:.36,s:.85,ry:-.13,rz:0}},phones:{a:{x:.4,y:-.02,z:.38,s:.95,ry:-.12,rz:-.05},b:{x:-.44,y:.02,z:.14,s:.86,ry:.1,rz:.065}}},port:{R:1.66,step:.92,pitch:1.3,lift:.3,face:.84,D:7.4,fog:[7,12.4],slab:{w:1.54,h:2.12,r:.13},duo:{a:{x:0,y:-.02,z:.32,s:1.1,ry:-.1,rz:0}},phones:{a:{x:.2,y:-.06,z:.36,s:1,ry:-.1,rz:-.045},b:{x:-.3,y:.08,z:.12,s:.88,ry:.1,rz:.06}}}},Pe=.055,Fe=.018,Ie=1.05,Le=1/Math.sqrt(Fe*Ie),Re=e=>Fe+1.032*Math.sin(Math.PI*e)**2,ze=2.3,Be=.75;function Ve(Ve,{works:x,lang:He,root:Ue=``,still:S=!1,onIndex:We,onReady:Ge}={}){let C=x.length,w=new ie({canvas:Ve,antialias:!0,alpha:!1,powerPreference:`high-performance`}),Ke=matchMedia(`(pointer: coarse)`).matches,T=Math.min(window.devicePixelRatio||1,Ke?2:1.6);w.setPixelRatio(T),w.toneMapping=7,w.setClearColor(Te,1);let E=Math.min(8,w.capabilities.getMaxAnisotropy()),D=new t,qe=new Ce(w);D.environment=qe.fromScene(new be,.04).texture,D.environmentIntensity=.85,qe.dispose();let Je=new h(Te);D.fog=new le(Je,7,14);let O={uFogColor:{value:Je},uFogNear:{value:7},uFogFar:{value:14}},Ye=new r(`#ffffff`,1.4);Ye.position.set(3,4,5);let Xe=new r(`#ffffff`,2.2);Xe.position.set(-4,-1,-3),D.add(Ye,Xe);let k=new a(Ee,1,.05,60),Ze=new g({vertexShader:ve,fragmentShader:De,depthTest:!1,depthWrite:!1,uniforms:{uCenter:{value:new u(.5,.5)},uAspect:{value:1},uBase:{value:Je},uLift:{value:new h(`#1c1b20`)},uGlow:{value:new h(x[0].glow)}}}),Qe=new f(new c(2,2),Ze);Qe.frustumCulled=!1,Qe.renderOrder=-10,D.add(Qe);let A=new e;D.add(A);let $e=new m({color:328966,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.05}),et=new m({color:0x9a99a0,roughness:.26,metalness:1}),tt=new m({color:1447448,roughness:.4,metalness:.2}),nt=new m({color:3815999,roughness:.35,metalness:.9}),rt=ye(`phone`),it=ye(`browser`),at=ae(),ot={};for(let e of[`phone`,`browser`]){let t=v[e];ot[e]=new c(t.w-2*t.inset,t.h-2*t.inset)}let st={};for(let e of[`land`,`port`]){let{w:t,h:n,r}=Ne[e].slab,i=.008,a=new ee(oe(t-2*i,n-2*i,r-i),{depth:Pe,bevelEnabled:!0,bevelThickness:i,bevelSize:i,bevelSegments:3,curveSegments:20});a.translate(0,0,-.0275),st[e]=a}let ct=ue(`phone`,1024),lt=new n(ct);lt.anisotropy=E;let j=new i(new Uint8Array([12,12,13,255]),1,1);j.colorSpace=we,j.needsUpdate=!0;function ut(e,t){let n=v[e],r={uTex:{value:j},uStatus:{value:t},uSize:{value:new u(n.w-2*n.inset,n.h-2*n.inset)},uRadius:{value:Math.max(.004,n.r-n.inset)},uBarH:{value:n.barH},uKind:{value:+(e===`browser`)},uView:{value:1},uA:{value:0},uB:{value:0},uPush:{value:0},uBarA:{value:new h},uBarB:{value:new h},uInkA:{value:new h},uInkB:{value:new h},uOn:{value:0},uBright:{value:1},uSheen:{value:0},...O},i=new f(ot[e],new g({uniforms:r,vertexShader:Ae,fragmentShader:je,transparent:!0}));return i.position.z=n.depth/2+n.bevel+.0015,{mesh:i,u:r}}function dt(){let t=new e;t.add(new f(rt,[$e,et])),fe.forEach(([e,n],r)=>{let i=new f(at[r],et);i.position.set(e*(v.phone.w/2+.0015),n*v.phone.h,0),t.add(i)});let n=ut(`phone`,lt);return t.add(n.mesh),{group:t,u:n.u,kind:`phone`}}function ft(t){let r=new e;r.add(new f(it,[tt,nt]));let i=ue(`browser`,1600),a=new n(i);a.colorSpace=we,a.anisotropy=E;let o=ut(`browser`,a);return r.add(o.mesh),{group:r,u:o.u,kind:`browser`,redraw:()=>{de(i,t),a.needsUpdate=!0}}}function pt(){let e=document.createElement(`canvas`);e.width=1024,e.height=256;let t=new n(e);t.anisotropy=E;let r=new f(new c(1,.25),new g({uniforms:{uTex:{value:t},uBright:{value:1},...O},vertexShader:Ae,fragmentShader:Me,transparent:!0,depthWrite:!1}));return r.rotation.y=Math.PI,r.position.z=-.0395,{mesh:r,draw(n){let r=e.getContext(`2d`);r.clearRect(0,0,1024,256);let i=190;r.font=`600 ${i}px ${_}`;let a=r.measureText(n).width;a>980&&(i=Math.floor(i*980/a)),r.font=`600 ${i}px ${_}`,r.fillStyle=`#fff`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(n,512,134),t.needsUpdate=!0}}}let M=x.map((t,n)=>{let r=new e,i=new m({color:new h(t.slab[0]).lerp(new h(t.slab[1]),.35),roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.12}),a={uSize:{value:new u(1,1)},uR:{value:.1},uA:{value:new h(t.slab[0])},uB:{value:new h(t.slab[1])},uS1:{value:new l},uS2:{value:new l},uSoft:{value:new u(.1,.1)},uBright:{value:1},...O},o=new f(st.land,[new g({uniforms:a,vertexShader:Oe,fragmentShader:ke}),i]);o.userData.index=n,r.add(o);let s=pt();r.add(s.mesh);let c=dt();r.add(c.group);let d=null,p=null;return t.look===`phones`?(d=dt(),r.add(d.group)):(p=ft(t.shown||t.url),r.add(p.group)),A.add(r),{w:t,i:n,group:r,slab:o,su:a,label:s,a:c,b:d,wide:p,d:n,play:0,glow:new h(t.glow),hover:0,hoverTo:0}}),mt=()=>{me(ct),lt.needsUpdate=!0,M.forEach(e=>{e.wide&&e.wide.redraw(),e.label.draw(b(e.w,N).name)})},N=He;mt(),document.fonts&&document.fonts.load&&Promise.all([document.fonts.load(`600 40px ${_}`,`Оборот Oborot 9:41`),document.fonts.load(`500 40px ${_}`)]).then(mt,()=>{});let P=new f(new ne,new p({color:`#ffffff`,transparent:!0,opacity:.2}));A.add(P);function ht(e){let t=[];for(let n=-C/2-1;n<=C/2+1.001;n+=.1)t.push(new he(Math.sin(n*e.step)*(e.R-.1),-n*e.pitch,Math.cos(n*e.step)*(e.R-.1)-e.R));P.geometry.dispose(),P.geometry=new o(new xe(t),420,.007,6,!1)}let F=new f(new c(6.4,6.4),new g({vertexShader:_e,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:new h(x[0].glow)},uI:{value:.22}}}));F.position.z=-.6,F.renderOrder=-5,D.add(F);let gt=Ke?60:120,_t=new Float32Array(gt*3),vt=new Float32Array(gt);for(let e=0;e<gt;e++)_t[e*3]=(Math.random()-.5)*9,_t[e*3+1]=(Math.random()-.5)*4.8,_t[e*3+2]=-5+Math.random()*7.4,vt[e]=Math.random();let yt=new ne;yt.setAttribute(`position`,new Se(_t,3)),yt.setAttribute(`aSeed`,new Se(vt,1));let bt={uTime:{value:0},uPx:{value:T},uI:{value:.8}},xt=new d(yt,new g({uniforms:bt,vertexShader:ce,fragmentShader:ge,transparent:!0,depthWrite:!1,blending:2}));xt.frustumCulled=!1,D.add(xt);let I=null,L=``,St=(e,t)=>{e.t=t,e.group.visible=!!t,t&&e.group.scale.setScalar(t.s)},Ct=e=>{let t=v[e.kind];return e.t?[e.t.x,e.t.y,t.w*e.t.s/2,t.h*e.t.s/2]:[0,0,0,0]};function wt(e){e!==L&&(L=e,I=Ne[e],O.uFogNear.value=I.fog[0],O.uFogFar.value=I.fog[1],D.fog.near=I.fog[0],D.fog.far=I.fog[1],ht(I),M.forEach(t=>{let n=I[t.w.look];t.slab.geometry=st[e],t.su.uSize.value.set(I.slab.w,I.slab.h),t.su.uR.value=I.slab.r,St(t.a,n.a),t.b&&St(t.b,n.b),t.wide&&St(t.wide,n.wide);let r=t.b||t.wide;t.su.uS1.value.set(...Ct(t.a)),t.su.uS2.value.set(...r?Ct(r):[0,0,0,0]),t.su.uSoft.value.set(.05+t.a.t.z*.42,r&&r.t?.05+r.t.z*.42:.1);let i=I.slab.w*(e===`land`?.8:.86);t.label.mesh.scale.set(i,i,1)}))}let R=new Map,z=[],Tt=new Set,Et=new Set,Dt=!!(navigator.connection&&navigator.connection.saveData),B=0,V=!1,Ot=!0;async function kt(e){Et.add(e);let t=await fetch(e);if(!t.ok)throw Error(`${t.status} ${e}`);let n=await t.blob(),r;if(window.createImageBitmap){if(r=await createImageBitmap(n),Ke&&r.width>500)try{let e=await createImageBitmap(r,{resizeWidth:480,resizeHeight:Math.round(r.height*480/r.width),resizeQuality:`high`});r.close(),r=e}catch{}}else r=new Image,r.src=URL.createObjectURL(n),await r.decode();let i=new s(r);return i.flipY=!1,i.colorSpace=we,i.anisotropy=E,i.needsUpdate=!0,i.userData={ratio:r.width/r.height},w.initTexture(i),i}let At=({it:e,slot:t,url:n})=>(t===`wide`?e.wideUrl:e.phoneUrl)===n;function jt(e){let{it:t,slot:n,url:r}=e,i=R.get(r);if(!i||!At(e))return;let a=n===`wide`?t.w.wide:t.w.phone;(n===`wide`?[t.wide]:[t.a,t.b]).forEach(e=>{if(!e)return;let t=v[e.kind],n=t.w-2*t.inset,r=(t.h-2*t.inset)*(1-t.barH);e.u.uTex.value=i,e.u.uView.value=a.frames?1/b(a.frames,N):Math.min(1,r/n*i.userData.ratio),e.on=1})}let Mt=e=>Math.min(Math.abs(K(e.i-U.phase)),Math.abs(K(e.i-q())));function Nt(e){e.phoneUrl=null,e.wideUrl=null,[e.a,e.b,e.wide].forEach(e=>{e&&(e.on=0,e.u.uOn.value=0,e.u.uTex.value=j)})}function Pt(){let e=new Set;M.forEach(t=>[t.a,t.b,t.wide].forEach(t=>{t&&e.add(t.u.uTex.value)})),R.forEach((t,n)=>{e.has(t)||(R.delete(n),t.dispose(),t.image.close?t.image.close():URL.revokeObjectURL(t.image.src))})}function Ft(){for(z.sort((e,t)=>Mt(e.it)-Mt(t.it));B<2&&z.length;){let e=z.shift();At(e)&&!Tt.has(e.url)&&(R.has(e.url)?jt(e):(B+=1,Tt.add(e.url),kt(e.url).then(t=>{R.set(e.url,t),jt(e),Pt()},()=>{At(e)&&(e.it[e.slot===`wide`?`wideUrl`:`phoneUrl`]=null)}).then(()=>{Tt.delete(e.url),--B,Ot&&(Ot=!1,Ge&&Ge()),Ft()})))}B||Lt()}let It=e=>({phone:Ue+b(e.w.phone.src,N),wide:e.wide&&I[e.w.look].wide?Ue+b(e.w.wide.src,N):null});function Lt(){if(Dt)return;let e=M.flatMap(e=>Object.values(It(e))).find(e=>e&&!Et.has(e));e&&(Et.add(e),B+=1,fetch(e,{priority:`low`}).then(e=>e.arrayBuffer()).catch(()=>{}).then(()=>{--B,Ft()}))}function H(){V=!0,M.forEach(e=>{let t=Mt(e);if(t>4.6&&(e.phoneUrl||e.wideUrl)&&Nt(e),t>3.6)return;let{phone:n,wide:r}=It(e);e.phoneUrl!==n&&(e.phoneUrl=n,z.push({it:e,slot:`phone`,url:n})),r&&e.wideUrl!==r&&(e.wideUrl=r,z.push({it:e,slot:`wide`,url:r}))}),Pt(),Ft()}let U={phase:0,vel:0,target:null,auto:!S,drag:!1,rest:0,linger:1.2,pace:1},W={p:+!!S},G=0,Rt=0,K=e=>((e+C/2)%C+C)%C-C/2,zt=e=>(e%C+C)%C;function Bt(e){if(!U.drag){if(U.target!==null){let t=2*Math.sqrt(34);for(let n=0;n<4;n++)U.vel+=(34*(U.target-U.phase)-t*U.vel)*(e/4),U.phase+=U.vel*(e/4);Math.abs(U.target-U.phase)<6e-4&&Math.abs(U.vel)<.004&&(U.phase=U.target,U.vel=0,U.target=null,U.rest=U.linger)}else U.rest>0?(U.rest-=e,U.vel=0):U.auto?(U.vel=Re(U.phase-Math.floor(U.phase))*U.pace,U.phase+=U.vel*e):U.vel=0}}let q=()=>U.target===null?U.phase:U.target;function Vt(e,t=S){t||S?(U.phase=e,U.vel=0,U.target=null):U.target=e,U.rest=0,V&&H()}function Ht(){let e=U.phase-Math.round(U.phase);return y(Math.atan(Math.sqrt(Ie/Fe)*Math.tan(Math.PI*Math.max(-.4999,Math.min(.4999,e))))/Math.PI+.5)}let J=1,Y=1,X={cx:.5,cy:.5,s:100,k:1},Z={x:0,y:0,sx:0,sy:0},Ut=new h(x[0].glow),Q={last:0,t:0};function Wt(e,t,n){let r=e.w,i=r.phone;t>.5&&!S?e.play+=n*t:t<.02&&e.play>0&&(e.play=0);let a=(e,t,n)=>{let r=i.bars[t]||i.bars[0],a=i.bars[n]||i.bars[0];(e.fa!==t||e.fb!==n)&&(e.fa=t,e.fb=n,e.uBarA.value.set(r[0]),e.uInkA.value.set(r[1]),e.uBarB.value.set(a[0]),e.uInkB.value.set(a[1]))};if(i.scroll){let t=Math.max(0,e.play-.9)/13,n=.5-.5*Math.cos(Math.min(t,1)*Math.PI);e.a.u.uA.value=(1-e.a.u.uView.value)*n,a(e.a.u,0,0)}else{let t=b(i.frames,N),n=3.05,r=Math.floor(e.play/n),o=e.play-r*n,s=t>1?re(y((o-ze)/Be)):0;[e.a,e.b].forEach((e,n)=>{if(!e)return;let i=(r+n)%t,o=(r+1+n)%t;e.u.uA.value=i/t,e.u.uB.value=o/t,e.u.uPush.value=s,a(e.u,i,o)})}if(e.wide&&r.wide.scroll){let t=Math.max(0,e.play-.9)/13;e.wide.u.uA.value=(1-e.wide.u.uView.value)*(.5-.5*Math.cos(Math.min(t,1)*Math.PI))}}function Gt(e){let t=Q.t;Z.sx+=(Z.x-Z.sx)*.06,Z.sy+=(Z.y-Z.sy)*.06;let n=Math.max(-1,Math.min(1,U.vel*.55));A.rotation.z=-n*.03,A.rotation.x=Z.sy*.025,A.rotation.y=Z.sx*.05,M.forEach(n=>{let r=K(n.i-U.phase);n.d=r;let i=Math.abs(r),a=re(y(1-i)),o=re(y(W.p*1.9-i*.16));if(n.group.visible=i<C/2-.15&&o>.001,!n.group.visible)return;n.hover+=(n.hoverTo-n.hover)*.12;let s=r*I.step+(1-o)*1.5,c=I.R*(1+(1-o)*.7),l=I.lift*a+n.hover*.12;n.group.position.set(Math.sin(s)*(c+l),-r*I.pitch*X.k-(1-o)*2.4,Math.cos(s)*(c+l)-I.R),n.group.rotation.set(Z.sy*.07*a,s*I.face+Z.sx*.13*a+(S?0:Math.sin(t*.5+n.i)*.012*a),0);let u=se(se(.42,.62,y(2-i)),1,a)*(1+n.hover*.35)*o;n.su.uBright.value=u,n.label.mesh.material.uniforms.uBright.value=.9*o,[n.a,n.b,n.wide].forEach((r,i)=>{if(!r||!r.t)return;let o=r.t,c=.1*a*(i===0?1:.5),l=S?0:Math.sin(t*.9+n.i*1.3+i*1.7)*.011*a;r.group.position.set(o.x+Z.sx*.03*a*(i===0?1:.4),o.y+l,Pe/2+o.z+c),r.group.rotation.set(0,o.ry*(.5+a*.5),o.rz),r.u.uOn.value+=((r.on||0)-r.u.uOn.value)*Math.min(1,e*5+ +!!S),r.u.uBright.value=u,r.u.uSheen.value=Math.sin(s)*.5+Z.sx*.08-.12}),Wt(n,a,e)});let r=M[zt(Math.round(U.phase))];Ut.lerp(r.glow,Math.min(1,e*3.2+ +!!S)),Ze.uniforms.uGlow.value.copy(Ut),F.material.uniforms.uColor.value.copy(Ut),F.material.uniforms.uI.value=.2*W.p,P.scale.y=X.k,P.material.opacity=.22*y(W.p*1.4-.4),bt.uTime.value=S?0:t,k.position.set(Z.sx*.1,-Z.sy*.06,I.D),k.lookAt(0,0,0),k.aspect=J/Y,k.zoom=X.s*2*I.D*Math.tan(Ee*Math.PI/360)/Y,k.setViewOffset(J,Y,J/2-X.cx,Y/2-X.cy,J,Y),k.updateProjectionMatrix(),Ze.uniforms.uAspect.value=J/Y,Ze.uniforms.uCenter.value.set(X.cx/J,1-X.cy/Y),w.render(D,k)}let $={n:-5,sum:0,before:0,from:0,done:!1};function Kt(e){T=e,w.setPixelRatio(e),w.setSize(J,Y,!1),bt.uPx.value=e}function qt(e){if($.done||e>.25||($.n+=1,$.n>0&&($.sum+=e),$.n<($.from?40:90)))return;let t=$.sum/$.n;$.from?(t>$.before*.85&&(Kt($.from),$.done=!0),$.from=0):t>.028&&T>1&&($.before=t,$.from=T,Kt(Math.max(1,T*.64))),$.n=-5,$.sum=0}function Jt(e=performance.now()){let t=Q.last?(e-Q.last)/1e3:.016;Q.last=e;let n=Math.min(.05,Math.max(.001,t));Q.t+=n,Bt(n);let r=zt(Math.round(U.phase));r!==G&&(G=r,We&&We(G));let i=Math.floor(U.phase);i!==Rt&&(Rt=i,V&&H()),Gt(n),qt(t)}let Yt=new te,Xt=new u;function Zt(e,t){Xt.set(e/J*2-1,1-t/Y*2),k.updateMatrixWorld(),Yt.setFromCamera(Xt,k);let n=Yt.intersectObjects(M.filter(e=>e.group.visible&&Math.abs(e.d)<2.6).map(e=>e.slab),!1)[0];return n?n.object.userData.index:-1}return wt(`land`),{M:U,N:C,aim:q,intro:W,secPerWork:Le,get index(){return G},get wide(){return L===`land`},get slab(){return I.slab},tick:Jt,render:()=>Gt(.016),progress:Ht,pick:Zt,load:H,resize(e,t,n){J=Math.max(1,e),Y=Math.max(1,t),w.setSize(J,Y,!1);let r=n!==L;wt(n),r&&V&&H()},setView(e){Object.assign(X,e)},view:X,pointer(e,t){Z.x=e,Z.y=t},hover(e){M.forEach(t=>{t.hoverTo=+(t.i===e&&Math.abs(t.d)>.5)})},go(e,t=!1){let n=Math.round(q());Vt(n+K(e-zt(n)),t)},nudge(e){Vt(Math.round(q())+e)},settle(e=U.phase,t=e){let n=Math.round(e);e-t>.1&&(n=Math.max(n,Math.floor(t+.15)+1)),e-t<-.1&&(n=Math.min(n,Math.ceil(t-.15)-1)),Vt(n)},setLang(e){N=e,mt(),V&&H()},wake(){Q.last=0},solo(e){U.auto=!1,U.target=null,U.phase=e,U.vel=0,W.p=1,V&&H(),M.forEach(t=>{t.i===e?A.add(t.group):A.remove(t.group)}),P.visible=xt.visible=F.visible=!1,M[e].slab.geometry=new c(3.6,2.28),M[e].slab.material=M[e].slab.material[0]||M[e].slab.material,M[e].su.uSize.value.set(3.6,2.28),M[e].play=0,[M[e].a,M[e].b,M[e].wide].forEach(e=>{e&&(e.u.uOn.value=e.on||0)})},ready:e=>[M[e].a,M[e].b,M[e].wide].every(e=>!e||!e.t||e.on)}}export{Ve as createGallery};
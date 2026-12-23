// A bouquet you can turn: flower heads sit on a dome, each one is drawn from four photographed tilts.
(()=>{
const FL=window.FL,IM={},RAD=Math.PI/180,G=2.399963,A=[10,37,64,91];
const SPRAY={berries:1,gyp:1,euc:1,fern:1},LONG={lily:1,calla:1,callaw:1};
const load=k=>IM[k]||(IM[k]=new Promise(r=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#1d0a22';x.fillRect(0,0,c.width,c.height);IM[k].im=i;IM[k].sh=c;r()};i.onerror=r;i.src='assets/f/'+k+'.webp'}));
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
class Bouquet{
 constructor(cv,o={}){this.cv=cv;this.x=cv.getContext('2d');this.h=[];this.gone=[];this.phi=o.phi||0;this.vp=0;this.tau=o.tau||40;this.tt=this.tau;this.R=0;this.Rt=0;this.S=o.S||60;this.w=o.wrap?1:0;this.wt=this.w;this.vw=0;this.auto=o.auto??.14;this.paper=o.paper||['#dccbf0','#d9a94e'];this.rib=o.rib||'#8d63c4';this.max=26;this.id=0;this.pad=o.pad||1;this.box=o.box||(()=>[0,0,this.W,this.H]);this.size()}
 size(){const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w)return;const d=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(4.6e6/(w*h))));this.W=w;this.H=h;this.d=d;this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.dirty=1}
 slots(){const f=this.h.filter(h=>!h.sp),s=this.h.filter(h=>h.sp),n=f.length,tm=Math.min(74,16+n*5.2)*RAD;this.Rt=n<2?.12:Math.max(.9,Math.sqrt(n*2.5/(6.283*(1-Math.cos(tm)))));
  // long ones and the first ones stay near the middle
  f.forEach((h,i)=>{const th=n<2?0:tm*Math.sqrt((i+.5)/n),a=i*G+.6;this.aim(h,th,a,1)});
  s.forEach((h,i)=>{const m=s.length,th=(m<2?48:n?mix(46,80,(i%3)/2):34+i%2*22)*RAD,a=i*G*1.0+1.9;this.aim(h,th,a,n?.74:.1)})}
 aim(h,th,a,k){h.t=[Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a)];h.rk=k;if(!h.v){h.v=h.t.slice();h.q=[0,0,0];h.r=this.Rt*k;h.rv=0}}
 add(k,from,delay=0,quiet){if(this.h.length>=this.max)return false;load(k);const h={k,sp:!!SPRAY[k],id:++this.id,o:[0,0],ov:[0,0],f:quiet?1:0,dl:delay,from,z:.92+((this.id*37)%17)/100};this.h.push(h);this.slots();this.dirty=1;return true}
 drop(h){this.h=this.h.filter(q=>q!==h);this.gone.push({k:h.k,x:h.sx,y:h.sy,vx:(h.sx-this.cx)*1.1,vy:-260,a:h.sa||0,va:(h.sx>this.cx?1:-1)*3,l:0,i:h.si||0,z:h.sz||1});this.slots();this.dirty=1}
 set(keys,from,gap=0,quiet){this.h.slice().forEach(h=>this.h.length&&(quiet?0:h.sx!=null&&h.f>=1&&this.drop(h)));this.h=[];keys.forEach((k,i)=>this.add(k,from&&from(k),i*gap,quiet));if(quiet){this.R=this.Rt;this.h.forEach(h=>{h.r=this.Rt*h.rk})}this.dirty=1}
 view(p){const c=Math.cos(this.phi),s=Math.sin(this.phi),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,t=this.tau*RAD;return[x,p[1]*Math.cos(t)-z*Math.sin(t),p[1]*Math.sin(t)+z*Math.cos(t)]}
 fit(){const R=this.R,T=1.15,ex=R+(this.h.some(h=>h.sp)?2.5:1.5)*1,wr=this.w*.5,L=this.L=2.7+R*.55,c=Math.cos(this.tau*RAD),up=ex+.1,dn=(L+1.7)*c+.2;const[bx,by,bw,bh]=this.box(this);const S=Math.min(bw/(2*(ex+wr*.6)),bh/(up+dn))*this.pad*(1-.13*cl(this.w,0,1));return[S,by+bh/2+(up-dn)/2*S,bx+bw/2]}
 step(dt){let live=this.dirty;this.dirty=0;const n=Math.max(1,Math.ceil(dt/.012)),e=dt/n;
  for(let q=0;q<n;q++){
   this.R+=(this.Rt-this.R)*(1-Math.exp(-7*e));this.phi+=(this.vp+(this.grab?0:this.auto))*e;this.vp*=Math.exp(-2.4*e);this.tau+=(this.tt-this.tau)*(1-Math.exp(-9*e));
   this.vw+=((this.wt-this.w)*70-this.vw*10)*e;this.w+=this.vw*e;
   for(const h of this.h){for(let i=0;i<3;i++){h.q[i]+=((h.t[i]-h.v[i])*90-h.q[i]*13)*e;h.v[i]+=h.q[i]*e}
    h.rv+=((this.Rt*h.rk-h.r)*90-h.rv*13)*e;h.r+=h.rv*e;for(let i=0;i<2;i++){h.ov[i]+=(-h.o[i]*170-h.ov[i]*11)*e;h.o[i]+=h.ov[i]*e}
    if(h.f<1){if(h.dl>0)h.dl-=e;else{h.f=Math.min(1,h.f+e/.72);if(h.f>=1){this.bump(h);this.onland&&this.onland(h)}}}}
   for(const g of this.gone){g.l+=e;g.vy+=1500*e;g.x+=g.vx*e;g.y+=g.vy*e;g.a+=g.va*e}}
  this.gone=this.gone.filter(g=>g.y<this.H+260&&g.l<2.5);
  return live||this.auto||this.gone.length||Math.abs(this.vp)>.002||Math.abs(this.wt-this.w)+Math.abs(this.vw)>.002||Math.abs(this.Rt-this.R)>.002||this.h.some(h=>h.f<1||Math.abs(h.ov[0])+Math.abs(h.ov[1])>.01)}
 bump(a){for(const h of this.h){if(h===a||h.sx==null||a.sx==null)continue;const dx=h.sx-a.sx,dy=h.sy-a.sy,d=Math.hypot(dx,dy)||1,f=5.2*Math.exp(-d/(this.S*1.7));h.ov[0]+=dx/d*f;h.ov[1]+=dy/d*f}}
 sprite(k,x,y,ang,vi,sc,dark,al=1){const m=IM[k];if(!m||!m.im)return;const c=this.x,F=FL[k],S=sc/F.u,i=Math.min(3,Math.floor(vi)),f=ss(.34,.66,vi-i),d=this.d;
  c.setTransform(Math.cos(ang)*d,Math.sin(ang)*d,-Math.sin(ang)*d,Math.cos(ang)*d,x*d,y*d);
  const dr=(im,j,a,ox,oy,z)=>{const v=F.v[j];c.globalAlpha=a;c.drawImage(im,v[0],0,v[1],v[2],(-v[3]+ox)*S*z,(-v[4]+oy)*S*z,v[1]*S*z,v[2]*S*z)};
  const j=f>.5&&i<3?i+1:i;if(!this.lite)dr(m.sh,j,.22*al,2,5,1.05);
  dr(m.im,i,al,0,0,1);if(f>0&&i<3)dr(m.im,i+1,f*al,0,0,1);if(dark>.02)dr(m.sh,j,dark*al,0,0,1);c.globalAlpha=1}
 draw(){const c=this.x;if(!this.W)return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);const[S,cy,cx]=this.fit();this.S=S;this.cx=cx;const d=this.d,P=p=>{const k=1/(1-p[2]/26);return[cx+p[0]*S*k,cy-p[1]*S*k,k]};
  const T=this.view([0,-this.L,0]),Tp=P(T);
  const w=cl(this.w,0,1.2),M=14,rr=this.R*.93+1.25,hh=this.R*.18,rim=[],bs=[],tl=[];
  if(w>.01)for(let j=0;j<M;j++){const b=j*6.2832/M,q=cl(w*1.35-.35*((j*5%M)/M),0,1.2),u=mix(.25,rr+(j%2?.35:0),q),y=-this.L+(hh+(j%2?.95:.1)+this.L)*q;rim.push(this.view([Math.cos(b)*u,y,Math.sin(b)*u]));bs.push(this.view([Math.cos(b)*.3,-this.L,Math.sin(b)*.3]));tl.push(this.view([Math.cos(b)*.95*q,-this.L-1.35*q-(j%2?.25:0),Math.sin(b)*.95*q]))}
  const pan=front=>{c.setTransform(d,0,0,d,0,0);const L=[];for(let j=0;j<M;j++){const k=(j+1)%M,mz=(rim[j][2]+rim[k][2])/2-(bs[j][2]+bs[k][2])/2,b=(j+.5)*6.2832/M,nz=this.view([Math.cos(b),0,Math.sin(b)]);if((nz[2]>0)===front)L.push([nz[2],j,k,nz])}L.sort((a,b)=>a[0]-b[0]);
   for(const[z,j,k,nz]of L){for(const top of[0,1]){const E=top?rim:tl,a=P(bs[j]),b=P(bs[k]),e=P(E[k]),f=P(E[j]),l=front?cl(.62+.38*(nz[0]*-.45+nz[2]*.75),.3,1):cl(.5+.22*nz[0],.3,.75);
     c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.closePath();c.fillStyle=shade(this.paper[0],l*(j%2?.97:1.03));c.globalAlpha=.97;c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.8;c.stroke();c.globalAlpha=1;
     c.beginPath();c.moveTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.strokeStyle=this.paper[1];c.lineWidth=Math.max(1.4,S*.045);c.lineCap='round';c.stroke()}}};
  if(w>.01)pan(false);
  const H=this.h.map(h=>{const n=Math.hypot(...h.v)||1,u=h.v.map(q=>q/n),dv=this.view(u),b=this.view(u.map(q=>q*h.r)),p=P(b);let x=p[0]+h.o[0]*S*.16,y=p[1]+h.o[1]*S*.16,a=Math.atan2(dv[0],dv[1]),vi=(Math.acos(cl(dv[2],-1,1))/RAD-10)/27,z=h.z*p[2];vi=cl(vi,0,3);return{h,dv,b,x,y,a,vi,z,d:b[2]+dv[2]*(h.sp?-1.25:.35)}});
  // stems, tied and crossed under the heads
  c.setTransform(d,0,0,d,0,0);c.lineCap='round';H.slice().sort((a,b)=>a.d-b.d).forEach((o,i)=>{const f=ss(.72,1,o.h.f);if(f<=0)return;const ex=Tp[0]-(o.x-Tp[0])*.3,ey=P(this.view([0,-this.L-1.45,0]))[1]+((o.h.id*29)%9-4)*S*.03;c.globalAlpha=f;c.beginPath();c.moveTo(o.x,o.y);c.quadraticCurveTo(mix(o.x,Tp[0],.72),mix(o.y,Tp[1],.45),Tp[0]+((o.h.id*7)%7-3)*S*.035,Tp[1]);c.lineTo(ex,ey);c.strokeStyle='#23401c';c.lineWidth=S*.15;c.stroke();c.strokeStyle=['#5c8a3a','#4b7a35','#6f9a48'][o.h.id%3];c.lineWidth=S*.095;c.stroke()});c.globalAlpha=1;
  const fl=[],pl=[];for(const o of H){(o.h.f>=.86?pl:fl).push(o)}
  pl.sort((a,b)=>a.d-b.d);const zs=pl.map(o=>o.d),lo=Math.min(...zs),hi=Math.max(...zs),sp=Math.max(1.2,hi-lo);
  const put=o=>{const h=o.h;let x=o.x,y=o.y,a=o.a,vi=o.vi,z=o.z,dk=cl((hi-o.d)/sp,0,1)**1.5*.42;if(h.f<1){const t=h.f,e=1-(1-t)**3,fr=h.from||[this.W/2,this.H+80];x=mix(fr[0],o.x,e);y=mix(fr[1],o.y,e)-Math.sin(Math.PI*Math.min(1,t*1.05))*this.H*.2*(1-t*.3);a=mix(o.a+(fr[0]>o.x?1.5:-1.5),o.a,ss(.1,1,t));vi=mix(2,o.vi,ss(.3,1,t));const lp=t>.8?1+Math.sin((t-.8)/.2*Math.PI)*.12:1;z=mix(.55,o.z,ss(0,.7,t))*lp;dk*=ss(.8,1,t)}h.sx=x;h.sy=y;h.sa=a;h.si=vi;h.sz=z;this.sprite(h.k,x,y,a,vi,S*z,dk)};
  pl.forEach(put);
  if(w>.01){pan(true)}
  this.bow(Tp,S,w);fl.forEach(o=>{if(o.h.dl<=0)put(o);else o.h.sx=null});
  for(const g of this.gone)this.sprite(g.k,g.x,g.y,g.a,g.i,S*g.z,0,cl(1.6-g.l,0,1));c.setTransform(1,0,0,1,0,0)}
 bow(T,S,w){const c=this.x,d=this.d,q=ss(.55,1,w)+(this.w>1?this.w-1:0)*1.5;const ld=Math.min(1,this.h.filter(h=>h.f>=1).length/3);if(!ld)return;c.globalAlpha=ld;c.setTransform(d,0,0,d,T[0]*d,T[1]*d);c.lineCap='round';
  c.fillStyle=w>.3?this.rib:'#c9a86a';c.beginPath();c.ellipse(0,0,S*.36,S*.15,0,0,7);c.fill();if(q<=.01){c.globalAlpha=1;return}c.scale(q,q);const R=this.rib;
  const loop=(s,r)=>{c.save();c.rotate(r);c.scale(s,1);const g=c.createLinearGradient(0,0,S*1.25,0);g.addColorStop(0,shade(R,.55));g.addColorStop(.45,shade(R,1.05));g.addColorStop(1,shade(R,.85));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(S*.4,-S*.75,S*1.35,-S*.75,S*1.3,-S*.1);c.bezierCurveTo(S*1.25,S*.4,S*.5,S*.25,0,0);c.fill();c.fillStyle=shade(R,.5);c.beginPath();c.moveTo(S*.22,-S*.06);c.bezierCurveTo(S*.55,-S*.42,S*1.05,-S*.42,S*1.05,-S*.12);c.bezierCurveTo(S*1,S*.12,S*.55,S*.1,S*.22,-S*.06);c.fill();c.restore()};
  const tail=(s,l)=>{c.fillStyle=shade(R,s>0?.9:.78);c.beginPath();c.moveTo(-S*.1*s,0);c.bezierCurveTo(S*.35*s,S*.5,S*.1*s,S*.9,S*.55*s,S*l);c.lineTo(S*.72*s,S*(l-.28));c.lineTo(S*.92*s,S*(l-.06));c.bezierCurveTo(S*.5*s,S*.8,S*.75*s,S*.4,S*.14*s,0);c.fill()};
  tail(-1,1.7);tail(1,1.95);loop(-1,.12);loop(1,-.12);c.fillStyle=shade(R,1.12);c.beginPath();c.ellipse(0,-S*.02,S*.2,S*.17,0,0,7);c.fill();c.globalAlpha=1}
 hit(x,y){let b=null,bd=1e9;for(const h of this.h){if(h.f<1||h.sx==null)continue;const d=Math.hypot(h.sx+Math.sin(h.sa)*this.S*(h.sp?1.4:.25)-x,h.sy-Math.cos(h.sa)*this.S*(h.sp?1.4:.25)-y)*(h.sp?1.25:1);if(d<bd){bd=d;b=h}}return bd<this.S*1.15?b:null}
}
const HX={};function shade(h,l){const a=HX[h]||(HX[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));const m=l>1?0:1-l;return`rgb(${a.map((v,i)=>Math.round(l>1?v+(255-v)*(l-1)*1.5:v*(1-m*[.92,1.04,.94][i]))).join()})`}
window.Bouquet=Bouquet;window.loadFl=load})();

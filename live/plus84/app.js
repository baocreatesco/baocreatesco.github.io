(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)');
const hero=$('.hero'),phone=$('.phone'),map=$('.map'),wheel=$('.wheel'),num=$('#num'),turnEl=$('.turn'),wait=t=>new Promise(r=>setTimeout(r,t));
const city=$$('.cities button'),pins=$$('.pin'),code={};city.forEach(b=>code[b.dataset.c]=$('small',b).textContent);

// ---- the cord: real rings on a path, with a little spring in them
const cv=$('#cord'),g=cv.getContext('2d'),rings=new Image();rings.src='assets/rings.webp';
const SEA=[[0.4514,0.9685],[0.5943,0.9284],[0.6837,0.8819],[0.7789,0.8488],[0.8742,0.8169],[0.9421,0.7628],[0.9659,0.6927],[0.9564,0.6258],[0.9183,0.5621],[0.8683,0.5143],[0.8087,0.4717],[0.7373,0.4347],[0.642,0.3869],[0.5705,0.3423],[0.5443,0.2977],[0.5765,0.2551]],[HN,NE,NE2,SG1,SG2]=[[0.5467, 0.2086], [0.7134, 0.1226], [0.6718, 0.1831], [0.7194, 0.8711], [0.642, 0.8615]];
let main=null,tail=null,K=1,D=1,drawn=calm.matches?1:0,sig=null,lift=0,live=0,box={};
const spline=(P,pitch)=>{const S=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(i-1,0)],b=P[i],c=P[i+1],d=P[Math.min(i+2,P.length-1)];for(let t=0;t<1;t+=.03)S.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}S.push(P.at(-1));
 const L=[0];for(let i=1;i<S.length;i++)L.push(L[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const n=Math.max(4,Math.round(L.at(-1)/pitch)),X=new Float32Array(n+1),Y=new Float32Array(n+1);for(let i=0,j=0;i<=n;i++){const s=L.at(-1)*i/n;while(j<S.length-2&&L[j+1]<s)j++;const f=(s-L[j])/(L[j+1]-L[j]||1);X[i]=S[j][0]+(S[j+1][0]-S[j][0])*f;Y[i]=S[j][1]+(S[j+1][1]-S[j][1])*f}return{X,Y,n}};
const cordOf=(P,old)=>{const c=spline(P,7.4*K),n=c.n;c.NX=new Float32Array(n+1);c.NY=new Float32Array(n+1);for(let i=0;i<=n;i++){const a=Math.max(0,i-2),b=Math.min(n,i+2),x=c.X[b]-c.X[a],y=c.Y[b]-c.Y[a],l=Math.hypot(x,y)||1;c.NX[i]=-y/l;c.NY[i]=x/l}c.u=new Float32Array(n+1);c.v=new Float32Array(n+1);return c};
const layout=()=>{const h=hero.getBoundingClientRect(),r=e=>{const q=e.getBoundingClientRect();return{x:q.left-h.left,y:q.top-h.top,w:q.width,h:q.height}},p=r(phone),m=r(map),small=innerWidth<861;D=Math.min(2,devicePixelRatio||1);cv.width=Math.round(h.width*D);cv.height=Math.round(h.height*D);K=Math.max(.56,Math.min(1.2,m.h/760));
 const ph=(u,v)=>[p.x+(u+2.2)/4.4*p.w,p.y+(4.1-v)/4.25*p.h],M=([a,b])=>[m.x+a*m.w,m.y+b*m.h],pin=c=>{const q=r($(`.pin[data-c=${c}]`));return[q.x+q.w/2,q.y+q.h/2]};box={ph,p};
 let P;if(small){const e=[h.width-30,p.y+p.h*1.04],z=M(NE);P=[ph(1.3,.5),ph(2.0,.22),[e[0]-26,p.y+p.h*.93],e,[e[0]-22,e[1]+(z[1]-e[1])*.5],[z[0]+14,z[1]+4],M(NE2),...SEA.slice(3).reverse().map(M),M(SG1),M(SG2),pin('saigon')]}
 else{const a=ph(1.35,.35),b=ph(1.95,-.02),z=M(SEA[0]),y=Math.min(h.height-15*K,z[1]+10*K),d=z[0]-b[0];P=[a,b,[b[0]+d*.24,y-2*K],[b[0]+d*.5,y-15*K],[b[0]+d*.78,y-1*K],...SEA.map(M),M(HN),pin('hanoi')]}
 main=cordOf(P);main.at={};for(const c in code){const q=pin(c);let best=1e9;for(let i=0;i<=main.n;i++){const d=Math.hypot(main.X[i]-q[0],main.Y[i]-q[1]);if(d<best){best=d;main.at[c]=i}}}
 hang();wake()};
// the short cord between the receiver and the telephone follows the receiver
const hang=()=>{const f=lift,a=box.ph(-1.62-.02*f,2.98+.3*f+.12*f),b=box.ph(-1.5,.5);tail=cordOf([a,box.ph(-1.66-.02*f,2.62+.4*f),box.ph(-2.13,1.75+.22*f),box.ph(-2.2,1.0+.05*f),box.ph(-1.98,.52),b])};
const T=Math.PI*2,ring=(c,i,back,to)=>{const a=Math.max(0,i-1),b=Math.min(to,i+1),px=k=>c.X[k]+c.NX[k]*c.u[k],py=k=>c.Y[k]+c.NY[k]*c.u[k];let x=px(i),y=py(i);const th=Math.atan2(py(b)-py(a),px(b)-px(a));if(back){x=(x+px(a))/2;y=(y+py(a))/2}
 const k=(Math.round(th/T*48)+96)%48,q=k+(back?48:0),w=rings.width/12,s=22*K;g.save();g.translate(x,y);g.rotate(th-k*T/48);g.drawImage(rings,q%12*w,(q/12|0)*w,w,w,-s/2,-s/2,s,s);g.restore()};
const shade=(c,to)=>{g.lineCap=g.lineJoin='round';for(const[w,o,a]of[[27,9,.045],[20,8,.06],[14,7,.09],[9,6,.11]]){g.beginPath();for(let i=0;i<=to;i+=2){const x=c.X[i]+c.NX[i]*c.u[i]+o*.62*K,y=c.Y[i]+c.NY[i]*c.u[i]+o*K;i?g.lineTo(x,y):g.moveTo(x,y)}g.lineWidth=w*K;g.strokeStyle=`rgba(74,38,4,${a})`;g.stroke()}};
const glow=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(255,250,214,${a})`);q.addColorStop(.35,`rgba(255,238,160,${a*.5})`);q.addColorStop(1,'rgba(255,232,140,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,T);g.fill()};
const paint=()=>{if(!main||!rings.width)return;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,cv.width,cv.height);const c=main,to=Math.max(1,Math.round(c.n*drawn));
 shade(tail,tail.n);for(let b=1;b>=0;b--)for(let i=1;i<tail.n;i++)ring(tail,i,b,tail.n);
 if(drawn<=0)return;shade(c,to);const p=sig&&sig.i,X=k=>c.X[k]+c.NX[k]*c.u[k],Y=k=>c.Y[k]+c.NY[k]*c.u[k];
 for(let i=1;i<to;i++)ring(c,i,1,to);
 if(sig){g.globalCompositeOperation='lighter';for(let j=0;j<16;j++){const k=Math.round(p-j*1.5);if(k>0&&k<=to)glow(X(k),Y(k),(30-j)*K,.34*(1-j/16)*sig.a)}g.globalCompositeOperation='source-over'}
 for(let i=1;i<to;i++)ring(c,i,0,to);
 if(sig&&p>0&&p<=to){g.globalCompositeOperation='lighter';for(let j=0;j<9;j++){const k=Math.round(p-j);if(k>0)glow(X(k),Y(k),(17-j)*K,.3*(1-j/9)*sig.a)}g.globalCompositeOperation='source-over'}
 // the plug
 const e=to,f=Math.max(0,e-2),th=Math.atan2(Y(e)-Y(f),X(e)-X(f));g.save();g.translate(X(e),Y(e));g.rotate(th);g.scale(K,K);const m=(a,b,...s)=>{const q=g.createLinearGradient(0,a,0,b);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));return q};g.fillStyle=m(-3.4,3.4,'#a8a294','#fffdf4','#8d8778');g.beginPath();g.roundRect(-4,-3.4,14,6.8,3);g.fill();g.fillStyle=m(-8,8,'#0c3329','#2f8a72','#14493c','#0a2a22');g.beginPath();g.roundRect(-25,-8,23,16,[4,3,3,4]);g.fill();g.restore()};
// one clock for everything that moves on the wall; it stops when nothing does
const jobs=new Set(),run1=(ms,f)=>new Promise(res=>{const j={t0:0,ms,f,res};jobs.add(j);wake()});
let last=0;const tick=t=>{const dt=Math.min(.034,(t-last)/1000||.016);last=t;for(const j of[...jobs]){j.t0||=t;const q=Math.min(1,(t-j.t0)/j.ms);j.f(q);if(q>=1){jobs.delete(j);j.res()}}
 let e=0;if(main){const{u,v,n}=main,h=dt/4,to=Math.max(2,Math.round(n*drawn));for(let k=0;k<4;k++){for(let i=1;i<to;i++)v[i]+=h*(9200*(u[i-1]-2*u[i]+u[i+1])-26*u[i]-2.6*v[i]);for(let i=1;i<to;i++)u[i]+=h*v[i]}for(let i=1;i<to;i++)e=Math.max(e,Math.abs(u[i]),Math.abs(v[i])*.05)}
 paint();if(jobs.size||e>.12)requestAnimationFrame(tick);else{if(main){main.u.fill(0);main.v.fill(0);paint()}live=0}};
const wake=()=>{if(!live){live=1;last=performance.now();requestAnimationFrame(tick)}};
const io=q=>q<.5?4*q*q*q:1-(2-2*q)**3/2,soft=q=>1-(1-q)**3;
// a finger or a cursor plucks it
let mx,my;hero.addEventListener('pointermove',ev=>{if(!main||calm.matches)return;const h=hero.getBoundingClientRect(),x=ev.clientX-h.left,y=ev.clientY-h.top,dx=x-(mx??x),dy=y-(my??y);mx=x;my=y;if(drawn<1||!dx&&!dy)return;const c=main;let hit=0;for(let i=2;i<c.n-1;i++){const d=Math.hypot(c.X[i]-x,c.Y[i]-y);if(d<26*K+8){const a=Math.max(-14,Math.min(14,dx*c.NX[i]+dy*c.NY[i]))*(1-d/(26*K+8));c.v[i]=Math.max(-420,Math.min(420,c.v[i]+a*34));hit=1}}if(hit)wake()},{passive:true});

// ---- a call
let run=0,typed='',side=0;
const raise=up=>{phone.classList.toggle('up',up);const a=lift,b=up?1:0;if(calm.matches){lift=0;return}if(a!==b){lift=b;run1(520,q=>{const f=soft(q);const k=lift;lift=a+(b-a)*f;hang();if(q<1)lift=k})}};
const flip=back=>{if(!!(side&1)===back)return;side++;turnEl.style.transform=`rotateY(${side*180}deg)`};
const front=c=>$$('.call').forEach(e=>e.classList.toggle('on',e.dataset.c===c));
const lamp=c=>{pins.forEach(p=>p.classList.toggle('on',p.dataset.c===c));city.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))};
const say84=t=>{num.textContent=t;num.classList.toggle('words',!/^\+/.test(t))};
const show=c=>{front(c);lamp(c);say84('+84 '+code[c]);flip(false)};
// one digit: the wheel turns to the finger stop and springs back, as far as that digit is from it
const turn=async d=>{const a=d?62+28*d:342;const w=wheel.animate([{transform:'rotate(0)',easing:'cubic-bezier(.45,0,.55,1)'},{transform:`rotate(${a}deg)`,offset:.55,easing:'cubic-bezier(.5,0,.6,1)'},{transform:'rotate(0)'}],{duration:330+a*1.9});try{await w.finished}catch{}};
const send=async(c,me)=>{const to=main.at[c],f=to/main.n;await run1(520+f*1250,q=>{if(me!==run){sig=null;return}const s=io(q)*to;sig={i:s,a:Math.min(1,q*8,(1-q)*8+.25)};const m=main;for(let k=-9;k<=9;k++){const i=Math.round(s)+k;if(i>1&&i<m.n-1)m.v[i]+=Math.sin(s*.42+k*.3)*Math.exp(-k*k/22)*26}});sig=null;if(me===run){raise(false);show(c)}};
const start=()=>{const me=++run;wheel.getAnimations().forEach(a=>a.cancel());return me};
const call=async c=>{const me=start();typed='';if(calm.matches)return show(c);raise(true);flip(true);lamp('');say84('+84');await wait(430);if(me!==run)return;
 for(const d of code[c]){await turn(+d);if(me!==run)return;say84(num.textContent+(num.textContent.length<4?' ':'')+d)}
 await send(c,me)};
city.concat(pins).forEach(b=>b.addEventListener('click',()=>call(b.dataset.c)));
// dialing by hand, one hole at a time
$('.dial').addEventListener('click',async e=>{const b=e.target.closest('b');if(!b)return;const me=start(),d=b.dataset.d;typed=(typed+d).slice(-3);if(!calm.matches){raise(true);lamp('')}flip(true);say84('+84 '+typed);if(!calm.matches)await turn(+d);if(me!==run)return;
 const hit=Object.keys(code).find(c=>code[c]===typed);if(hit){typed='';if(calm.matches)show(hit);else await send(hit,me)}
 else if(typed.length>2||!Object.values(code).some(c=>c.startsWith(typed))){typed='';say84(H.lang==='vi'?'Chưa có ai nghe máy. Thử một thành phố':'No answer. Try one of the cities');await wait(2100);if(me===run){raise(false);show($('.call.on').dataset.c)}}});
const open84=async()=>{if(calm.matches){drawn=1;layout();return}await run1(2100,q=>{drawn=io(q);const e=Math.round(main.n*drawn);if(q<1&&e>4)for(let k=1;k<5;k++)main.v[e-k]+=Math.sin(q*46)*9});if(run)return;lamp('hanoi');await wait(1300);if(!run)call('hue')};
// the menu: tabs lift the pages above them
const pg=$$('.pg'),pad=$('.pad'),fit=()=>{pad.style.setProperty('--h','0px');const h=Math.max(...pg.map(p=>$('.bd',p).scrollHeight));pad.style.setProperty('--h',h+14+'px')};
const leaf=n=>{pg.forEach((p,i)=>{p.classList.toggle('up',i<n);p.classList.toggle('on',i===n);$('h2 button',p).setAttribute('aria-expanded',i===n)});$$('.set').forEach((s,i)=>s.classList.toggle('on',i===n));$('#back').classList.toggle('on',n>0)};
$('#back').addEventListener('click',()=>{leaf(0);$('[data-p="0"]').focus({preventScroll:true})});
pg.forEach((p,i)=>$('h2 button',p).addEventListener('click',()=>leaf(i)));
const size=()=>{fit();layout()};let W=0;addEventListener('resize',()=>{if(W!==innerWidth){W=innerWidth;size()}else layout()});
// opening hours, Toronto time
const hours=()=>{const o={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(p=>o[p.type]=p.value);const short=d=>['12-24','12-25','12-26','12-31','01-01'].includes(d),end=short(o.month+'-'+o.day)?17:18,h=+o.hour,s=h<10?['Opens at 10 today','Hôm nay mở cửa lúc 10h']:h<end?[`Open now, until ${end-12}`,`Đang mở cửa đến ${end}h`]:['Closed now, back at 10 tomorrow','Đã đóng cửa, mai mở lúc 10h'];$('#open .en').textContent=s[0];$('#open .vi').textContent=s[1]};hours();setInterval(hours,3e4);
const say=v=>{H.lang=v?'vi':'en';$('#lang').textContent=v?'English':'Tiếng Việt';$('#lang').lang=v?'en':'vi';size()};$('#lang').addEventListener('click',()=>say(H.lang!=='vi'));
const ready=()=>Promise.all([rings.decode().catch(()=>{}),document.fonts.ready]);if(!calm.matches)lamp('');size();ready().then(()=>{size();setTimeout(open84,250)});
})();

// e-mail: copy the address, never open a mail program
document.querySelectorAll('.cpm').forEach(b=>{let t;const say=b.querySelector('b');b.addEventListener('click',async()=>{const a=b.dataset.mail;let ok=true;
  try{await navigator.clipboard.writeText(a)}catch{const x=document.createElement('textarea');x.value=a;x.readOnly=true;x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{ok=false}x.remove();b.focus({preventScroll:true})}
  if(!ok){getSelection().selectAllChildren(b.firstElementChild);return}
  say.textContent=document.documentElement.lang==='vi'?'Đã chép':'Copied';b.classList.add('ok');clearTimeout(t);t=setTimeout(()=>{b.classList.remove('ok');say.textContent=''},1900)})});

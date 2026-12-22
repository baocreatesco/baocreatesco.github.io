(()=>{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=()=>{const o={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short'}).formatToParts(new Date()).forEach(p=>o[p.type]=p.value);return o};
const seeded=n=>()=>(n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296);

/* hours */
{const t=T(),md=t.month+'-'+t.day,m=t.hour*60+ +t.minute,D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const H=(d,md)=>['12-24','12-25','12-31','01-01'].includes(md)?[480,900]:d===0?[540,960]:d===6?[480,960]:[450,900];
const f=x=>{const h=x/60|0,q=x%60;return(h%12||12)+(q?':'+String(q).padStart(2,'0'):'')+(h<12?' am':' pm')};
const h=H(D.indexOf(t.weekday),md),n=new Date(Date.UTC(+t.year,t.month-1,+t.day+1)),o=H(n.getUTCDay(),String(n.getUTCMonth()+1).padStart(2,'0')+'-'+String(n.getUTCDate()).padStart(2,'0'));
$('#now').textContent=m<h[0]?`Opens today at ${f(h[0])}`:m<h[1]?`Open now, until ${f(h[1])}`:`Closed now, opens tomorrow at ${f(o[0])}`;

/* one brick a day: 49 bricks on December 14, none on February 1 */
const left=Math.round((Date.UTC(2027,1,1)-Date.UTC(+t.year,t.month-1,+t.day))/864e5),N=Math.max(0,Math.min(49,left)),box=$('#bricks'),R=seeded(11);
$('#left').textContent=left>0?left:'';$('#leftw').textContent=left>1?'bricks to go':left===1?'brick to go':'Opening February 1';
const cells=[];for(let r=0;r<10;r++)for(let c=0;c<5;c++){const odd=r%2,put=k=>{const e=document.createElement('i');e.style.cssText=`--c:${k-odd*.5};--r:${r};--x:${(c*3+r)%7+(odd?.5:0)};--y:${(r+(c%2)*4)%10};--t:${(R()*120-60)|0}deg`;box.append(e);return e};cells.push({e:odd&&!c?[put(0),put(5)]:[put(c)],k:c===4&&r===9?-1:Math.hypot(c-(odd?2.5:2),(r-4.5)*.42)+R()*.9})}
cells.sort((a,b)=>a.k-b.k);const out=cells.slice(0,50-N).flatMap(x=>x.e);
new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){out.forEach((e,i)=>{e.style.setProperty('--d',i*70+'ms');e.classList.add('gone')});o.disconnect()}},{threshold:.3}).observe(box)}

/* the wall: bricks cut from a 3D render, the name painted over them */
const hero=$('.hero'),cv=$('#wall'),fv=$('#fall'),g=cv.getContext('2d'),fg=fv.getContext('2d'),logo=$('#logo'),sub=$('#sub');
const load=u=>{const i=new Image;i.src='assets/'+u+'.webp';return i.decode().then(()=>i)};
let W,H,bw,bh,cols,rows,E,gone=new Set,drops=[],raf=0,last=0,dpr=1,T3,front,ready=false;
const mk=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.scale(dpr,dpr);return[c,x]};
const X=(r,c)=>c*bw-(r%2?bw/2:0),key=(r,c)=>r*1000+c;
const src=(r,c)=>[(c*3+r*5)%7+(r%2?.5:0),(r+c%2*4+(c%3)*2)%10];
const cell=(x,im,r,c,px,py)=>{const k=im.width/8,h=im.height/10,[a,b]=src(r,c);x.drawImage(im,a*k,b*h,k,h,px,py,bw+.6,bh+.6)};
const dist=(r,c)=>Math.hypot((X(r,c)+bw/2-E.x)/E.rx,((r+.5)*bh-E.y)/E.ry);
const solid=(r,h)=>{const c=(h+(r%2?1:0))>>1;return r<0||r>=rows||c<0||c>=cols||!gone.has(key(r,c))};
function build(){const[a,x]=mk(),[b,y]=mk();for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)cell(x,T3[0],r,c,X(r,c),r*bh);
const o=hero.getBoundingClientRect(),B=logo.getBoundingClientRect(),S=getComputedStyle(logo),z=parseFloat(S.fontSize),U=sub.getBoundingClientRect(),V=getComputedStyle(sub);
y.fillStyle=y.strokeStyle='#fff';y.lineJoin='round';y.font=`800 ${z}px Bod`;y.letterSpacing=`${-z*.045}px`;y.lineWidth=.01;const bl=$('#base').getBoundingClientRect().bottom-o.top;y.strokeText('buco',B.left-o.left,bl);y.fillText('buco',B.left-o.left,bl);
y.letterSpacing="0px";y.font=`800 ${V.fontSize} Bod`;y.textBaseline='middle';y.fillText(sub.textContent,U.left-o.left,U.top-o.top+U.height/2);
y.globalCompositeOperation='source-in';const box=[Math.floor((B.left-o.left)/bw)-1,Math.ceil((B.left-o.left+Math.max(B.width,U.width))/bw)+1,Math.max(0,Math.floor((B.top-o.top)/bh)-2),Math.ceil((U.bottom-o.top)/bh)+1];
const[w,q]=mk();for(let r=box[2];r<=box[3];r++)for(let c=Math.max(0,box[0]);c<=box[1];c++)cell(q,T3[1],r,c,X(r,c),r*bh);y.setTransform(1,0,0,1,0,0);y.drawImage(w,0,0);
const m=innerWidth<=860;x.globalCompositeOperation='multiply';let l=x.createRadialGradient(E.x,E.y,0,E.x,E.y,Math.max(W,H)*(m?1:.95));l.addColorStop(0,'#fff');l.addColorStop(.45,'#e4e6f2');l.addColorStop(1,'#7f86b4');x.fillStyle=l;x.fillRect(0,0,W,H);x.globalCompositeOperation='soft-light';l=x.createRadialGradient(E.x,E.y,E.ry*.6,E.x,E.y,E.ry*1.75);l.addColorStop(0,'#ffd9a0');l.addColorStop(1,'#ffd9a000');x.fillStyle=l;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.setTransform(1,0,0,1,0,0);x.filter='brightness(1.08)';x.drawImage(b,0,0);x.filter='none';front=a;hero.classList.add('painted')}
function paint(){g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);if(!gone.size){g.drawImage(front,0,0,W,H);return}
const hw=bw/2,d=bh*.4,s=d*.55,hole=[];gone.forEach(k=>{const r=k/1000|0,c=k%1000;for(let i=0;i<2;i++)hole.push([r,c*2+i-(r%2?1:0)])});
/* one soft shadow of the whole wall, falling on what's inside */
g.save();g.shadowColor='#000d';g.shadowBlur=bh*1.5*dpr;g.shadowOffsetX=(bh*.35+9e3)*dpr;g.shadowOffsetY=bh*.75*dpr;g.beginPath();g.rect(-9e3-200,-200,W+400,H+400);for(const[r,h]of hole){const x=h*hw-9e3,y=r*bh;g.moveTo(x,y);g.lineTo(x,y+bh);g.lineTo(x+hw,y+bh);g.lineTo(x+hw,y);g.closePath()}g.fill('evenodd');g.restore();
const pat=g.createPattern(T3[2],'repeat');pat.setTransform(new DOMMatrix().scale(bw/83));
const side=(p,k)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=pat;g.fill();g.fillStyle=k;g.fill()};
for(const[r,h]of hole){const x=h*hw,y=r*bh,u=solid(r-1,h),b=solid(r+1,h),l=solid(r,h-1),t=solid(r,h+1),R=x+hw,B=y+bh;
if(l)side([[x,y],[x+s,y+(u?d*.7:0)],[x+s,B-(b?d:0)],[x,B]],'#1a0500a8');
if(t)side([[R,y],[R-s,y+(u?d*.7:0)],[R-s,B-(b?d:0)],[R,B]],'#1a050040');
if(u)side([[x,y],[x+(l?s:0),y+d*.7],[R-(t?s:0),y+d*.7],[R,y]],'#120300d9');
if(b)side([[x,B],[x+(l?s:0),B-d],[R-(t?s:0),B-d],[R,B]],'#ffd9a814')}
/* the front of the wall, everywhere but the hole */
g.save();g.beginPath();g.rect(0,0,W,H);for(const[r,h]of hole){const x=h*hw,y=r*bh;g.moveTo(x,y);g.lineTo(x,y+bh);g.lineTo(x+hw,y+bh);g.lineTo(x+hw,y);g.closePath()}g.clip('evenodd');g.drawImage(front,0,0,W,H);g.restore()}
function size(){const b=hero.getBoundingClientRect(),m=innerWidth<=860;W=b.width;H=b.height;dpr=Math.min(2,devicePixelRatio||1,2800/W);bw=Math.max(70,Math.min(132,W/(m?5.2:11.5)));bw=Math.round(bw*dpr/2)*2/dpr;bh=Math.round(bw*.36*dpr)/dpr;rows=Math.ceil(H/bh);cols=Math.ceil(W/bw)+1;
for(const c of[cv,fv]){c.width=W*dpr;c.height=H*dpr}
const p=$('.peek').getBoundingClientRect(),y=p.top-b.top;E={x:p.left-b.left+p.width*.51,y:y+p.height*.5,rx:p.width*.41,ry:p.height*(m?.43:.42),p:[p.left-b.left,y,p.width,p.height]};gone.clear();build()}
const can=(r,c)=>{const x=X(r,c),y=r*bh,[a,b,w,h]=E.p;return x>a+4&&x+bw<Math.min(W+bw/2,a+w-4)&&y>b&&y+bh<b+h&&!gone.has(key(r,c))};
const order=()=>{const R=seeded(4),o=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(can(r,c))o.push([r,c,dist(r,c)+R()*.3]);return o.sort((a,b)=>a[2]-b[2])};
function drop(r,c){if(!can(r,c))return false;gone.add(key(r,c));if(!calm){const x=X(r,c);drops.push({r,c,x:x+bw/2,y:(r+.5)*bh,vx:(x+bw/2-E.x)*.45+(Math.random()-.5)*50,vy:-50-Math.random()*60,a:0,va:(Math.random()-.5)*4.5});if(!raf){last=0;raf=requestAnimationFrame(tick)}}return true}
function tick(t){const dt=Math.min(.033,last?(t-last)/1e3:.016);last=t;fg.setTransform(dpr,0,0,dpr,0,0);fg.clearRect(0,0,W,H);
drops=drops.filter(d=>d.y<H+bw);for(const d of drops){d.vy+=1750*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;fg.save();fg.translate(d.x,d.y);fg.rotate(d.a);const m=.035*bw;fg.beginPath();fg.rect(-bw/2+m,-bh/2+m,bw-m*2,bh-m*1.2+bh*.16);fg.clip();cell(fg,T3[2],d.r,d.c,-bw/2,-bh/2+bh*.2);fg.fillStyle='#1a050070';fg.fillRect(-bw/2,-bh/2,bw,bh*1.3);fg.beginPath();fg.rect(-bw/2+m,-bh/2+m,bw-m*2,bh-m*2);fg.clip();cell(fg,T3[0],d.r,d.c,-bw/2,-bh/2);fg.restore()}
raf=drops.length?requestAnimationFrame(tick):0}
function open(anim){const o=order().filter(b=>b[2]<1.04);if(!anim||calm){o.forEach(b=>gone.add(key(b[0],b[1])));paint();return}
paint();let i=0;const t0=performance.now(),step=t=>{const n=Math.min(o.length,Math.ceil(((t-t0)/1500)**1.6*o.length));let ch=false;while(i<n){ch=drop(o[i][0],o[i][1])||ch;i++}if(ch)paint();if(i<o.length)requestAnimationFrame(step)};setTimeout(()=>requestAnimationFrame(step),250)}
cv.addEventListener('click',e=>{if(!ready)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,r=(e.clientY-b.top)/bh|0,c=Math.floor((x+(r%2?bw/2:0))/bw);if(drop(r,c))paint()});
$('#knock').addEventListener('click',()=>{if(!ready)return;const o=order();if(o.length){drop(o[0][0],o[0][1]);paint()}if(o.length<2)$('#knock').disabled=true});
Promise.all([load('wall'),load('paint'),load('raw'),document.fonts.load('800 99px Bod','buco'),document.fonts.load('800 30px Bod','café • mercato'),document.fonts.load('400 17px Alb','a')]).then(v=>{T3=v.slice(0,3);size();ready=true;open(true);let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth===w0&&innerWidth<=860)return;w0=innerWidth;size();open(false)})}).catch(()=>document.documentElement.classList.remove('js'));

/* catering */
const li=[...document.querySelectorAll('.pad li[data-k]')],q=new Map(li.map(e=>[e,0])),sum=$('#sum'),tot=$('#total'),copy=$('#copy'),lines=$('#lines');
const list=()=>li.filter(e=>q.get(e)).map(e=>`${q.get(e)} x ${e.dataset.n}`);
function tally(){let total=0,s=0;li.forEach(e=>{const n=q.get(e);total+=n*e.dataset.p;if(e.dataset.g==='s')s+=n;e.querySelector('output').textContent=n;e.querySelector('.m').disabled=!n;e.classList.toggle('on',n>0)});
const short=s>0&&s<10;copy.disabled=!total||short;copy.textContent='Copy the list';lines.replaceChildren(...li.filter(e=>q.get(e)).map(e=>{const l=document.createElement('li');for(const t of[q.get(e),e.dataset.n,'$'+(q.get(e)*e.dataset.p).toLocaleString('en-CA')]){const s=document.createElement('span');s.textContent=t;l.append(s)}return l}));tot.textContent='$'+total.toLocaleString('en-CA');sum.textContent=!total?'Nothing picked yet':short?`Add ${10-s} more sandwich${s===9?'':'es'} to reach 10`:'Before tax';return total}
$('#pad').addEventListener('click',e=>{const b=e.target.closest('.step button');if(!b)return;const l=b.closest('li');q.set(l,Math.max(0,Math.min(99,q.get(l)+(b.className==='a'?1:-1))));tally()});
$('#pad').addEventListener('submit',e=>e.preventDefault());
copy.addEventListener('click',async()=>{const t=`Hi Buco! I’d like to order:\n${list().join('\n')}\nTotal on the menu: $${tally()}. When could it be ready?`;try{await navigator.clipboard.writeText(t);copy.textContent='Copied'}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();copy.textContent=document.execCommand('copy')?'Copied':'Try again';a.remove()}});
})();

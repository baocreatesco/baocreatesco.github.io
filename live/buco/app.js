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
$('#left').textContent=left>1?`${left} bricks to go`:left===1?'One brick to go':'Opening February 1';
const cells=[];for(let r=0;r<7;r++){const row=document.createElement('div');box.append(row);for(let c=0;c<7;c++){const e=document.createElement('i'),off=r%2?0:.5,a=Math.max(0,c-(off&&c?off:0)),z=c===6?7:c+1-(off?off:0);e.style.cssText=`left:${a/7*100}%;width:${(z-a)/7*100}%;--c:${['#1748d1','#1a4fdd','#143fbd','#1f55e0'][R()*4|0]};--r:${(R()*120-60)|0}deg`;row.append(e);cells.push({e,k:Math.hypot(c-3.2,(r-2.6)*1.1)+R()*1.1})}}
cells.sort((a,b)=>a.k-b.k);const out=cells.slice(0,49-N);
new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){out.forEach((x,i)=>{x.e.style.setProperty('--d',i*70+'ms');x.e.style.zIndex=2;x.e.classList.add('gone')});o.disconnect()}},{threshold:.35}).observe(box)}

/* the wall */
const hero=$('.hero'),cv=$('#wall'),fv=$('#fall'),g=cv.getContext('2d'),fg=fv.getContext('2d');
let W,H,bw,bh,cols,rows,E,sprites,gone=new Set,first=true,drops=[],raf=0,last=0,dpr=1;
const TINT=['#1748d1','#1a4edb','#1542c4','#1b52e0','#133db6'];
function sprite(i){const R=seeded(i*97+5),c=document.createElement('canvas');c.width=bw*dpr;c.height=bh*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);const j=()=>R()*2.4,w=bw-3,h=bh-3;
x.beginPath();x.moveTo(1.5+j(),1.5+j());x.lineTo(w*.5,1.5+j()*.6);x.lineTo(w-j(),1.5+j());x.lineTo(w-j()*.5,h-j());x.lineTo(w*.45,h-j()*.6);x.lineTo(1.5+j(),h-j());x.closePath();
x.fillStyle=TINT[i%5];x.fill();x.save();x.clip();
let q=x.createLinearGradient(0,0,0,bh);q.addColorStop(0,'#ffffff38');q.addColorStop(.14,'#ffffff0a');q.addColorStop(.75,'#0000');q.addColorStop(1,'#00083a66');x.fillStyle=q;x.fillRect(0,0,bw,bh);
for(let k=0;k<70;k++){x.fillStyle=R()<.5?`rgba(255,255,255,${R()*.09})`:`rgba(0,6,60,${R()*.2})`;const s=R()*R()*7+.8;x.beginPath();x.ellipse(R()*bw,R()*bh,s*1.7,s*.7,R()*.6,0,7);x.fill()}
if(i===3){x.fillStyle='#a5482f';x.beginPath();const px=R()*bw*.7+8,py=R()<.5?2:h-4;for(let k=0;k<7;k++)x.lineTo(px+Math.cos(k/7*6.28)*(5+R()*6),py+Math.sin(k/7*6.28)*(2+R()*3));x.fill()}
x.restore();return c}
const X=(r,c)=>c*bw-(r%2?bw/2:0),key=(r,c)=>r*1000+c;
const dist=(r,c)=>Math.hypot((X(r,c)+bw/2-E.x)/E.rx,((r+.5)*bh-E.y)/E.ry);
const solid=(r,h)=>{const c=(h+(r%2?1:0))>>1;return r<0||r>=rows||c<0||c>=cols||!gone.has(key(r,c))};
function paint(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=X(r,c),y=r*bh;if(gone.has(key(r,c)))continue;g.fillStyle='#0c3096';g.fillRect(x-.5,y-.5,bw+1,bh+1);g.drawImage(sprites[(r*31+c*17+(r*c)%11)%sprites.length],x,y,bw,bh)}
const hw=bw/2,d=Math.max(7,bh*.24);
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(gone.has(key(r,c)))for(let s=0;s<2;s++){const h=c*2+s-(r%2?1:0),x=h*hw,y=r*bh,u=solid(r-1,h),b=solid(r+1,h),l=s===0&&solid(r,h-1),t=s===1&&solid(r,h+1);
if(u){const q=g.createLinearGradient(0,y,0,y+bh*1.15);q.addColorStop(0,'#000b');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x,y,hw+.5,bh*1.15);g.fillStyle='#5a2115';g.fillRect(x,y,hw+.5,d)}
if(l){const q=g.createLinearGradient(x,0,x+hw,0);q.addColorStop(0,'#0008');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x,y,hw,bh);g.fillStyle='#8c3a26';g.beginPath();g.moveTo(x,y);g.lineTo(x+d*.8,y+(u?d:0));g.lineTo(x+d*.8,y+bh-(b?d:0));g.lineTo(x,y+bh);g.fill()}
if(t){g.fillStyle='#a5482f';const e=x+hw;g.beginPath();g.moveTo(e,y);g.lineTo(e-d*.8,y+(u?d:0));g.lineTo(e-d*.8,y+bh-(b?d:0));g.lineTo(e,y+bh);g.fill()}
if(b){g.fillStyle='#c4603f';g.beginPath();g.moveTo(x,y+bh);g.lineTo(x+(l?d*.8:0),y+bh-d);g.lineTo(x+hw-(t?d*.8:0)+.5,y+bh-d);g.lineTo(x+hw+.5,y+bh);g.fill()}}}
function size(){const b=hero.getBoundingClientRect(),m=innerWidth<=860;W=b.width;H=b.height;dpr=Math.min(2,devicePixelRatio||1);bw=Math.max(64,Math.min(116,W/(m?5.6:12.5)));bh=bw*.36;rows=Math.ceil(H/bh);cols=Math.ceil(W/bw)+1;
for(const c of[cv,fv]){c.width=W*dpr;c.height=H*dpr}
const p=$('.peek').getBoundingClientRect(),y=p.top-b.top;E={x:p.left-b.left+p.width/2,y:y+p.height*.5,rx:p.width*.41,ry:p.height*(m?.43:.42)};E.p=[p.left-b.left,y,p.width,p.height];
sprites=[...Array(17)].map((_,i)=>sprite(i));gone.clear()}
const can=(r,c)=>{const x=X(r,c),y=r*bh,[a,b,w,h]=E.p;return x>a+4&&x+bw<Math.min(W+bw/2,a+w-4)&&y>b&&y+bh<b+h&&!gone.has(key(r,c))};
const order=()=>{const R=seeded(4),o=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(can(r,c))o.push([r,c,dist(r,c)+R()*.34]);return o.sort((a,b)=>a[2]-b[2])};
function drop(r,c){if(!can(r,c))return false;gone.add(key(r,c));if(!calm){const x=X(r,c);drops.push({x:x+bw/2,y:(r+.5)*bh,vx:(x+bw/2-E.x)*.5+(Math.random()-.5)*60,vy:-60-Math.random()*70,a:0,va:(Math.random()-.5)*5,s:sprites[(r*31+c*17+(r*c)%11)%sprites.length]});if(!raf){last=0;raf=requestAnimationFrame(tick)}}return true}
function tick(t){const dt=Math.min(.033,last?(t-last)/1e3:.016);last=t;fg.setTransform(dpr,0,0,dpr,0,0);fg.clearRect(0,0,W,H);
drops=drops.filter(d=>d.y<H+bw);for(const d of drops){d.vy+=1700*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;fg.save();fg.translate(d.x,d.y);fg.rotate(d.a);fg.fillStyle='#7a2f1f';fg.fillRect(-bw/2+4,-bh/2+4,bw-4,bh-1);fg.drawImage(d.s,-bw/2,-bh/2,bw,bh);fg.restore()}
raf=drops.length?requestAnimationFrame(tick):0}
function open(anim){const o=order().filter(b=>b[2]<1.02);if(!anim||calm){o.forEach(b=>gone.add(key(b[0],b[1])));paint();return}
paint();let i=0;const t0=performance.now(),step=t=>{const n=Math.min(o.length,Math.ceil(((t-t0)/1500)**1.6*o.length));let ch=false;while(i<n){ch=drop(o[i][0],o[i][1])||ch;i++}if(ch)paint();if(i<o.length)requestAnimationFrame(step)};setTimeout(()=>requestAnimationFrame(step),250)}
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,r=(e.clientY-b.top)/bh|0,c=Math.floor((x+(r%2?bw/2:0))/bw);if(drop(r,c))paint()});
$('#knock').addEventListener('click',()=>{const o=order();if(o.length){drop(o[0][0],o[0][1]);paint()}if(o.length<2){$('#knock').disabled=true;$('#knock').textContent='That’s as big as it gets'}});
size();open(true);let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth===w0&&innerWidth<=860)return;w0=innerWidth;const n=gone.size;size();open(false)});
document.fonts&&document.fonts.ready.then(()=>{if(Math.abs(hero.getBoundingClientRect().height-H)>2){size();open(false)}});

/* catering */
const li=[...document.querySelectorAll('.pad li')],q=new Map(li.map(e=>[e,0])),sum=$('#sum'),tot=$('#total'),copy=$('#copy');
const list=()=>li.filter(e=>q.get(e)).map(e=>`${q.get(e)} x ${e.dataset.n}`);
function tally(){let total=0,s=0;li.forEach(e=>{const n=q.get(e);total+=n*e.dataset.p;if(e.dataset.g==='s')s+=n;e.querySelector('output').textContent=n;e.querySelector('.m').disabled=!n;e.classList.toggle('on',n>0)});
const short=s>0&&s<10;copy.disabled=!total||short;copy.textContent='Copy the list';tot.textContent='$'+total.toLocaleString('en-CA');sum.textContent=!total?'Nothing picked yet':short?`Add ${10-s} more sandwich${s===9?'':'es'} to reach 10`:'Before tax';return total}
$('#pad').addEventListener('click',e=>{const b=e.target.closest('.step button');if(!b)return;const l=b.closest('li');q.set(l,Math.max(0,Math.min(99,q.get(l)+(b.className==='a'?1:-1))));tally()});
$('#pad').addEventListener('submit',e=>e.preventDefault());
copy.addEventListener('click',async()=>{const t=`Hi Buco! I’d like to order:\n${list().join('\n')}\nTotal on the menu: $${tally()}. When could it be ready?`;try{await navigator.clipboard.writeText(t);copy.textContent='Copied'}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();copy.textContent=document.execCommand('copy')?'Copied':'Try again';a.remove()}});
})();

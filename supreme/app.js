(()=>{'use strict';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 5 by 7 lamps a digit */
const F={0:'0111010001100011000110001100010111 0',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11111000100010000010000011000101110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'00110010001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010001001100',':':'0010100'};
F[0]='01110100011001110101110011000101110';
const lamp=new Image();lamp.src='assets/lamp.webp';
const boards=new Map;
function bits(t,cols){const w=[...t].reduce((a,c)=>a+(c===':'?1:5)+1,-1),m=new Uint8Array(cols*9);let x=Math.max(1,Math.floor((cols-w)/2));for(const c of t){const n=c===':'?1:5;for(let i=0;i<n*7;i++)if(F[c]&&F[c][i]==='1')m[(1+(i/n|0))*cols+x+i%n]=1;x+=n+1}return m}
function make(c){const cols=+c.dataset.c,b={c,cols,g:c.getContext('2d'),v:new Float32Array(cols*9),to:bits(c.dataset.l||'',cols),q:0};c.style.setProperty('--c',cols);boards.set(c,b);return b}
function size(b){const r=b.c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(w*9/b.cols);if(b.c.width!==w||b.c.height!==h){b.c.width=w;b.c.height=h}b.s=w/b.cols}
function draw(b){const{g,s,cols,v}=b;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#0b0c0f';g.fillRect(0,0,b.c.width,b.c.height);for(let i=0;i<v.length;i++){const x=i%cols*s,y=(i/cols|0)*s;if(v[i]<1)g.drawImage(lamp,96,0,96,96,x,y,s,s);if(v[i]>0){g.globalAlpha=v[i];g.drawImage(lamp,0,0,96,96,x,y,s,s);g.globalAlpha=1}}
g.globalCompositeOperation='lighter';for(let i=0;i<v.length;i++)if(v[i]>.05){const x=(i%cols+.5)*s,y=((i/cols|0)+.5)*s,k=g.createRadialGradient(x,y,s*.2,x,y,s*1.5);k.addColorStop(0,`rgba(255,120,20,${.34*v[i]})`);k.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=k;g.fillRect(x-s*1.5,y-s*1.5,s*3,s*3)}}
function go(b){if(b.q)return;const f=()=>{let k=0;for(let i=0;i<b.v.length;i++){const d=b.to[i]-b.v[i];if(d){b.v[i]=Math.abs(d)<.06?b.to[i]:b.v[i]+d*(d>0?.42:.2);k=1}}draw(b);b.q=k?requestAnimationFrame(f):0};b.q=requestAnimationFrame(f)}
function set(b,t){if(b.t===t)return;b.t=t;b.to=bits(t,b.cols);if(calm){b.v=Float32Array.from(b.to);if(b.s)draw(b)}else if(b.s)go(b)}
const all=[...document.querySelectorAll('canvas[data-c]')].map(make),[five,clock,four]=all,price=boards.get($('#price')),time=boards.get($('#time'));

/* Toronto time, and whether the door is open */
const P=()=>{const o={};for(const p of new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',weekday:'short',hourCycle:'h23'}).formatToParts(new Date))o[p.type]=p.value;return o};
const W=[[12,17],0,[11,19],[11,19],[11,20],[11,20],[11,20]],X={'2026-12-24':[11,18],'2026-12-25':0,'2026-12-26':0,'2026-12-31':[11,17],'2027-1-1':0,'2027-1-2':0},D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const f=h=>(h%12||12)+(h<12?' am':' pm');
function tick(){const p=P(),h=+p.hour,m=+p.minute;set(clock,(h%12||12)+':'+String(m).padStart(2,'0'));clock.c.setAttribute('aria-label',`${h%12||12}:${p.minute.padStart(2,'0')} ${h<12?'am':'pm'} in Toronto`);
const at=n=>{const d=new Date(Date.UTC(+p.year,p.month-1,+p.day+n)),k=`${d.getUTCFullYear()}-${d.getUTCMonth()+1}-${d.getUTCDate()}`;return[k in X?X[k]:W[d.getUTCDay()],D[d.getUTCDay()]]};
const[t]=at(0);let s;if(t&&h<t[0])s=`Opens at ${f(t[0])} today`;else if(t&&h<t[1])s=`Open until ${f(t[1])}`;else for(let i=1;i<9;i++){const[o,n]=at(i);if(o){s=i===1?`Opens at ${f(o[0])} tomorrow`:`Opens ${n} at ${f(o[0])}`;break}}
if($('#now').textContent!==s)$('#now').textContent=s}

/* call a cut */
const pick=$('#pick');
function call(){const i=pick.querySelector(':checked'),m=+i.dataset.m,l=`${m/60|0}:${String(m%60).padStart(2,'0')}`;$('#name').textContent=i.value;$('#up').textContent=+i.dataset.u?' and up':'';set(price,i.dataset.p);set(time,l);price.c.setAttribute('aria-label','$'+i.dataset.p+(+i.dataset.u?' and up':''));time.c.setAttribute('aria-label',i.parentNode.querySelector('.d').textContent)}
pick.addEventListener('change',call);pick.addEventListener('submit',e=>e.preventDefault());

lamp.decode().then(()=>{all.forEach(b=>{size(b);b.to.fill(0);draw(b)});tick();setInterval(tick,1000);call();
if(calm){set(five,'629');set(four,'2');all.forEach(draw)}
else{/* every lamp on, then the count */
five.v.fill(1);four.v.fill(1);draw(five);draw(four);let t0;const run=t=>{t0??=t;const k=Math.min(1,Math.max(0,(t-t0-350)/1700)),e=1-(1-k)**3;set(five,String(Math.round(629*e)));set(four,String(Math.round(2*e)));if(k<1)requestAnimationFrame(run)};requestAnimationFrame(run)}
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;all.forEach(b=>{size(b);draw(b)})})}).catch(()=>{});
})();

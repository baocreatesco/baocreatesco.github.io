const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=$('#hero'),h1=$('#h'),pile=$('#pile'),pcs=[...document.querySelectorAll('.pc')],nm=[...document.querySelectorAll('#names span')];
const seen=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
// icing sugar: grains fall, land on the letters or on the pastries, and stay there
const sug=$('#sug'),air=$('#air'),S=sug.getContext('2d'),A=air.getContext('2d');let W=0,H=0,mask=[],top0=[],G=[],small=false,dpr=1;
function solid(draw){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});draw(x);const d=x.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>130?1:0;return m}
function rel(e){const r=e.getBoundingClientRect(),q=hero.getBoundingClientRect();return[r.left-q.left,r.top-q.top,r.width,r.height]}
function build(){W=hero.clientWidth;H=hero.clientHeight;small=W<900;dpr=Math.min(2,devicePixelRatio||1);for(const c of[sug,air]){c.width=W*dpr;c.height=H*dpr;c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
 const cs=getComputedStyle(h1),b=rel($('#bl')),t=rel(h1);mask[0]=solid(x=>{x.font=`400 ${cs.fontSize} DG`;if('letterSpacing'in x)x.letterSpacing=cs.letterSpacing;const w=x.measureText('Menalon').width;x.fillText('Menalon',b[0]-w,b[1]+b[3])});
 mask[1]=solid(x=>pcs.forEach(p=>{const r=rel(p),i=p.firstChild;if(i.naturalWidth)x.drawImage(i,r[0],r[1],r[2],r[3])}));
 top0=[new Uint8Array(W),new Uint8Array(W)];G=[]}
const cap=()=>small?[5,6]:[13,11];
function stick(l,x,y,r){S.fillStyle=Math.random()<.25?'#e8eff2':'#fff';S.beginPath();S.arc(x,y,r,0,7);S.fill();const m=mask[l],R=Math.ceil(r*.7);for(let i=-R;i<=R;i++)for(let j=-R;j<=0;j++){const a=x+i|0,b=y+j|0;if(a>=0&&a<W&&b>=0&&b<H)m[b*W+a]=1}const q=x|0;for(let i=-1;i<2;i++)if(q+i>=0&&q+i<W&&top0[l][q+i]<250)top0[l][q+i]+=r*.42}
function grain(x,y,l,vy=1,vx=0){return{x,y,l,r:.7+Math.random()*(small?.9:1.7),vy:vy+Math.random()*1.4,vx:vx+(Math.random()-.5)*.5,p:Math.random()*9}}
function fall(g,k){g.vy=Math.min(g.vy+.045*k,2.2+g.r);g.p+=.03*k;g.vx*=.985;const nx=g.x+(g.vx+Math.sin(g.p)*.25)*k,ny=g.y+g.vy*k,n=Math.max(1,Math.ceil(ny-g.y));if(g.vy>0)for(let i=1;i<=n;i++){const x=nx|0,y=g.y+(ny-g.y)*i/n|0;if(x<0||x>=W||y<0||y>=H)continue;const L=g.l===2?[0,1]:[g.l];for(const l of L){if(mask[l][y*W+x]&&!(y>0&&mask[l][(y-1)*W+x])){if(top0[l][x]<cap()[l]){
   // roll to the lower side, so heaps look soft
   let a=x,b=y;for(let s=0;s<5;s++){const d=Math.random()<.5?-1:1,u=a+d*2;if(u>=0&&u<W&&b+2<H&&!mask[l][(b+1)*W+u]&&!mask[l][(b+2)*W+u]&&mask[l][Math.min(H-1,b+7)*W+u]){a=u;b+=2}else break}
   stick(l,a,b,g.r);return true}g.l=3}}}
 g.x=nx;g.y=ny;return ny>H+5}
function rain(n){for(let i=0;i<n;i++){const l=Math.random()<.42?0:1;G.push(grain(Math.random()*W,-10-Math.random()*60,l))}}
let ready=0,last=0;
function frame(n){const k=Math.min(3,(n-last)/16.7);last=n;if(ready&&seen(hero)&&!document.hidden){if(G.length<(small?260:620))rain(small?3:8);A.clearRect(0,0,W,H);A.fillStyle='#fff';for(let i=G.length;i--;){const g=G[i];if(fall(g,k)){G[i]=G[G.length-1];G.pop();continue}A.globalAlpha=g.l===3?.45:.9;A.fillRect(g.x-g.r*.7,g.y-g.r*.7,g.r*1.4,g.r*1.4)}A.globalAlpha=1}requestAnimationFrame(frame)}
// drop many grains at once without showing them: used for the first dusting and for reduced motion
function dust(n){for(let i=0;i<n;i++){const l=i%5<2?0:1,g=grain(Math.random()*W,0,l);g.vx=0;for(let s=0;s<900;s++)if(fall(g,3))break}}
let iw=0;function start(){build();dust(small?(calm?1500:500):(calm?5200:1500));iw=W;ready=1}
Promise.all([document.fonts.load('100px DG'),...pcs.map(p=>p.firstChild.decode().catch(()=>{}))]).then(()=>{start();if(!calm)requestAnimationFrame(n=>{last=n;frame(n)})});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(hero.clientWidth!==iw||Math.abs(hero.clientHeight-H)>4)start()},200)});
if(!calm){let lx=0,ly=0;hero.addEventListener('pointermove',e=>{const q=hero.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top,d=Math.hypot(x-lx,y-ly);lx=x;ly=y;if(ready&&G.length<1500)for(let i=0;i<Math.min(9,d/5);i++)G.push(grain(x+(Math.random()-.5)*54,y+Math.random()*12,2,.4))})}
// pick a pastry: it hops, shakes the sugar off and says its name
let auto=0;
function pick(p){const k=p.dataset.k;nm.forEach(n=>n.classList.toggle('on',n.dataset.k===k));if(calm)return;
 p.firstChild.animate([{transform:'none'},{transform:'scale(1.1,.84)',offset:.16},{transform:'translateY(-24%) scale(.95,1.07) rotate(-4deg)',offset:.46},{transform:'translateY(-22%) rotate(4deg)',offset:.58},{transform:'scale(1.09,.88)',offset:.82},{transform:'none'}],{duration:760,easing:'ease-in-out'});p.style.zIndex=2;setTimeout(()=>p.style.zIndex='',760);
 if(!ready)return;const r=rel(p),i=p.firstChild;S.save();S.globalCompositeOperation='destination-out';for(let d=0;d<=14;d+=3)S.drawImage(i,r[0],r[1]-d,r[2],r[3]);S.restore();
 for(let x=Math.max(0,r[0]|0);x<Math.min(W,r[0]+r[2]);x++)top0[1][x]=0;
 mask[1]=solid(x=>pcs.forEach(q=>{const r=rel(q);x.drawImage(q.firstChild,r[0],r[1],r[2],r[3])}));
 for(let n=0;n<(small?40:110);n++){const g=grain(r[0]+Math.random()*r[2],r[1]+Math.random()*r[3]*.4,1,-3.4*Math.random()-1.2,(Math.random()-.5)*4);G.push(g)}}
const mine=()=>{clearInterval(auto);$('#names').setAttribute('aria-live','polite')};
pcs.forEach(p=>{p.addEventListener('click',()=>{mine();pick(p)});p.addEventListener('focus',()=>{if(p.matches(':focus-visible')){mine();pick(p)}})});
if(!calm){let i=0;const o=[9,1,16,7,4,14,5,0,10,12,2,13];auto=setInterval(()=>{if(!document.hidden&&seen(pile))pick(pcs[o[i++%o.length]])},3600)}
// shelves: drag with the mouse, drift with the scroll
const uls=[...document.querySelectorAll('.sh ul')],glare=$('.glare'),phs=[...document.querySelectorAll('.ph')];
uls.forEach(u=>{let x=null,s=0,v=0;u.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){x=e.clientX;s=u.scrollLeft;v=0}});addEventListener('pointermove',e=>{if(x!==null){const n=s-(e.clientX-x);v=n-u.scrollLeft;u.scrollLeft=n}});addEventListener('pointerup',()=>{if(x===null)return;x=null;(function g(){if(Math.abs(v)<.5||x!==null)return;u.scrollLeft+=v;v*=.94;requestAnimationFrame(g)})()})});
let q=0;function look(){q=0;if(calm)return;const H=innerHeight,c=glare.parentNode.getBoundingClientRect();glare.style.setProperty('--g1',(((H-c.top)/(H+c.height))*150-40).toFixed(1));phs.forEach(p=>{const r=p.getBoundingClientRect();p.style.setProperty('--v',Math.max(-1,Math.min(1,(r.top+r.height/2-H/2)/H)).toFixed(3))})}
addEventListener('scroll',()=>q||(q=requestAnimationFrame(look)),{passive:true});look();
// the cake
const wd=[...document.querySelectorAll('.wd')],coin=$('#coin'),got=$('#got');let where=0,cuts=0,won=false;
function bake(){where=Math.floor(Math.random()*8);cuts=0;won=false;const a=(-90+(where+.5)*45)*Math.PI/180;coin.classList.remove('won');wd.forEach(w=>w.classList.remove('cut'));setTimeout(()=>{coin.style.setProperty('--cx',Math.cos(a));coin.style.setProperty('--cy',Math.sin(a))},calm?0:350);got.textContent='Eight slices, one coin.'}
wd.forEach((w,i)=>w.addEventListener('click',()=>{if(w.classList.contains('cut'))return;w.classList.add('cut');cuts++;if(i===where){won=true;coin.classList.add('won');got.textContent=cuts===1?'First try. That is a very lucky year.':`Found it in ${cuts} cuts. The lucky year is yours.`}else if(!won)got.textContent=cuts===7?'Only one slice left. Guess where it is.':'Just cake. Try the next one.'}));
{const a=(-90+22.5)*Math.PI/180;coin.style.setProperty('--cx',Math.cos(a));coin.style.setProperty('--cy',Math.sin(a))}bake();$('#again').addEventListener('click',bake);
$('#mail').addEventListener('click',async()=>{const b=$('#mail'),v=b.dataset.m,o=b.querySelector('.ok');try{await navigator.clipboard.writeText(v)}catch{const a=document.createElement('textarea');a.value=v;document.body.append(a);a.select();document.execCommand('copy');a.remove()}o.textContent='Copied';o.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>o.classList.remove('on'),1600)});
{const O={2:[9,18],3:[9,18],4:[9,18],5:[9,18],6:[9,18],0:[9,17]},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=N.indexOf(p.weekday),n=+p.hour+p.minute/60,h=O[d],f=x=>x>12?x-12+' pm':x+' am';let s;
if((p.month==='12'&&+p.day>23)||(p.month==='1'&&+p.day<3))s='Holiday week, call before you come';else if(h&&n>=h[0]&&n<h[1])s=`Open now, until ${f(h[1])}`;else if(h&&n<h[0])s='Opens today at 9 am';else{let k=d;do k=(k+1)%7;while(!O[k]);s=`Closed now, back ${k===(d+1)%7?'tomorrow':N[k]} at 9 am`}
$('#now').textContent=s;document.querySelectorAll('tbody tr')[d===0?1:d===1?2:0].classList.add('is')}

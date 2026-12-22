(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)');
const stage=$('.stage'),wheel=$('.wheel'),num=$('#num'),wait=t=>new Promise(r=>setTimeout(r,t));
const at={"hanoi": [0.4363, 0.4449], "hue": [0.5365, 0.6152], "danang": [0.5522, 0.6423], "nhatrang": [0.6409, 0.7911], "saigon": [0.7039, 0.8999]},city=$$('.cities button'),code={};city.forEach(b=>code[b.dataset.c]=$('small',b).textContent);
let run=0,typed='';
// one digit: the wheel turns to the finger stop and springs back, as far as that digit is from it
const turn=async d=>{const a=d?62+28*d:342;const w=wheel.animate([{transform:'rotate(0)',easing:'cubic-bezier(.4,0,.6,1)'},{transform:`rotate(${a}deg)`,offset:.56,easing:'cubic-bezier(.45,0,.75,1)'},{transform:'rotate(0)'}],{duration:260+a*1.75});try{await w.finished}catch{}};
const show=c=>{city.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));$$('.call').forEach(e=>e.classList.toggle('on',e.dataset.c===c));num.textContent='+84 '+code[c]};
const ring=async(c,me)=>{const k=getComputedStyle($('.line.t')).display==='none'?0:1,p=$$('.line path')[k],f=at[c][k];await p.animate([{strokeDashoffset:.035,opacity:1},{strokeDashoffset:-f+.02,opacity:1}],{duration:380+f*900,easing:'cubic-bezier(.35,0,.4,1)'}).finished;if(me===run)show(c)};
const call=async c=>{const me=++run;typed='';wheel.getAnimations().forEach(a=>a.cancel());if(calm.matches)return show(c);
 stage.classList.add('dialing');city.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c&&false));num.textContent='+84';
 for(const d of code[c]){await turn(+d);if(me!==run)return;num.textContent+=(num.textContent.length<4?' ':'')+d}
 await ring(c,me);if(me===run)stage.classList.remove('dialing')};
city.forEach(b=>b.addEventListener('click',()=>call(b.dataset.c)));
// dialing by hand, one hole at a time
$('.dial').addEventListener('click',async e=>{const b=e.target.closest('b');if(!b)return;const me=++run,d=b.dataset.d;typed=(typed+d).slice(-3);stage.classList.add('dialing');num.textContent='+84 '+typed;wheel.getAnimations().forEach(a=>a.cancel());if(!calm.matches)await turn(+d);if(me!==run)return;
 const hit=Object.keys(code).find(c=>code[c]===typed);if(hit){typed='';if(calm.matches)show(hit);else await ring(hit,me);if(me===run)stage.classList.remove('dialing')}
 else if(typed.length>2||!Object.values(code).some(c=>c.startsWith(typed))){typed='';num.textContent=H.lang==='vi'?'Chưa có ai nghe máy':'No answer. Try a city';await wait(1700);if(me===run){show($('.call.on').dataset.c);stage.classList.remove('dialing')}}});
// the menu: tabs lift the pages above them
const pg=$$('.pg'),pad=$('.pad'),fit=()=>{pad.style.setProperty('--h','0px');const h=Math.max(...pg.map(p=>$('.bd',p).scrollHeight));pad.style.setProperty('--h',h+14+'px')};
const flip=n=>{pg.forEach((p,i)=>{p.classList.toggle('up',i<n);p.classList.toggle('on',i===n);$('h2 button',p).setAttribute('aria-expanded',i===n)});$$('.set').forEach((s,i)=>s.classList.toggle('on',i===n));$('#back').classList.toggle('on',n>0)};
$('#back').addEventListener('click',()=>{flip(0);$('[data-p="0"]').focus({preventScroll:true})});
pg.forEach((p,i)=>$('h2 button',p).addEventListener('click',()=>flip(i)));
// the lede sits above the phone on small screens
const lede=()=>stage.style.setProperty('--say',innerWidth<861?$('.say').offsetHeight+18+'px':'0px');
const size=()=>{lede();fit()};let W=0;addEventListener('resize',()=>{if(W!==innerWidth){W=innerWidth;size()}});document.fonts.ready.then(size);size();
// opening hours, Toronto time
const hours=()=>{const o={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(p=>o[p.type]=p.value);const short=d=>['12-24','12-25','12-26','12-31','01-01'].includes(d),end=short(o.month+'-'+o.day)?17:18,h=+o.hour,s=h<10?['Opens at 10 today','Hôm nay mở cửa lúc 10h']:h<end?[`Open now, until ${end-12}`,`Đang mở cửa đến ${end}h`]:['Closed now, back at 10 tomorrow','Đã đóng cửa, mai mở lúc 10h'];$('#open .en').textContent=s[0];$('#open .vi').textContent=s[1]};hours();setInterval(hours,3e4);
const say=v=>{H.lang=v?'vi':'en';$('#lang').textContent=v?'English':'Tiếng Việt';$('#lang').lang=v?'en':'vi';size()};$('#lang').addEventListener('click',()=>say(H.lang!=='vi'));
if(!calm.matches)addEventListener('load',()=>setTimeout(()=>run||call('hanoi'),500));
})();

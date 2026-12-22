(()=>{
const $=s=>document.querySelector(s);
// Breakfast: circle your eggs and meat, the plate follows
const form=$('.paper'),glass=$('.glass'),order=$('#order');
const E={'Sunny side up':'sunny','Over easy':'over','Scrambled':'scrambled'},M={Bacon:'bacon',Ham:'ham',Sausages:'sausage'};
const src=(e,m)=>`assets/b-${E[e]}-${M[m]}`;
const make=(e,m)=>{const i=new Image();i.sizes='(max-width:899px) 100vw, 60vw';i.srcset=`${src(e,m)}-s.webp 760w,${src(e,m)}.webp 1300w`;i.src=src(e,m)+'.webp';return i};
const pick=()=>[form.eggs.value,form.meat.value];
let turn=0;
const serve=async()=>{
 const[e,m]=pick(),me=++turn,line=`3 eggs ${e.toLowerCase()} with ${m.toLowerCase()}`;
 if(order.textContent!==line)order.textContent=line;
 const i=make(e,m);try{await i.decode()}catch{return}
 if(me!==turn)return;
 i.id='plate';i.className='in-b';i.alt=`Oval white plate with three ${e.toLowerCase()} eggs, ${m.toLowerCase()}, home fries and toast, beside a mug of coffee`;
 const old=[...glass.querySelectorAll('img')];old.forEach(o=>{o.removeAttribute('id');o.alt=''});
 glass.insertBefore(i,$('.neon'));setTimeout(()=>old.forEach(o=>o.remove()),360);
};
form.addEventListener('change',serve);form.addEventListener('submit',e=>e.preventDefault());
if(pick().join()!=='Sunny side up,Bacon')serve(); // the browser kept an earlier choice
// Fetch the other plates once someone shows interest
const warm=()=>{for(const e in E)for(const m in M)make(e,m)};
['pointerenter','focusin','touchstart'].forEach(t=>form.addEventListener(t,warm,{once:true,passive:true}));

// The menu board lights up panel by panel, once
const pics=[...document.querySelectorAll('.panel')].filter(p=>p.querySelector('.pic'));
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const o=new IntersectionObserver(l=>l.filter(x=>x.isIntersecting).forEach((x,n)=>{x.target.style.setProperty('--d',n*.17+'s');x.target.classList.replace('wait','lit');o.unobserve(x.target)}),{rootMargin:'0px 0px -22% 0px'});
 pics.forEach(p=>{p.classList.add('wait');o.observe(p)});
}

// Toronto time. 9 am to 9 pm every day.
const say=()=>{
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,+v.value]));
 const open=p.hour>=9&&p.hour<21,xmas=p.month===12&&p.day>=24&&p.day<=26;
 const t=open?'Open, until 9 pm':p.hour<9?'Closed, opens today at 9 am':'Closed, opens tomorrow at 9 am';
 $('[data-shop]').textContent=t+(xmas?'. Holiday hours may differ, so call first':'');
 $('[data-neon]').classList.toggle('off',!open);$('.neon span').textContent=open?'Open':'Closed';$('[data-neon-t]').textContent=t;
};
say();setInterval(say,30000);
})();

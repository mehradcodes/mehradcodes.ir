const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
e.target.querySelectorAll('.bar i').forEach(b=>b.style.width=b.dataset.w+'%');
e.target.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count,t0=performance.now();
const tick=t=>{const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(end*p).toLocaleString('fa-IR');if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
io.unobserve(e.target)}),{threshold:.18});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('.card').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateX(${-y*7}deg) rotateY(${x*7}deg) translateY(-5px)`});c.addEventListener('pointerleave',()=>c.style.transform='')});
document.querySelectorAll('.btn,.cta').forEach(b=>b.addEventListener('click',e=>{const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';const d=Math.max(r.width,r.height);s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)}));
document.querySelectorAll('a[href^="https://t.me"]').forEach(a=>a.addEventListener('click',()=>{const t=document.createElement('div');t.className='toast';t.textContent='در حال باز کردن تلگرام…';document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),400)},2200)}));

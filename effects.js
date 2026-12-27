(() => {
 const hero=document.querySelector('.hero'), actions=document.querySelector('.header-actions');
 if(!hero||!actions)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!reduced.matches, visible=true, frame=0, last=0, w=0,h=0,scale=1,ox=0,oy=0;
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='motion-toggle';actions.prepend(toggle);
 const scene=document.createElement('div');scene.className='hall-scene';scene.setAttribute('aria-hidden','true');hero.prepend(scene);
 const canvas=document.createElement('canvas');canvas.className='hall-effects';canvas.setAttribute('aria-hidden','true');hero.prepend(canvas);
 const ctx=canvas.getContext('2d');
 const rose=document.createElement('button');rose.type='button';rose.className='hall-rose';
 rose.setAttribute('aria-label','Rotate rose window');rose.setAttribute('aria-pressed','false');
 const icon=document.createElement('img');icon.src='./stained-rose.svg';icon.alt='';rose.append(icon);hero.append(rose);
 rose.addEventListener('click',()=>rose.setAttribute('aria-pressed',String(rose.getAttribute('aria-pressed')!=='true')));
 const drops=Array.from({length:105},()=>({x:Math.random(),y:Math.random(),speed:.35+Math.random()*.65}));
 // Positions correspond to candles and wet floor in the uploaded image.
 const candles=[[.087,.56],[.12,.58],[.28,.55],[.31,.54],[.47,.54],[.41,.66],[.43,.68],[.13,.83],[.16,.85],[.84,.73],[.87,.72]];
 function resize(){
  const r=hero.getBoundingClientRect();w=r.width;h=r.height;
  const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  const sr=scene.getBoundingClientRect(),hr=hero.getBoundingClientRect();
  scale=Math.max(sr.width/2688,sr.height/1512);
  ox=sr.left-hr.left+(sr.width-2688*scale)*(w<=650?.61:.5);
  oy=sr.top-hr.top+(sr.height-1512*scale)*(w<=650?.5:.48);
 }
 function draw(t){
  frame=0;if(!enabled||!visible||document.hidden)return;
  if(last&&t-last<32){frame=requestAnimationFrame(draw);return}
  const dt=Math.min(60,t-(last||t));last=t;ctx.clearRect(0,0,w,h);
  const sceneRect=scene.getBoundingClientRect(),heroRect=hero.getBoundingClientRect();
  ctx.save();ctx.beginPath();ctx.rect(sceneRect.left-heroRect.left,sceneRect.top-heroRect.top,sceneRect.width,sceneRect.height);ctx.clip();
  ctx.lineWidth=1;
  for(const p of drops){
   p.y+=dt*.00038*p.speed;p.x-=dt*.000035*p.speed;
   if(p.y>1){p.y=0;p.x=Math.random()}
   const x=((p.x%1+1)%1)*w,y=p.y*h;
   ctx.strokeStyle='rgba(172,216,231,'+(.05+p.speed*.10)+')';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4*p.speed,y+15*p.speed);ctx.stroke();
  }
  candles.forEach(([u,v],i)=>{
   const x=ox+u*2688*scale,y=oy+v*1512*scale;
   const a=.13+.045*Math.sin(t*.002+i*2)+.018*Math.sin(t*.006+i);
   const rad=Math.max(12,28*scale),g=ctx.createRadialGradient(x,y,0,x,y,rad);
   g.addColorStop(0,'rgba(255,190,100,'+a+')');g.addColorStop(1,'rgba(255,150,60,0)');
   ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
  });
  for(let i=0;i<9;i++){
   const x=w*(.18+i*.084),y=h*(.83+Math.sin(t*.0007+i)*.025);
   ctx.strokeStyle='rgba(139,211,223,.075)';ctx.beginPath();ctx.ellipse(x,y,15+8*Math.sin(t*.001+i),1.5,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();frame=requestAnimationFrame(draw);
 }
 function update(){
  document.body.classList.toggle('motion-off',!enabled);
  toggle.textContent=enabled?'Motion on':'Motion off';toggle.setAttribute('aria-pressed',String(enabled));
  if(frame)cancelAnimationFrame(frame);frame=0;last=0;
  if(enabled&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
  else ctx.clearRect(0,0,w,h);
 }
 toggle.addEventListener('click',()=>{enabled=!enabled;update()});
 reduced.addEventListener('change',e=>{enabled=!e.matches;update()});
 new ResizeObserver(resize).observe(hero);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(hero);
 document.addEventListener('visibilitychange',update);
 let pending=false;
 addEventListener('scroll',()=>{
  if(pending||!enabled)return;pending=true;
  requestAnimationFrame(()=>{hero.style.setProperty('--scene-y',Math.min(22,scrollY*.04)+'px');pending=false});
 },{passive:true});
 hero.addEventListener('pointermove',e=>{
  if(!enabled||e.pointerType==='touch'||w<=650)return;
  const r=hero.getBoundingClientRect();
  hero.style.setProperty('--scene-x',((e.clientX-r.left)/r.width-.5)*18+'px');
  hero.style.setProperty('--scene-tilt-x',((.5-(e.clientY-r.top)/r.height)*1.3)+'deg');
  hero.style.setProperty('--scene-tilt-y',(((e.clientX-r.left)/r.width-.5)*1.8)+'deg');
 });
 hero.addEventListener('pointerleave',()=>{
  hero.style.setProperty('--scene-x','0px');
  hero.style.setProperty('--scene-tilt-x','0deg');
  hero.style.setProperty('--scene-tilt-y','0deg');
 });
 document.addEventListener('pointermove',e=>{
  const card=e.target.closest('.card');
  if(!card||!enabled||e.pointerType==='touch')return;
  const r=card.getBoundingClientRect();
  card.style.setProperty('--tilt-x',((.5-(e.clientY-r.top)/r.height)*7)+'deg');
  card.style.setProperty('--tilt-y',(((e.clientX-r.left)/r.width-.5)*7)+'deg');
 });
 document.addEventListener('pointerout',e=>{
  const card=e.target.closest('.card');
  if(card&&!card.contains(e.relatedTarget)){card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y')}
 });
 // Animate gallery changes and viewer navigation when supported.
 document.addEventListener('click',e=>{
  if(!enabled||!document.startViewTransition)return;
  const link=e.target.closest('a[href^="#"]');
  if(link&&['#entrance','#collection','#studio'].includes(link.getAttribute('href'))&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   const hash=link.getAttribute('href'),target=document.querySelector(hash);
   if(!target)return;
   e.preventDefault();
   document.documentElement.classList.add('room-navigation');
   const t=document.startViewTransition(()=>{
    history.pushState(null,'',hash);
    target.scrollIntoView({behavior:'instant',block:'start'});
   });
   t.finished.finally(()=>document.documentElement.classList.remove('room-navigation'));
   return;
  }
  if(e.target.closest('[data-category],#more,#viewer-next,#viewer-prev')){
   document.documentElement.classList.add('gallery-transition');
   // The existing handlers run during this click, then capture the updated view.
   const t=document.startViewTransition(()=>{});
   t.finished.finally(()=>document.documentElement.classList.remove('gallery-transition'));
  }
 },true);
 resize();update();
})();

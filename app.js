(() => {
 const works=window.GALLERY || [];
 const $=id=>document.getElementById(id);
 const media=(id,w)=>'./media/'+id+'-'+w+'.webp';
 const byId=id=>works.find(w=>w.id===id);
 const categories=['All','Portraits','Exhibitions','Art & process'];
 let category='All', expanded=false, current=null, viewing=[], slide=0;
 const slides=['01','06','22'];
 const filtered=()=>category==='All'?works:works.filter(w=>w.category===category);
 function node(tag,cls,text){
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(text!==undefined) el.textContent=text;
  return el;
 }
 function render(){
  const list=filtered(), visible=expanded?list:list.slice(0,11);
  const fragment=document.createDocumentFragment();
  visible.forEach(w=>{
   const button=node('button','card'); button.type='button'; button.dataset.open=w.id;
   button.setAttribute('aria-label','Open '+w.title);
   const frame=node('div','card-media'), img=node('img');
   img.src=media(w.id,480); img.srcset=media(w.id,480)+' 480w, '+media(w.id,900)+' 900w';
   img.sizes='(max-width:650px) 45vw, (max-width:900px) 30vw, 23vw';
   img.alt=w.alt; img.loading='lazy'; img.decoding='async';
   frame.append(img,node('span','card-index',w.id));
   const caption=node('div','card-caption');
   caption.append(node('strong','',w.title),node('small','',w.category));
   button.append(frame,caption); fragment.append(button);
  });
  $('gallery').replaceChildren(fragment);
  $('shown').textContent='Showing '+visible.length+' of '+list.length+' works';
  $('more').hidden=list.length<=11;
  $('more').textContent=expanded?'Show fewer works':'View all '+list.length+' works ↓';
  document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
 }
 function selectCategory(value){
  if(!categories.includes(value)) return;
  category=value; expanded=false; render();
 }
 document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>selectCategory(b.dataset.category)));
 $('more').addEventListener('click',()=>{
  expanded=!expanded; render();
  if(!expanded) $('collection').scrollIntoView({block:'start'});
 });
 function setSlide(index){
  slide=(index+slides.length)%slides.length;
  const w=byId(slides[slide]); if(!w)return;
  $('hero-photo').src=media(w.id,900); $('hero-photo').alt=w.alt;
  $('hero-caption').textContent=w.title;
  $('slide-count').textContent=String(slide+1).padStart(2,'0')+' / 03';
 }
 $('prev-slide').addEventListener('click',()=>setSlide(slide-1));
 $('next-slide').addEventListener('click',()=>setSlide(slide+1));
 const dialog=$('lightbox');
 function showImage(id){
  const w=byId(id); if(!w)return;
  current=id; $('viewer-photo').src=media(id,1500); $('viewer-photo').alt=w.alt;
  $('viewer-title').textContent=w.title;
  $('viewer-meta').textContent=w.category+' · '+(viewing.findIndex(x=>x.id===id)+1)+' / '+viewing.length;
 }
 function openImage(id,studio){
  viewing=studio?works:filtered();
  if(!viewing.some(w=>w.id===id)) viewing=works;
  showImage(id); if(!dialog.open) dialog.showModal();
 }
 function step(delta){
  const i=viewing.findIndex(w=>w.id===current);
  if(i>=0) showImage(viewing[(i+delta+viewing.length)%viewing.length].id);
 }
 document.addEventListener('click',e=>{
  const open=e.target.closest('[data-open]');
  if(open){openImage(open.dataset.open,!!open.closest('.studio'));return}
  const filter=e.target.closest('[data-filter]');
  if(filter) selectCategory(filter.dataset.filter);
 });
 $('close-viewer').addEventListener('click',()=>dialog.close());
 $('viewer-prev').addEventListener('click',()=>step(-1));
 $('viewer-next').addEventListener('click',()=>step(1));
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 });
 let touchX=null;
 $('viewer-photo').addEventListener('touchstart',e=>{touchX=e.changedTouches[0].screenX},{passive:true});
 $('viewer-photo').addEventListener('touchend',e=>{
  if(touchX===null)return;
  const dx=e.changedTouches[0].screenX-touchX;
  if(Math.abs(dx)>50)step(dx<0?1:-1); touchX=null;
 },{passive:true});
 const menu=$('menu'), nav=$('navigation');
 function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
 menu.addEventListener('click',()=>{
  const open=menu.getAttribute('aria-expanded')!=='true';
  menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
 });
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
 const theme=$('theme');
 function applyTheme(light){
  document.body.classList.toggle('light',light);
  theme.setAttribute('aria-label','Switch to '+(light?'dark':'light')+' theme');
  document.querySelector('meta[name="theme-color"]').content=light?'#f4ede0':'#19151b';
 }
 try{applyTheme(localStorage.getItem('painted-hall-theme')==='light')}catch{applyTheme(false)}
 theme.addEventListener('click',()=>{
  const light=!document.body.classList.contains('light');applyTheme(light);
  try{localStorage.setItem('painted-hall-theme',light?'light':'dark')}catch{}
 });
 render();
})();

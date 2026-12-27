(() => {
 const bar=document.querySelector('.filter-bar'),viewer=document.querySelector('.viewer');
 const photo=document.getElementById('viewer-photo'),gallery=document.getElementById('gallery');
 if(!bar||!viewer||!photo||!gallery)return;
 const presets=[
  ['Original',0,1,1,0,0,1],['Noir',100,0,1.3,0,0,1],
  ['Cyanotype',65,1.5,1.15,1,165,1],['Warm film',15,1.15,1.12,.35,0,1.04],
  ['Gothic',20,1.5,1.35,.12,300,.82],['Painterly',12,1.65,1.18,.18,15,1.06]
 ];
 let global={preset:0,strength:100}, individual={}, active='';
 function filter({preset,strength}){
  if(!preset||!strength)return 'none';
  const [,gray,sat,contrast,sep,hue,bright]=presets[preset],k=strength/100;
  return 'grayscale('+gray*k+'%) saturate('+(1+(sat-1)*k)+') contrast('+(1+(contrast-1)*k)+') sepia('+sep*k*100+'%) hue-rotate('+hue*k+'deg) brightness('+(1+(bright-1)*k)+')'+(preset===5?' url(#paint-grain)':'');
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');
 svg.style.position='absolute';
 svg.innerHTML='<defs><filter id="paint-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".14" numOctaves="2" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
 document.body.append(svg);
 const make=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el};
 function build(ind){
  const panel=make('div','photo-filters '+(ind?'individual-filters':'collection-filters'));
  const title=make('strong','');title.textContent=ind?'This photo':'Gallery effects';panel.append(title);
  const buttons=make('div','preset-buttons');panel.append(buttons);
  presets.forEach(([name],i)=>{
   const b=make('button','');b.type='button';b.textContent=name;b.dataset.preset=i;
   b.addEventListener('click',()=>{
    if(ind&&active)individual[active]={...state(true),preset:i};
    else {global={...global,preset:i};individual={}}
    apply();
   });buttons.append(b);
  });
  const label=make('label','');label.textContent='Intensity ';
  const range=make('input','');range.type='range';range.min=0;range.max=100;label.append(range);panel.append(label);
  range.addEventListener('input',()=>{
   if(ind&&active)individual[active]={...state(true),strength:+range.value};
   else {global={...global,strength:+range.value};individual={}}
   apply();
  });
  const status=make('span','effect-status');status.setAttribute('aria-live','polite');panel.append(status);
  if(ind){
   const reset=make('button','reset-photo');reset.type='button';reset.textContent='Use gallery effect';
   reset.addEventListener('click',()=>{delete individual[active];apply()});panel.append(reset);
   viewer.append(panel);
  }else bar.after(panel);
  return panel;
 }
 function state(ind){return ind&&individual[active]?individual[active]:global}
 const panels=[build(false),build(true)];
 const compare=make('div','compare-controls'),label=make('label','');
 const enabled=make('input','');enabled.type='checkbox';label.append(enabled,document.createTextNode(' Before / after'));
 const slider=make('input','');slider.type='range';slider.min=0;slider.max=100;slider.value=50;slider.setAttribute('aria-label','Before and after split');
 compare.append(label,slider);viewer.append(compare);
 const imageBox=photo.parentElement,original=make('img','original-overlay');
 original.alt='';original.setAttribute('aria-hidden','true');imageBox.append(original);
 function compareUpdate(){
  original.src=photo.src;original.hidden=!enabled.checked;
  original.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)';
  slider.hidden=!enabled.checked;
 }
 enabled.addEventListener('change',compareUpdate);slider.addEventListener('input',compareUpdate);
 function apply(){
  document.documentElement.style.setProperty('--photo-filter',filter(global));
  gallery.querySelectorAll('[data-open]').forEach(card=>{
   const s=individual[card.dataset.open];
   if(s)card.style.setProperty('--photo-filter',filter(s));else card.style.removeProperty('--photo-filter');
  });
  imageBox.style.setProperty('--photo-filter',filter(state(true)));
  panels.forEach((p,i)=>{
   const s=state(!!i);
   p.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.preset===s.preset)));
   p.querySelector('input').value=s.strength;
   p.querySelector('.effect-status').textContent=presets[s.preset][0]+' · '+s.strength+'%';
  });
  compareUpdate();
 }
 function syncPhoto(){
  const match=photo.getAttribute('src')?.match(/\/(\d+)-\d+\.webp/);
  active=match?match[1]:'';apply();
 }
 new MutationObserver(syncPhoto).observe(photo,{attributes:true,attributeFilter:['src']});
 new MutationObserver(apply).observe(gallery,{childList:true});
 syncPhoto();
})();

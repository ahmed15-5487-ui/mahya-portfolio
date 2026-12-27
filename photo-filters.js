(() => {
 const bar=document.querySelector('.filter-bar'),viewer=document.querySelector('.viewer');
 if(!bar||!viewer)return;
 const presets=[
  ['Original',0,1,1,0,0,1],
  ['Noir',100,0,1.3,0,0,1],
  ['Cyanotype',65,1.5,1.15,1,165,1],
  ['Warm film',15,1.15,1.12,.35,0,1.04],
  ['Gothic',20,1.5,1.35,.12,300,.82],
  ['Painterly',12,1.65,1.18,.18,15,1.06]
 ];
 let chosen=0, strength=100;
 function build(parent,viewerMode){
  const panel=document.createElement('div');panel.className='photo-filters';
  const title=document.createElement('strong');title.textContent='Image effects';panel.append(title);
  const buttons=document.createElement('div');buttons.className='preset-buttons';panel.append(buttons);
  presets.forEach(([name],i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.preset=i;
   b.addEventListener('click',()=>{chosen=i;apply()});buttons.append(b);
  });
  const label=document.createElement('label');label.textContent='Intensity ';
  const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=100;
  label.append(range);panel.append(label);
  range.addEventListener('input',()=>{strength=Number(range.value);apply()});
  const status=document.createElement('span');status.className='effect-status';status.setAttribute('aria-live','polite');panel.append(status);
  if(viewerMode) viewer.append(panel);else bar.after(panel);
 }
 function apply(){
  const [name,gray,sat,contrast,sep,hue,bright]=presets[chosen],k=strength/100;
  const filter='grayscale('+gray*k+'%) saturate('+(1+(sat-1)*k)+') contrast('+(1+(contrast-1)*k)+') sepia('+(sep*k*100)+'%) hue-rotate('+hue*k+'deg) brightness('+(1+(bright-1)*k)+')';
  document.documentElement.style.setProperty('--photo-filter',filter);
  document.querySelectorAll('.photo-filters').forEach(p=>{
   p.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.preset)===chosen)));
   p.querySelector('input').value=strength;
   p.querySelector('.effect-status').textContent=name+' · '+strength+'%';
  });
 }
 build(bar,false);build(viewer,true);apply();
})();

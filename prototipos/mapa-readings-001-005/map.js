import { readings, paths } from './data.js';

const copy = {
  es: {
    prototype:'prototipo / 001–005', title:'Una imagen, cinco preguntas', info:'Sobre la fotografía',
    hint:'Cinco maneras de mirar', field:'Santiago de Chile / 2019',
    follow:'Seguir esta pregunta', local:'Prueba local · no publicada',
    credit:'Foto: SRiffo, Plaza de la Dignidad, 13.12.2019. Recortes y capas: intervenciones de TSIL, no fotografías adicionales. Adaptaciones de la imagen bajo CC BY-SA 4.0.',
    source:'Fuente y licencia ↗', read:'Leer el reading ↗',
    original:'Ver original', return:'Volver a la lectura', move:'Arrastra sobre la foto para mover el encuadre',
    visual:'Fotografía intervenida que cambia con cada lectura', nav:'Cinco lecturas', failed:'No se pudo cargar la fotografía'
  },
  en: {
    prototype:'prototype / 001–005', title:'One image, five questions', info:'About the photograph',
    hint:'Five ways of looking', field:'Santiago, Chile / 2019',
    follow:'Follow this question', local:'Local test · unpublished',
    credit:'Photo: SRiffo, Plaza de la Dignidad, 13 Dec 2019. Crops and layers are TSIL interventions, not additional photographs. Image adaptations under CC BY-SA 4.0.',
    source:'Source and license ↗', read:'Read the reading ↗',
    original:'View original', return:'Return to reading', move:'Drag across the photograph to move the frame',
    visual:'Photograph changing with each reading', nav:'Five readings', failed:'The photograph could not be loaded'
  }
};
const $=id=>document.getElementById(id);
const canvas=$('field'), imageArea=$('image-area'), nav=$('reading-nav'), pathList=$('path-list');
const originalButton=$('original-toggle');
const photograph=new Image();
photograph.src='./protesta-plaza-dignidad-sriffo.jpg';
let savedLanguage;
try{savedLanguage=localStorage.getItem('tsil-lang');}catch(error){}
let language=savedLanguage==='en'?'en':'es';
let selected='001', showOriginal=false, imageReady=false;
let focus={x:500,y:370};
let dragging=false;
const W=1000,H=740;
const imageTop=0,imageHeight=H;

function photo(ctx,x=0,y=imageTop,w=W,h=imageHeight){
  const sourceAspect=photograph.naturalWidth/photograph.naturalHeight;
  const targetAspect=w/h;
  let sx=0,sy=0,sw=photograph.naturalWidth,sh=photograph.naturalHeight;
  if(sourceAspect>targetAspect){sw=sh*targetAspect;sx=(photograph.naturalWidth-sw)/2;}
  else{sh=sw/targetAspect;sy=(photograph.naturalHeight-sh)/2;}
  ctx.drawImage(photograph,sx,sy,sw,sh,x,y,w,h);
}
function background(ctx){
  ctx.fillStyle='#e7e2d9';ctx.fillRect(0,0,W,H);
}
function line(ctx,x1,y1,x2,y2){
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}
function label(ctx,text,x,y){
  ctx.font='600 13px Arial, sans-serif';ctx.fillText(text,x,y);
}
function drawImage(mode){
  const surface=document.createElement('canvas');
  surface.width=W;surface.height=H;
  const ctx=surface.getContext('2d');
  background(ctx);
  if(showOriginal){photo(ctx);return surface;}
  if(mode==='001'){
    // El retrato vertical es un recorte de la misma toma, nunca una segunda fotografía.
    photo(ctx);
    ctx.fillStyle='rgba(15,15,13,.28)';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.strokeRect(28,78,608,552);
    ctx.fillStyle='#fff';label(ctx,'IMAGEN COMPLETA',43,107);
    const sx=980,sw=1030;
    ctx.fillStyle='rgba(12,12,10,.63)';ctx.fillRect(676,64,298,585);
    ctx.drawImage(photograph,sx,0,sw,photograph.naturalHeight,691,80,268,512);
    ctx.strokeStyle='#ee4a20';ctx.lineWidth=3;ctx.strokeRect(691,80,268,512);
    ctx.fillStyle='#fff';label(ctx,'RECORTE VERTICAL',692,625);
  }else if(mode==='002'){
    photo(ctx);
    ctx.fillStyle='rgba(18,18,16,.76)';ctx.fillRect(0,imageTop,W,imageHeight);
    const x=Math.max(8,Math.min(W-548,focus.x-270));
    const y=Math.max(imageTop+8,Math.min(imageTop+imageHeight-365,focus.y-177));
    ctx.save();ctx.beginPath();ctx.rect(x,y,540,355);ctx.clip();photo(ctx);ctx.restore();
    ctx.strokeStyle='#f0eee7';ctx.lineWidth=2;ctx.strokeRect(x,y,540,355);
    ctx.strokeStyle='#ee4a20';ctx.lineWidth=6;
    [[x,y,1,1],[x+540,y,-1,1],[x,y+355,1,-1],[x+540,y+355,-1,-1]].forEach(([px,py,a,b])=>{
      line(ctx,px,py,px+a*35,py);line(ctx,px,py,px,py+b*35);
    });
  }else if(mode==='003'){
    photo(ctx);
    ctx.fillStyle='rgba(17,17,15,.88)';ctx.fillRect(0,552,W,188);
    ctx.fillStyle='#f0eee7';ctx.font='600 32px Arial, sans-serif';
    ctx.fillText('13.12.2019',32,603);
    ctx.font='17px Arial, sans-serif';ctx.fillText('PLAZA DE LA DIGNIDAD · SANTIAGO',32,638);
    ctx.fillText('SRiffo / WIKIMEDIA COMMONS',32,669);
    ctx.strokeStyle='#ee4a20';ctx.lineWidth=4;line(ctx,32,705,966,705);
    ctx.fillStyle='#ee4a20';ctx.fillRect(32,705,154,4);
  }else if(mode==='004'){
    photo(ctx);
    ctx.fillStyle='rgba(16,16,14,.32)';ctx.fillRect(0,imageTop,W,imageHeight);
    ctx.save();ctx.beginPath();ctx.rect(151,125,690,445);ctx.clip();
    ctx.globalAlpha=.88;photo(ctx,24,52,1000,740);ctx.restore();
    ctx.strokeStyle='#eee9df';ctx.lineWidth=2;ctx.strokeRect(151,125,690,445);
    ctx.strokeStyle='#ee4a20';ctx.lineWidth=2;ctx.strokeRect(173,146,690,445);
    ctx.fillStyle='#eee9df';label(ctx,'REGISTRO / 2019',28,88);
    label(ctx,'LECTURA / AHORA',730,636);
    ctx.strokeStyle='#eee9df';ctx.lineWidth=1;line(ctx,50,106,800,606);
  }else{
    photo(ctx);
    ctx.fillStyle='rgba(15,15,13,.18)';ctx.fillRect(0,imageTop,W,imageHeight);
    ctx.strokeStyle='rgba(240,238,231,.61)';ctx.lineWidth=1;
    for(let x=0;x<=W;x+=62.5)line(ctx,x,imageTop,x,imageTop+imageHeight);
    for(let y=imageTop;y<=imageTop+imageHeight;y+=55.33)line(ctx,0,y,W,y);
    const x=Math.max(7,Math.min(668,focus.x-165));
    const y=Math.max(imageTop+7,Math.min(imageTop+imageHeight-260,focus.y-125));
    ctx.save();ctx.beginPath();ctx.rect(x,y,330,250);ctx.clip();photo(ctx);ctx.restore();
    ctx.strokeStyle='#ee4a20';ctx.lineWidth=4;ctx.strokeRect(x,y,330,250);
    ctx.strokeStyle='#f5f2e9';ctx.lineWidth=1;
    line(ctx,x+165,y+114,x+165,y+136);line(ctx,x+154,y+125,x+176,y+125);
    ctx.fillStyle='#f5f2e9';label(ctx,'01 / 16',18,83);
  }
  return surface;
}
function updateVisual(){
  if(!imageReady)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const source=drawImage(selected);
  const aspect=canvas.width/canvas.height, sourceAspect=W/H;
  let sx=0,sy=0,sw=W,sh=H;
  if(aspect>sourceAspect){sh=W/aspect;sy=(H-sh)/2;}
  else{sw=H*aspect;sx=(W-sw)/2;}
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(source,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
}
function resize(){
  const w=imageArea.clientWidth,h=imageArea.clientHeight;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(w*ratio));
  canvas.height=Math.max(1,Math.round(h*ratio));
  updateVisual();
}
function select(id){
  selected=id;showOriginal=false;
  originalButton.setAttribute('aria-pressed','false');
  originalButton.textContent=copy[language].original;
  const item=readings.find(reading=>reading.id===id);
  $('index').textContent=id+' / 005';
  $('field-number').textContent=id+' / 005';
  $('word').textContent=item[language].word;
  $('question').textContent=item[language].question;
  $('gesture').textContent=item[language].gesture;
  $('author').textContent=item.author;
  $('read-link').href='../../readings/'+item.slug+'/';
  $('read-link').textContent=copy[language].read;
  const interactive=id==='002'||id==='005';
  imageArea.classList.toggle('interactive',interactive);
  $('interaction').textContent=interactive?copy[language].move:'';
  nav.replaceChildren();
  readings.forEach(reading=>{
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-current',String(reading.id===id));
    button.setAttribute('aria-label',reading.id+' '+reading.author+': '+reading[language].word);
    const number=document.createElement('span');number.className='num';number.textContent=reading.id;
    const name=document.createElement('span');name.className='name';name.textContent=reading[language].word;
    button.append(number,name);button.addEventListener('click',()=>select(reading.id));nav.append(button);
  });
  pathList.replaceChildren();
  paths.filter(path=>path.from===id||path.to===id).forEach(path=>{
    const target=path.from===id?path.to:path.from;
    const next=readings.find(reading=>reading.id===target);
    const button=document.createElement('button');button.type='button';
    const number=document.createElement('b');number.textContent=target+' ↗';
    button.append(number,document.createTextNode(path[language]));
    button.setAttribute('aria-label',next[language].word+': '+path[language]);
    button.addEventListener('click',()=>select(target));pathList.append(button);
  });
  updateVisual();
}
function setLanguage(lang){
  language=lang;document.documentElement.lang=lang;
  try{localStorage.setItem('tsil-lang',lang);}catch(error){}
  document.querySelectorAll('[data-i18n]').forEach(element=>element.textContent=copy[lang][element.dataset.i18n]);
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
  imageArea.setAttribute('aria-label',copy[lang].visual);
  nav.setAttribute('aria-label',copy[lang].nav);
  select(selected);
}
function setFocus(event){
  const bounds=canvas.getBoundingClientRect();
  const w=bounds.width,h=bounds.height;
  const imageAspect=W/H, aspect=w/h;
  const visibleW=aspect>imageAspect?w:h*imageAspect;
  const visibleH=aspect>imageAspect?w/imageAspect:h;
  focus.x=Math.max(0,Math.min(W,(event.clientX-bounds.left-(w-visibleW)/2)/visibleW*W));
  focus.y=Math.max(0,Math.min(H,(event.clientY-bounds.top-(h-visibleH)/2)/visibleH*H));
  updateVisual(false);
}
function init(){
  new ResizeObserver(resize).observe(imageArea);resize();
  photograph.addEventListener('load',()=>{
    imageReady=true;updateVisual();
  });
  photograph.addEventListener('error',()=>{
    $('field').replaceWith(Object.assign(document.createElement('p'),{textContent:copy[language].failed}));
  });
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
  originalButton.addEventListener('click',()=>{
    showOriginal=!showOriginal;
    originalButton.setAttribute('aria-pressed',String(showOriginal));
    originalButton.textContent=showOriginal?copy[language].return:copy[language].original;
    $('interaction').textContent=showOriginal?'':(selected==='002'||selected==='005'?copy[language].move:'');
    updateVisual();
  });
  canvas.addEventListener('pointerdown',event=>{
    if(showOriginal||!(selected==='002'||selected==='005'))return;
    dragging=true;canvas.setPointerCapture(event.pointerId);setFocus(event);
  });
  canvas.addEventListener('pointermove',event=>{if(dragging)setFocus(event);});
  canvas.addEventListener('pointerup',()=>{dragging=false;});
  canvas.addEventListener('pointercancel',()=>{dragging=false;});
  setLanguage(language);
  if(photograph.complete&&photograph.naturalWidth){imageReady=true;updateVisual();}
}
init();

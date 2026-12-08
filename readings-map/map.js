import * as THREE from '/assets/home/vendor/three.module.js';
import { readings } from './data.js?v=71f165bc1c81';
import { drawEffect, activeEffects } from './effects.js?v=mobile-20261208a';

const copy={
  es:{info:'Sobre la fotografía',field:'Santiago de Chile / 2019',credit:'Foto: SRiffo, Plaza de la Dignidad, 13.12.2019. Recortes y capas: intervenciones de TSIL, no fotografías adicionales. Adaptaciones de la imagen bajo CC BY-SA 4.0.',source:'Fuente y licencia ↗',read:'Ir al reading ↗',all:'Ver todos los readings',move:'Arrastra la imagen para cambiar el encuadre',explore:'Mueve la imagen para explorar',visual:'Fotografía de una protesta intervenida según cada reading',previous:'Reading anterior',next:'Reading siguiente',select:'Seleccionar reading',failed:'No se pudo cargar la fotografía'},
  en:{info:'About the photograph',field:'Santiago, Chile / 2019',credit:'Photo: SRiffo, Plaza de la Dignidad, 13 Dec 2019. Crops and layers are TSIL interventions, not additional photographs. Image adaptations under CC BY-SA 4.0.',source:'Source and license ↗',read:'Go to reading ↗',all:'All readings',move:'Drag the image to change the frame',explore:'Move the image to explore',visual:'Protest photograph transformed through each reading',previous:'Previous reading',next:'Next reading',select:'Select a reading',failed:'The photograph could not be loaded'}
};
const $=id=>document.getElementById(id);
const imageArea=$('image-area'),labelLayer=$('effect-labels'),sceneCanvas=$('scene');
const surface=document.createElement('canvas');
const photograph=new Image();
photograph.src='../assets/readings-map/protesta-plaza-dignidad-sriffo.jpg';
const W=1000,H=740,imageTop=0,imageHeight=740;
surface.width=W;surface.height=H;
let savedLanguage;
try{savedLanguage=localStorage.getItem('tsil-map-lang');}catch(error){}
let language=savedLanguage==='en'||savedLanguage==='es'?savedLanguage:(navigator.language||'').toLowerCase().startsWith('es')?'es':'en';
const openingReadings=readings.slice(0,-1);
let selected=openingReadings[Math.floor(Math.random()*openingReadings.length)]?.id||readings[0]?.id||'001',imageReady=false,dragging=false;
let focus={x:500,y:370},frameRect={left:0,top:0,width:1,height:1};
let renderer,scene,camera,texture,imageGroup,photoMesh,frameMeshes=[];
let targetX=0,targetY=0,currentX=0,currentY=0,baseGroupX=0,baseGroupY=0,frameId=0;
try{
  renderer=new THREE.WebGLRenderer({canvas:sceneCanvas,alpha:true,antialias:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setClearColor(0x000000,0);
  scene=new THREE.Scene();
  camera=new THREE.OrthographicCamera(-1,1,1,-1,1,2000);
  camera.position.z=1000;
  texture=new THREE.CanvasTexture(surface);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.minFilter=texture.magFilter=THREE.LinearFilter;
  imageGroup=new THREE.Group();scene.add(imageGroup);
  const material=new THREE.MeshBasicMaterial({map:texture});
  photoMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
  imageGroup.add(photoMesh);
}catch(error){sceneCanvas.style.display='none';}

function photo(ctx,x=0,y=imageTop,w=W,h=imageHeight){
  const sourceAspect=photograph.naturalWidth/photograph.naturalHeight;
  const targetAspect=w/h;
  let sx=0,sy=0,sw=photograph.naturalWidth,sh=photograph.naturalHeight;
  if(sourceAspect>targetAspect){sw=sh*targetAspect;sx=(photograph.naturalWidth-sw)/2;}
  else{sh=sw/targetAspect;sy=(photograph.naturalHeight-sh)/2;}
  ctx.save();ctx.filter='grayscale(1)';ctx.drawImage(photograph,sx,sy,sw,sh,x,y,w,h);ctx.filter='none';
  ctx.fillStyle='rgba(52,65,74,.22)';ctx.fillRect(x,y,w,h);ctx.restore();
}
function background(ctx){
  ctx.fillStyle='#171819';ctx.fillRect(0,0,W,H);
}
function line(ctx,x1,y1,x2,y2){
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}
function drawImage(mode,mobile=false){
  const scale=1;
  surface.width=W;surface.height=H;
  const ctx=surface.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,W,H);
  const labels=[];
  const addLabel=(text,x,y,color,size,kind='plain')=>labels.push({text,x,y,color,size,kind});
  background(ctx);
  if(mode==='001'){
    // Una sola imagen, con un leve desfase de registro como en la portada.
    photo(ctx);
    ctx.fillStyle='rgba(12,13,14,.12)';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(238,236,231,.8)';ctx.lineWidth=1;ctx.strokeRect(25,26,W-50,H-52);
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1;ctx.strokeRect(39,14,W-50,H-52);
  }else if(mode==='002'){
    photo(ctx);
    ctx.fillStyle='rgba(18,18,16,.76)';ctx.fillRect(0,imageTop,W,imageHeight);
    const x=Math.max(8,Math.min(W-548,focus.x-270));
    const y=Math.max(imageTop+8,Math.min(imageTop+imageHeight-365,focus.y-177));
    ctx.save();ctx.beginPath();ctx.rect(x,y,540,355);ctx.clip();photo(ctx);ctx.restore();
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1;ctx.strokeRect(x,y,540,355);
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1.5;
    [[x,y,1,1],[x+540,y,-1,1],[x,y+355,1,-1],[x+540,y+355,-1,-1]].forEach(([px,py,a,b])=>{
      line(ctx,px,py,px+a*35,py);line(ctx,px,py,px,py+b*35);
    });
  }else if(mode==='003'){
    photo(ctx);
    ctx.fillStyle='rgba(17,17,15,.88)';ctx.fillRect(620,166,355,192);
    addLabel('13.12.2019',640,222,'#eeece7',30);
    addLabel('PLAZA DE LA DIGNIDAD · SANTIAGO',640,263,'#eeece7',12);
    addLabel('SRiffo / WIKIMEDIA COMMONS',640,300,'#eeece7',12);
    ctx.fillStyle='#eeece7';ctx.fillRect(640,329,295,4);
  }else if(mode==='004'){
    photo(ctx);
    ctx.fillStyle='rgba(16,16,14,.32)';ctx.fillRect(0,imageTop,W,imageHeight);
    ctx.save();ctx.beginPath();ctx.rect(151,125,690,445);ctx.clip();
    ctx.globalAlpha=.88;photo(ctx,24,52,1000,740);ctx.restore();
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1;ctx.strokeRect(151,125,690,445);
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1;ctx.strokeRect(173,146,690,445);
    ctx.strokeStyle='#eeece7';ctx.lineWidth=.8;line(ctx,50,106,800,606);
  }else if(mode==='005'){
    photo(ctx);
    ctx.fillStyle='rgba(15,15,13,.18)';ctx.fillRect(0,imageTop,W,imageHeight);
    ctx.strokeStyle='rgba(238,236,231,.61)';ctx.lineWidth=1;
    for(let x=0;x<=W;x+=62.5)line(ctx,x,imageTop,x,imageTop+imageHeight);
    for(let y=imageTop;y<=imageTop+imageHeight;y+=55.33)line(ctx,0,y,W,y);
    const x=Math.max(7,Math.min(668,focus.x-165));
    const y=Math.max(imageTop+7,Math.min(imageTop+imageHeight-260,focus.y-125));
    ctx.save();ctx.beginPath();ctx.rect(x,y,330,250);ctx.clip();photo(ctx);ctx.restore();
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1.5;ctx.strokeRect(x,y,330,250);
    ctx.strokeStyle='#eeece7';ctx.lineWidth=1;
    line(ctx,x+165,y+114,x+165,y+136);line(ctx,x+154,y+125,x+176,y+125);
  }else{
    drawEffect(ctx,mode,{photo,focus,language,photograph,W,H,mobile,label:addLabel});
  }
  return {surface,labels,scale};
}

function addFrame(width,height,color,opacity,z,dx,dy,thickness){
  const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false});
  const edges=[
    [width,thickness,0,height/2],[width,thickness,0,-height/2],
    [thickness,height,-width/2,0],[thickness,height,width/2,0]
  ];
  edges.forEach(([w,h,x,y])=>{
    const edge=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    edge.position.set(dx+x,dy+y,z);imageGroup.add(edge);frameMeshes.push(edge);
  });
}
function sceneLayout(){
  const w=imageArea.clientWidth,h=imageArea.clientHeight;
  if(!w||!h)return;
  const mobile=w<=700;
  const aspect=W/H;
  let width,height,cx,cy;
  if(mobile){height=h*1.03;width=height*aspect;cx=w/2;cy=h*.49;}
  else{width=Math.min(w*.69,h*.84*aspect);height=width/aspect;cx=w*.62;cy=h*.49;}
  frameRect={left:cx-width/2,top:cy-height/2,width,height};
  labelLayer.style.transformOrigin=`${cx}px ${cy}px`;
  if(camera){camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();}
  renderer?.setSize(w,h,false);
  if(photoMesh){
    currentX=0;currentY=0;targetX=0;targetY=0;labelLayer.style.transform='none';
    photoMesh.geometry.dispose();photoMesh.geometry=new THREE.PlaneGeometry(width,height);
    for(const frame of frameMeshes){imageGroup.remove(frame);frame.geometry.dispose();frame.material.dispose();}
    frameMeshes=[];
    addFrame(width,height,0xeeece7,.72,-12,14,-12,.65);
    baseGroupX=cx-w/2;baseGroupY=h/2-cy;
    imageGroup.position.set(baseGroupX,baseGroupY,0);
    imageGroup.rotation.set(0,0,-.008);
    renderScene();
  }
  if(imageReady)updateVisual();
}
function renderScene(){if(renderer&&scene&&camera)renderer.render(scene,camera);}
function animateScene(){
  if(!renderer||frameId)return;
  const step=()=>{
    currentX+=(targetX-currentX)*.09;currentY+=(targetY-currentY)*.09;
    imageGroup.rotation.y=currentX*.045;
    imageGroup.rotation.x=-currentY*.035;
    imageGroup.position.x=baseGroupX+currentX*10;
    imageGroup.position.y=baseGroupY-currentY*8;
    labelLayer.style.transform=`translate3d(${currentX*10}px,${-currentY*8}px,0) rotateX(${-currentY*.035}rad) rotateY(${currentX*.045}rad)`;
    renderScene();
    if(Math.abs(targetX-currentX)>.001||Math.abs(targetY-currentY)>.001)frameId=requestAnimationFrame(step);
    else frameId=0;
  };
  frameId=requestAnimationFrame(step);
}
function updateVisual(){
  if(!imageReady)return;
  const mobile=imageArea.clientWidth<=700;
  const {surface:source,labels}=drawImage(selected,mobile);
  if(texture)texture.needsUpdate=true;
  renderScene();
  const elements=labels.map(({text,x,y,color,size,kind})=>{
    const element=document.createElement('span');
    element.className='effect-label'+(kind==='tag'?' tag':'');
    element.textContent=text;
    element.style.left=`${frameRect.left+x/W*frameRect.width}px`;
    element.style.top=`${frameRect.top+y/H*frameRect.height}px`;
    element.style.fontSize=`${Math.max(9,Math.min(46,size*frameRect.width/W))}px`;
    element.style.color=color;
    if(kind==='tag')element.style.maxWidth=`${Math.max(50,imageArea.clientWidth-(frameRect.left+x/W*frameRect.width)-12)}px`;
    return element;
  });
  labelLayer.replaceChildren(...elements);
}
function updateRange(index){
  const range=$('reading-range'),current=$('range-current'),total=$('range-total');
  const maximum=Math.max(0,readings.length-1),value=maximum-index;
  range.max=String(maximum);range.value=String(index);
  range.style.setProperty('--progress',maximum?`${index/maximum*100}%`:'100%');
  current.textContent=readings[index]?.id||'001';total.textContent=String(readings.length).padStart(3,'0');
  range.setAttribute('aria-valuetext',`${language==='en'?'Reading':'Reading'} ${readings[index]?.id} / ${total.textContent}`);
}
function select(id){
  const index=readings.findIndex(reading=>reading.id===id);
  if(index<0)return;
  selected=id;
  const item=readings[index],count=String(readings.length).padStart(3,'0');
  $('index').textContent=`${item.id} / ${count}`;
  $('author').textContent=item.author;
  $('book').textContent=item.book?.[language]||'';
  $('book').parentElement.style.display=item.book?.[language]?'block':'none';
  $('question').textContent=item[language].question;
  $('intro').textContent=item[language].intro;
  $('read-link').href='../readings/'+item.slug+'/';
  $('read-link').textContent=copy[language].read;
  const interactive=id==='002'||id==='005'||activeEffects.has(id)||Number(id)>52;
  imageArea.classList.toggle('interactive',interactive);
  $('interaction').textContent=interactive?copy[language][id==='002'||id==='005'?'move':'explore']:'';
  $('prev-reading').disabled=index===0;
  $('next-reading').disabled=index===readings.length-1;
  updateRange(index);updateVisual();
}
function setLanguage(lang){
  language=lang;document.documentElement.lang=lang;
  try{localStorage.setItem('tsil-map-lang',lang);}catch(error){}
  document.querySelectorAll('[data-i18n]').forEach(element=>element.textContent=copy[lang][element.dataset.i18n]);
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
  imageArea.setAttribute('aria-label',copy[lang].visual);
  $('prev-reading').setAttribute('aria-label',copy[lang].previous);
  $('next-reading').setAttribute('aria-label',copy[lang].next);
  $('reading-range').setAttribute('aria-label',copy[lang].select);
  select(selected);
}
function setFocus(event){
  const bounds=frameRect;
  focus.x=Math.max(0,Math.min(W,(event.clientX-bounds.left)/bounds.width*W));
  focus.y=Math.max(0,Math.min(H,(event.clientY-bounds.top)/bounds.height*H));
  updateVisual();
}
function init(){
  new ResizeObserver(sceneLayout).observe(imageArea);sceneLayout();
  photograph.addEventListener('load',()=>{imageReady=true;select(selected);});
  photograph.addEventListener('error',()=>{sceneCanvas.style.display='none';});
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
  $('prev-reading').addEventListener('click',()=>{const index=readings.findIndex(reading=>reading.id===selected);if(index>0)select(readings[index-1].id);});
  $('next-reading').addEventListener('click',()=>{const index=readings.findIndex(reading=>reading.id===selected);if(index<readings.length-1)select(readings[index+1].id);});
  $('reading-range').addEventListener('input',event=>select(readings[Number(event.currentTarget.value)]?.id||selected));
  imageArea.addEventListener('dragstart',event=>event.preventDefault());
  imageArea.addEventListener('pointermove',event=>{
    const bounds=imageArea.getBoundingClientRect();
    targetX=Math.max(-1,Math.min(1,((event.clientX-bounds.left)/bounds.width-.5)*2));
    targetY=Math.max(-1,Math.min(1,((event.clientY-bounds.top)/bounds.height-.5)*2));
    if(dragging) setFocus(event);
    else animateScene();
  },{passive:true});
  imageArea.addEventListener('pointerdown',event=>{
    const interactive=selected==='002'||selected==='005'||activeEffects.has(selected)||Number(selected)>52;
    if(!interactive)return;
    dragging=true;imageArea.setPointerCapture(event.pointerId);setFocus(event);
  });
  const stop=()=>{dragging=false;};
  imageArea.addEventListener('pointerup',stop);imageArea.addEventListener('pointercancel',stop);
  setLanguage(language);
  if(photograph.complete&&photograph.naturalWidth){imageReady=true;select(selected);}
}
init();

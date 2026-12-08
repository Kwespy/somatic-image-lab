import * as THREE from '/prototipos/portada-3d/vendor/three.module.js';
import { questions } from '/prototipos/portada-3d/questions.js?v=18bc6c551954';

const questionLink = document.getElementById('question-link');
const questionBlock = document.getElementById('question');
const questionAuthor = document.getElementById('question-author');
const questionBook = document.getElementById('question-book');
const questionPrompt = document.getElementById('question-prompt');
const questionCta = document.getElementById('question-cta');
const languageToggle = document.getElementById('language-toggle');
const languageEs = document.getElementById('language-es');
const languageEn = document.getElementById('language-en');
const homeSlogan = document.getElementById('home-slogan');
const orderedQuestions=questions.slice().sort((a,b)=>Number(b.id)-Number(a.id));
const languageStorageKey='tsil-home-language';
let language='es';
try {
  const savedLanguage=localStorage.getItem(languageStorageKey);
  language=savedLanguage==='en'||savedLanguage==='es'
    ? savedLanguage
    : (navigator.language||'').toLowerCase().startsWith('es')?'es':'en';
} catch {language=(navigator.language||'').toLowerCase().startsWith('es')?'es':'en';}
let currentReading=orderedQuestions[0]||null;
function renderQuestion(){
  if(!currentReading)return;
  const reading=currentReading;
  const prompt=reading.question[language]||reading.question.es;
  const book=reading.book[language]||reading.book.es;
  questionAuthor.textContent=reading.author;
  questionBook.textContent=book;
  questionPrompt.textContent=prompt;
  questionCta.textContent=language==='en'?'Go to reading':'Ir al reading';
  questionLink.href='/readings/'+reading.slug+'/';
  questionLink.setAttribute('aria-label',`${reading.author}, ${book}. ${prompt} — ${language==='en'?'read the reading':'leer el reading'} ${reading.id}`);
  questionBlock.classList.toggle('long',prompt.length>95);
}
function showRandomQuestion(){
  const candidates=orderedQuestions.filter(reading=>reading.id!==currentReading?.id);
  if(!candidates.length)return;
  currentReading=candidates[Math.floor(Math.random()*candidates.length)];
  renderQuestion();
}
function setLanguage(next){
  language=next;
  document.documentElement.lang=language;
  homeSlogan.textContent=language==='en'?'IMAGES ARE NOT NEUTRAL':'LAS IMÁGENES NO SON NEUTRAS';
  languageEs.classList.toggle('selected',language==='es');
  languageEn.classList.toggle('selected',language==='en');
  languageToggle.setAttribute('aria-label',language==='en'?'Switch to Spanish':'Cambiar a inglés');
  document.getElementById('another-question').setAttribute('aria-label',language==='en'?'Show another question':'Mostrar otra pregunta');
  try {localStorage.setItem(languageStorageKey,language);} catch {}
  renderQuestion();
}
languageToggle.addEventListener('click',()=>setLanguage(language==='en'?'es':'en'));
document.getElementById('another-question').addEventListener('click',showRandomQuestion);
renderQuestion();
setLanguage(language);
const visual = document.getElementById('visual');
const pageMotionArea = document.querySelector('.page');
const desktopPointer = matchMedia('(min-width: 601px) and (hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
} catch (error) {
  // The unaltered photograph remains visible when WebGL is unavailable.
}

if (renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
  camera.position.z = 1000;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  visual.append(renderer.domElement);

  const stack = new THREE.Group();
  scene.add(stack);
  const echoMaterial = new THREE.MeshBasicMaterial({transparent:true,opacity:.10,depthWrite:false});
  const glassMaterial = new THREE.MeshBasicMaterial({color:0xd69caf,transparent:true,opacity:.10,depthWrite:false,side:THREE.DoubleSide});
  const warpMaterial = new THREE.ShaderMaterial({
    transparent:true,
    uniforms: {
      uPhoto: {value:null}, uDepth: {value:null},
      uDirection: {value:new THREE.Vector2(1,0)}, uAmount: {value:0},
      uUvScale: {value:new THREE.Vector2(1,1)}, uUvOffset: {value:new THREE.Vector2(0,0)},
    },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform sampler2D uPhoto;
      uniform sampler2D uDepth;
      uniform vec2 uDirection;
      uniform float uAmount;
      uniform vec2 uUvScale;
      uniform vec2 uUvOffset;
      varying vec2 vUv;
      // Reflection fills pixels displaced beyond the photographic frame.
      vec2 reflected(vec2 p){return 1.0-abs(mod(p,2.0)-1.0);}
      void main(){
        vec2 baseUv=vUv*uUvScale+uUvOffset;
        float estimatedDepth=texture2D(uDepth,baseUv).r;
        vec2 source=reflected(vUv-uDirection*estimatedDepth*uAmount)*uUvScale+uUvOffset;
        vec4 photo=texture2D(uPhoto,source);
        gl_FragColor=vec4(photo.rgb,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const meshes = [];
  let w=0,h=0,size=0,frame=0,planeWidth=0,planeHeight=0,uvScaleX=1,uvScaleY=1,uvOffsetX=0,uvOffsetY=0,imageAspect=1;
  let targetX=0,targetY=0,currentX=0,currentY=0;
  let imageReady=false;
  const layer=document.getElementById('dissection');
  const lines=document.getElementById('dissection-lines');
  const pieces=[
    {number:'01',name:'figura',crop:[.26,.10,.43,.69],dx:-.38,dy:-.10},
    {number:'02',name:'agua',crop:[.57,.48,.42,.20],dx:.20,dy:-.30},
    {number:'03',name:'multitud',crop:[.04,.68,.44,.27],dx:-.24,dy:.10}
  ];
  let selected=-1;

  function pointerMove(clientX,clientY) {
    const rect=visual.getBoundingClientRect();
    targetX=THREE.MathUtils.clamp(((clientX-rect.left)/rect.width-.5)*2,-1,1);
    targetY=THREE.MathUtils.clamp(((clientY-rect.top)/rect.height-.5)*2,-1,1);
    if (imageReady) schedule();
  }
  addEventListener('tsil-depth-motion',event=>{
    targetX=THREE.MathUtils.clamp(event.detail.x,-1,1);
    targetY=THREE.MathUtils.clamp(event.detail.y,-1,1);
    if(imageReady)schedule();
  });

  function selectPiece(index) {
    selected=index===selected?-1:index;
    pieces.forEach((item,i)=>{
      item.line.classList.toggle('active',i===selected);
      item.marker.setAttribute('aria-pressed',String(i===selected));
    });
    dispatchEvent(new CustomEvent('tsil-dissection-select',{detail:{index:selected}}));
    render();
  }

  for (const [index,piece] of pieces.entries()) {
    piece.line=document.createElementNS('http://www.w3.org/2000/svg','line');
    lines.append(piece.line);
    piece.marker=document.createElement('button');
    piece.marker.className='marker';
    piece.marker.type='button';
    piece.marker.textContent=piece.number;
    piece.marker.setAttribute('aria-label',`Separar fragmento ${piece.number}: ${piece.name}`);
    piece.marker.setAttribute('aria-pressed','false');
    piece.marker.addEventListener('mouseenter',()=>{
      if (matchMedia('(hover:hover)').matches && selected!==index) selectPiece(index);
    });
    piece.marker.addEventListener('mouseleave',()=>{
      if (matchMedia('(hover:hover)').matches && selected===index) selectPiece(index);
    });
    piece.marker.addEventListener('pointerdown',event=>{
      if (event.pointerType==='touch') {event.preventDefault();selectPiece(index);}
    });
    piece.marker.addEventListener('click',event=>{
      if (event.detail===0) selectPiece(index);
    });
    layer.append(piece.marker);
  }
  addEventListener('keydown',event=>{if(event.key==='Escape' && selected!==-1) selectPiece(selected);});

  function positionPieces() {
    const stage=document.querySelector('.stage').getBoundingClientRect();
    const bounds=visual.getBoundingClientRect();
    const mobile=w<=600;
    const imageX=bounds.left-stage.left+(mobile?0:(w-size)/2);
    const imageY=bounds.top-stage.top+(mobile?0:(h-size)/2);
    for (const piece of pieces) {
      const [x,y,width,height]=piece.crop;
      const left=mobile?imageX+((x-uvOffsetX)/uvScaleX)*w:imageX+x*size;
      const top=mobile?imageY+((y-uvOffsetY)/uvScaleY)*h:imageY+y*size;
      const panelWidth=mobile?width/uvScaleX*w:width*size;
      const panelHeight=mobile?height/uvScaleY*h:height*size;
      const cx=left+panelWidth/2,cy=top+panelHeight/2;
      const markerSize=mobile?44:35;
      piece.marker.style.left=`${cx-markerSize/2}px`;
      piece.marker.style.top=`${cy-markerSize/2}px`;
      piece.line.setAttribute('x1',cx);piece.line.setAttribute('y1',cy);
      piece.line.setAttribute('x2',cx);piece.line.setAttribute('y2',cy);
    }
  }

  function buildDepthMap(img) {
    const side=256;
    const source=document.createElement('canvas');
    source.width=source.height=side;
    const sourceCtx=source.getContext('2d',{willReadFrequently:true});
    sourceCtx.filter='blur(2px)';
    sourceCtx.drawImage(img,0,0,side,side);
    const pixels=sourceCtx.getImageData(0,0,side,side).data;
    const luminance=new Uint8Array(side*side);
    for (let y=0;y<side;y++) for (let x=0;x<side;x++) {
      const i=(y*side+x)*4;
      luminance[(side-1-y)*side+x]=Math.round(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722);
    }
    const depth=new THREE.DataTexture(luminance,side,side,THREE.RedFormat);
    depth.minFilter=depth.magFilter=THREE.LinearFilter;
    depth.unpackAlignment=1;
    depth.needsUpdate=true;
    return depth;
  }

  function clear() {
    for (const mesh of meshes) {
      mesh.geometry.dispose();stack.remove(mesh);
    }
    meshes.length=0;
  }
  function plane(material,z,width=planeWidth,height=planeHeight) {
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
    mesh.position.z=z;stack.add(mesh);meshes.push(mesh);
    return mesh;
  }
  function build() {
    clear();
    size=Math.min(w*.75,h*.86,680);
    planeWidth=size;planeHeight=size;
    if (w<=600) {size=Math.min(w,h);planeWidth=w;planeHeight=h;}
    const first=plane(echoMaterial,-100);
    first.visible=w>600;
    first.position.set(-size*.105,size*.085,-100);first.rotation.z=-.075;
    const second=plane(echoMaterial,-60);
    second.visible=w>600;
    second.position.set(size*.13,-size*.09,-60);second.rotation.z=.065;
    plane(warpMaterial,20,planeWidth,planeHeight);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(size*.22,size*1.14),glassMaterial);
    glass.visible=w>600;
    glass.position.set(size*.47,0,38);glass.rotation.z=.14;
    stack.add(glass);meshes.push(glass);
    render();
  }
  function render() {
    // The Atlas operation moves the image pixels, not the colour values.
    const intensity=Math.min(1,Math.hypot(currentX,currentY));
    warpMaterial.uniforms.uDirection.value.set(currentX,currentY).normalize();
    warpMaterial.uniforms.uAmount.value=intensity*.17;
    stack.rotation.y=currentX*.055;
    stack.rotation.x=-currentY*.045;
    stack.position.x=currentX*size*.012;
    stack.position.y=-currentY*size*.012;
    if (meshes[3]) meshes[3].rotation.z=.14+currentX*.075;
    renderer.render(scene,camera);
  }
  function tick() {
    frame=0;
    const easing=reducedMotion?1:.14;
    currentX+=(targetX-currentX)*easing;
    currentY+=(targetY-currentY)*easing;
    render();
    if (Math.abs(targetX-currentX)+Math.abs(targetY-currentY)>.003) frame=requestAnimationFrame(tick);
  }
  function schedule() {if (!frame) frame=requestAnimationFrame(tick);}
  function resize() {
    const rect=visual.getBoundingClientRect();w=Math.round(rect.width);h=Math.round(rect.height);
    if (!w || !h) return;
    const mobile=w<=600;
    const viewportAspect=mobile?w/h:1;
    uvScaleX=viewportAspect<imageAspect?viewportAspect/imageAspect:1;
    uvScaleY=viewportAspect>imageAspect?imageAspect/viewportAspect:1;
    uvOffsetX=(1-uvScaleX)/2;uvOffsetY=(1-uvScaleY)/2;
    warpMaterial.uniforms.uUvScale.value.set(uvScaleX,uvScaleY);
    warpMaterial.uniforms.uUvOffset.value.set(uvOffsetX,uvOffsetY);
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);build();
    positionPieces();
  }

  const loader=new THREE.TextureLoader();
    loader.load('/prototipos/portada-3d/imagen.jpg',texture=>{
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.minFilter=texture.magFilter=THREE.LinearFilter;
    const image=texture.image;
    imageAspect=image.naturalWidth/image.naturalHeight||1;
    warpMaterial.uniforms.uPhoto.value=texture;
    warpMaterial.uniforms.uDepth.value=buildDepthMap(image);
    echoMaterial.map=texture;echoMaterial.needsUpdate=true;
    imageReady=true;
    resize();
    visual.classList.add('ready');
  },undefined,()=>{/* Keep the still photograph on load failure. */});

  visual.addEventListener('pointermove',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  visual.addEventListener('pointerdown',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  pageMotionArea?.addEventListener('pointermove',event=>{
    if(!desktopPointer.matches||event.pointerType!=='mouse')return;
    const rect=pageMotionArea.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    targetX=THREE.MathUtils.clamp(((event.clientX-rect.left)/rect.width-.5)*2,-1,1);
    targetY=THREE.MathUtils.clamp(((event.clientY-rect.top)/rect.height-.5)*2,-1,1);
    if(imageReady)schedule();
  },{passive:true});
  addEventListener('pointerout',event=>{
    if (event.relatedTarget) return;
    targetX=targetY=0;if (imageReady) schedule();
  });
  addEventListener('resize',()=>{if (imageReady) resize();},{passive:true});
}

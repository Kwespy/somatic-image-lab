import * as THREE from './vendor/three.module.js';
import { questions } from './questions.js';

const questionLink = document.getElementById('question-link');
const questionBlock = document.getElementById('question');
const questionAuthor = document.getElementById('question-author');
const questionBook = document.getElementById('question-book');
const questionPrompt = document.getElementById('question-prompt');
let lastQuestion = -1;
function showQuestion() {
  let index = Math.floor(Math.random()*questions.length);
  if (index === lastQuestion) index = (index+1+Math.floor(Math.random()*(questions.length-1)))%questions.length;
  lastQuestion = index;
  const reading = questions[index];
  questionAuthor.textContent = reading.author;
  questionBook.textContent = reading.book;
  questionPrompt.textContent = reading.question;
  questionLink.href = '../../readings/' + reading.slug + '/';
  questionLink.setAttribute('aria-label', reading.author + ', ' + reading.book + '. ' + reading.question + ' — leer el reading ' + reading.id);
  questionBlock.classList.toggle('long', reading.question.length > 95);
}
document.getElementById('another-question').addEventListener('click',showQuestion);
showQuestion();

const visual = document.getElementById('visual');
const tiltButton = document.getElementById('tilt');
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
      uCrop: {value:new THREE.Vector4(0,0,0,0)}, uCut: {value:0}
    },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform sampler2D uPhoto;
      uniform sampler2D uDepth;
      uniform vec2 uDirection;
      uniform float uAmount;
      uniform vec4 uCrop;
      uniform float uCut;
      varying vec2 vUv;
      // Reflection fills pixels displaced beyond the photographic frame.
      vec2 reflected(vec2 p){return 1.0-abs(mod(p,2.0)-1.0);}
      void main(){
        float estimatedDepth=texture2D(uDepth,vUv).r;
        vec2 source=reflected(vUv-uDirection*estimatedDepth*uAmount);
        vec4 photo=texture2D(uPhoto,source);
        vec2 topUv=vec2(vUv.x,1.0-vUv.y);
        float inside=step(uCrop.x,topUv.x)*step(topUv.x,uCrop.x+uCrop.z)
                    *step(uCrop.y,topUv.y)*step(topUv.y,uCrop.y+uCrop.w);
        gl_FragColor=vec4(photo.rgb,1.0-uCut*inside);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const meshes = [];
  let w=0,h=0,size=0,frame=0;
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
    targetX=THREE.MathUtils.clamp((clientX/innerWidth-.5)*2,-1,1);
    targetY=THREE.MathUtils.clamp((clientY/innerHeight-.5)*2,-1,1);
    if (imageReady) schedule();
  }

  function selectPiece(index) {
    selected=index===selected?-1:index;
    const piece=pieces[selected];
    warpMaterial.uniforms.uCut.value=piece?1:0;
    if (piece) warpMaterial.uniforms.uCrop.value.set(...piece.crop);
    pieces.forEach((item,i)=>{
      item.panel.classList.toggle('active',i===selected);
      item.line.classList.toggle('active',i===selected);
      item.marker.setAttribute('aria-pressed',String(i===selected));
    });
    render();
  }

  for (const [index,piece] of pieces.entries()) {
    piece.line=document.createElementNS('http://www.w3.org/2000/svg','line');
    lines.append(piece.line);
    piece.panel=document.createElement('div');
    piece.panel.className='fragment';
    piece.panel.dataset.number=piece.number;
    piece.panel.setAttribute('aria-hidden','true');
    layer.append(piece.panel);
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
    piece.marker.addEventListener('click',event=>{
      if (event.detail===0 || event.pointerType!=='mouse') selectPiece(index);
    });
    layer.append(piece.marker);
  }
  addEventListener('keydown',event=>{if(event.key==='Escape' && selected!==-1) selectPiece(selected);});

  function positionPieces() {
    const stage=document.querySelector('.stage').getBoundingClientRect();
    const bounds=visual.getBoundingClientRect();
    const imageX=bounds.left-stage.left+(w-size)/2;
    const imageY=bounds.top-stage.top+(h-size)/2;
    for (const piece of pieces) {
      const [x,y,width,height]=piece.crop;
      const left=imageX+x*size,top=imageY+y*size;
      const panelWidth=width*size,panelHeight=height*size;
      const desiredX=piece.dx*size,desiredY=piece.dy*size;
      const tx=THREE.MathUtils.clamp(desiredX,12-left,stage.width-12-left-panelWidth);
      const ty=THREE.MathUtils.clamp(desiredY,55-top,stage.height-108-top-panelHeight);
      Object.assign(piece.panel.style,{
        left:`${left}px`,top:`${top}px`,width:`${panelWidth}px`,height:`${panelHeight}px`,
        backgroundSize:`${size}px ${size}px`,backgroundPosition:`${-x*size}px ${-y*size}px`
      });
      piece.panel.style.setProperty('--tx',`${tx}px`);
      piece.panel.style.setProperty('--ty',`${ty}px`);
      const cx=left+panelWidth/2,cy=top+panelHeight/2;
      piece.marker.style.left=`${cx-17.5}px`;
      piece.marker.style.top=`${cy-17.5}px`;
      piece.line.setAttribute('x1',cx);piece.line.setAttribute('y1',cy);
      piece.line.setAttribute('x2',cx+tx);piece.line.setAttribute('y2',cy+ty);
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
  function plane(material,z) {
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),material);
    mesh.position.z=z;stack.add(mesh);meshes.push(mesh);
    return mesh;
  }
  function build() {
    clear();
    size=Math.min(w*.75,h*.86,680);
    if (w<700) size=Math.min(w*.77,h*.71,490);
    const first=plane(echoMaterial,-100);
    first.position.set(-size*.105,size*.085,-100);first.rotation.z=-.075;
    const second=plane(echoMaterial,-60);
    second.position.set(size*.13,-size*.09,-60);second.rotation.z=.065;
    plane(warpMaterial,20);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(size*.22,size*1.14),glassMaterial);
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
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);build();
    positionPieces();
  }

  const loader=new THREE.TextureLoader();
  loader.load('./imagen.jpg',texture=>{
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.minFilter=texture.magFilter=THREE.LinearFilter;
    const image=texture.image;
    warpMaterial.uniforms.uPhoto.value=texture;
    warpMaterial.uniforms.uDepth.value=buildDepthMap(image);
    echoMaterial.map=texture;echoMaterial.needsUpdate=true;
    imageReady=true;resize();visual.classList.add('ready');
  },undefined,()=>{/* Keep the still photograph on load failure. */});

  function move(clientX,clientY) {
    targetX=THREE.MathUtils.clamp((clientX/innerWidth-.5)*2,-1,1);
    targetY=THREE.MathUtils.clamp((clientY/innerHeight-.5)*2,-1,1);
    if (imageReady) schedule();
  }
  visual.addEventListener('pointermove',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  visual.addEventListener('pointerdown',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  addEventListener('pointerout',event=>{
    if (event.relatedTarget) return;
    targetX=targetY=0;if (imageReady) schedule();
  });
  addEventListener('resize',()=>{if (imageReady) resize();},{passive:true});
  if ('DeviceOrientationEvent' in window && matchMedia('(pointer:coarse)').matches) {
    tiltButton.classList.add('available');
    let neutral=null,seen=false,started=false;
    const orientation=event=>{
      if (!Number.isFinite(event.gamma) || !Number.isFinite(event.beta)) return;
      if (!neutral) neutral={gamma:event.gamma,beta:event.beta};
      const deltaX=event.gamma-neutral.gamma;
      const deltaY=event.beta-neutral.beta;
      targetX=THREE.MathUtils.clamp(deltaX/23,-1,1);
      targetY=THREE.MathUtils.clamp(deltaY/23,-1,1);
      if (imageReady) schedule();
      if (!seen) {seen=true;tiltButton.textContent='Inclinación activa';}
    };
    tiltButton.addEventListener('click',async()=>{
      if (started) return;
      try {
        if (typeof DeviceOrientationEvent.requestPermission==='function') {
          const permission=await DeviceOrientationEvent.requestPermission();
          if (permission!=='granted') throw new Error('Permission not granted');
        }
        addEventListener('deviceorientation',orientation,{passive:true});
        started=true;
        tiltButton.textContent='Mueve el móvil ↗';
      } catch(error) {
        tiltButton.textContent='Usa el dedo ↗';
      }
    });
  }
}

// Operación de respaldo cuando el navegador no permite crear WebGL.
if (!renderer) {
  const layer=document.getElementById('dissection');
  const fallback=document.querySelector('.fallback');
  const stage=document.querySelector('.stage');
  const pieces=[
    {number:'01',name:'figura',crop:[.26,.10,.43,.69],dx:-.28,dy:-.04},
    {number:'02',name:'agua',crop:[.57,.48,.42,.20],dx:.16,dy:-.24},
    {number:'03',name:'multitud',crop:[.04,.68,.44,.27],dx:-.16,dy:.12}
  ];
  let active=-1;
  function draw(){
    const box=fallback.getBoundingClientRect();
    const frame=stage.getBoundingClientRect();
    pieces.forEach((piece,i)=>{
      const [x,y,w,h]=piece.crop;
      const left=box.left-frame.left+x*box.width;
      const top=box.top-frame.top+y*box.height;
      const width=w*box.width,height=h*box.height;
      piece.panel.style.cssText=`position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;background:url('./imagen.jpg') no-repeat ${-x*box.width}px ${-y*box.height}px/${box.width}px ${box.height}px;outline:1px solid #ff5a2c;box-shadow:0 12px 30px #0008;opacity:${active===i?1:0};transform:translate(${active===i?piece.dx*box.width:0}px,${active===i?piece.dy*box.height:0}px) scale(${active===i?1.06:1});transition:transform .5s,opacity .2s;pointer-events:none;z-index:6`;
      piece.marker.style.cssText=`position:absolute;left:${left+width/2-17}px;top:${top+height/2-17}px;width:35px;height:35px;border:1px solid #ff5a2c;border-radius:50%;background:#101112dd;color:#eeece7;font:700 11px Arial;cursor:pointer;z-index:7;pointer-events:auto`;
      piece.marker.setAttribute('aria-pressed',String(active===i));
    });
    fallback.style.transform=`translate(calc(-50% + ${depthX*10}px),calc(-50% + ${depthY*10}px)) scale(1.015)`;
  }
  let depthX=0,depthY=0;
  pieces.forEach((piece,i)=>{
    piece.panel=document.createElement('div');piece.panel.setAttribute('aria-hidden','true');layer.append(piece.panel);
    piece.marker=document.createElement('button');piece.marker.type='button';piece.marker.className='fallback-marker';piece.marker.textContent=piece.number;piece.marker.setAttribute('aria-label',`Separar fragmento ${piece.number}: ${piece.name}`);layer.append(piece.marker);
    piece.marker.addEventListener('mouseenter',()=>{active=i;draw()});
    piece.marker.addEventListener('mouseleave',()=>{if(active===i){active=-1;draw()}});
    piece.marker.addEventListener('click',()=>{active=active===i?-1:i;draw()});
  });
  addEventListener('pointermove',event=>{
    depthX=(event.clientX/innerWidth-.5)*2;depthY=(event.clientY/innerHeight-.5)*2;
    if(event.pointerType==='touch')return;
    fallback.style.transform=`translate(calc(-50% + ${depthX*10}px),calc(-50% + ${depthY*10}px)) scale(1.015)`;
  },{passive:true});
  addEventListener('resize',draw,{passive:true});
  draw();
}

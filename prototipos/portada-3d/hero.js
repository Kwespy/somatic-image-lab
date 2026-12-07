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

  function buildDepthMap() {
    const side=512;
    const mask=document.createElement('canvas');
    mask.width=mask.height=side;
    const ctx=mask.getContext('2d',{willReadFrequently:true});
    const background=ctx.createLinearGradient(0,0,0,side);
    background.addColorStop(0,'rgb(18,18,18)');
    background.addColorStop(.48,'rgb(27,27,27)');
    background.addColorStop(.66,'rgb(48,48,48)');
    background.addColorStop(.76,'rgb(65,65,65)');
    background.addColorStop(1,'rgb(76,76,76)');
    ctx.fillStyle=background;ctx.fillRect(0,0,side,side);

    // Middle plane: the pink figure, including its raised arms and hands.
    ctx.fillStyle='rgb(154,154,154)';
    ctx.beginPath();
    ctx.moveTo(.39*side,.84*side);
    ctx.bezierCurveTo(.37*side,.75*side,.36*side,.51*side,.37*side,.42*side);
    ctx.bezierCurveTo(.38*side,.36*side,.42*side,.34*side,.50*side,.34*side);
    ctx.bezierCurveTo(.59*side,.34*side,.63*side,.38*side,.63*side,.43*side);
    ctx.bezierCurveTo(.64*side,.54*side,.63*side,.77*side,.61*side,.84*side);
    ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.ellipse(.50*side,.29*side,.13*side,.115*side,0,0,Math.PI*2);ctx.fill();
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgb(154,154,154)';ctx.lineWidth=.085*side;
    ctx.beginPath();ctx.moveTo(.40*side,.42*side);ctx.bezierCurveTo(.36*side,.33*side,.34*side,.24*side,.32*side,.14*side);ctx.stroke();
    ctx.beginPath();ctx.moveTo(.61*side,.42*side);ctx.bezierCurveTo(.66*side,.32*side,.69*side,.23*side,.69*side,.14*side);ctx.stroke();
    ctx.beginPath();ctx.ellipse(.32*side,.105*side,.05*side,.075*side,-.15,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(.69*side,.105*side,.05*side,.075*side,.15,0,Math.PI*2);ctx.fill();

    // Nearest plane: the crowd overlaps the lower part of the costume.
    ctx.fillStyle='rgb(232,232,232)';ctx.beginPath();
    ctx.moveTo(0,.66*side);ctx.lineTo(.08*side,.62*side);ctx.lineTo(.17*side,.67*side);
    ctx.lineTo(.24*side,.65*side);ctx.lineTo(.34*side,.72*side);ctx.lineTo(.42*side,.69*side);
    ctx.lineTo(.50*side,.75*side);ctx.lineTo(.59*side,.71*side);ctx.lineTo(.68*side,.74*side);
    ctx.lineTo(.78*side,.67*side);ctx.lineTo(.88*side,.69*side);ctx.lineTo(1,.65*side);
    ctx.lineTo(side,side);ctx.lineTo(0,side);ctx.closePath();ctx.fill();

    const softened=document.createElement('canvas');softened.width=softened.height=side;
    const softCtx=softened.getContext('2d',{willReadFrequently:true});
    softCtx.filter='blur(2px)';softCtx.drawImage(mask,0,0);
    const pixels=softCtx.getImageData(0,0,side,side).data;
    const luminance=new Uint8Array(side*side);
    for (let y=0;y<side;y++) for (let x=0;x<side;x++) {
      const i=(y*side+x)*4;
      luminance[(side-1-y)*side+x]=pixels[i];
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
    warpMaterial.uniforms.uAmount.value=intensity*.52;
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
    warpMaterial.uniforms.uDepth.value=buildDepthMap();
    echoMaterial.map=texture;echoMaterial.needsUpdate=true;
    imageReady=true;resize();visual.classList.add('ready');
  },undefined,()=>{/* Keep the still photograph on load failure. */});

  visual.addEventListener('pointermove',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  visual.addEventListener('pointerdown',event=>pointerMove(event.clientX,event.clientY),{passive:true});
  addEventListener('pointerout',event=>{
    if (event.relatedTarget) return;
    targetX=targetY=0;if (imageReady) schedule();
  });
  addEventListener('resize',()=>{if (imageReady) resize();},{passive:true});
}


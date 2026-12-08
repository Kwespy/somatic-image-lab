import * as THREE from '/prototipos/portada-3d/vendor/three.module.js';
import { questions } from '/prototipos/portada-3d/questions.js';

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
const questionStorageKey='tsil-home-last-reading';
const languageStorageKey='tsil-home-language';
const englishQuestions={
  '001':'What happened to painting when photography arrived?',
  '002':'Where does the image end, and where does the device that makes it visible begin?',
  '003':'Which account seems most convincing when a trace disappears, and what evidence could challenge it?',
  '004':'What time of the image appears when a fragment is no longer treated as decoration?',
  '005':'Which part of a photograph do you decide, and which part was already built into the device?',
  '006':'What part of this image began before the screen existed?',
  '007':'What does the interface do to an image while seeming only to display it?',
  '008':'Where does a digital image finish taking shape: in the file, on the screen, or in your body?',
  '009':'What disappears when we imagine information as separate from the bodies that produce it?',
  '010':'What organizes your encounter with an image before you look at it?',
  '011':'What habit is this update trying to preserve, and what new behavior does it require?',
  '012':'What does the operation that produced this version leave outside the frame?',
  '013':'How does each component sharpen the image we eventually see?',
  '014':'What order of the world gains technical citizenship when an interface decides what can be seen, measured, and navigated?',
  '015':'Who administers the room when access to one image depends on every other layer?',
  '016':'What falls outside when we treat a painting as a closed object?',
  '017':'Who answers for a desire the image cannot confirm?',
  '018':'What signal organizes a decision without reaching your ears?',
  '019':'What message is missing when an image acts without explaining what it detected?',
  '020':'Who lets an image pass, and who is kept from its route?',
  '021':'What failure begins to exist when an invention starts working?',
  '022':'What kind of community does a work produce when everyone can enter, but not everyone can decide how participation works?',
  '023':'What controls have already taken place before this image appeared?',
  '024':'Who ends up above, below, or off the map when an image changes platform?',
  '025':'What can a person shown in a photograph claim?',
  '026':'What falls outside my attention when an image has already chosen the path I should follow to look at it?',
  '027':'What bodily memory does an image activate when I cannot resolve it with my eyes?',
  '028':'What relation goes missing when a photograph can only be found through the data someone wrote about it?',
  '029':'What intervention changes an image enough for another force to appear, without turning that change into a new cliché?',
  '030':'What is holding an image in place so that its way of seeing seems stable, and who decided that weight should stay?',
  '031':'What, in this image, tells you where to look first?',
  '032':'Which design decision in this post still shapes who can access it?',
  '033':'What makes you recognize this image too quickly?',
  '034':'When does an image really finish happening?',
  '035':'What changes in this image when the place you look from changes?',
  '036':'Why can a familiar scene make us uneasy?',
  '037':'What changes when an experience becomes a photograph you can keep?',
  '038':'Where does an image happen: in the object, on the screen, or in the body that looks at it?',
  '039':'What appears when an image is placed beside another from a different time?',
  '040':'What determines which image appears first when you search?',
  '041':'Is a picture worth a thousand words, or does it say something in another way?',
  '042':'Who decides where a body ends and a machine begins?',
  '043':'Why must we change a photo for a system to accept our face?',
  '044':'Why do some parts of the body appear red in a thermal camera?',
  '045':'Can one image show us an entire place?',
  '046':'Does Instagram teach us what to look at and what to ignore?',
  '047':'Would we notice someone else?',
  '048':'Who decides which gesture counts as participation?',
  '049':'Who decides whether others get to see it?',
  '050':'Who profits from what you do after looking at an image?',
  '051':'Who decides which images deserve to be seen?',
  '052':'Do you see the same thing?',
  '053':'What does a reviewer need to know to understand why an image was posted?'
};
const englishBooks={
  '001':'The Post-Media Condition','003':'Memory, History, Forgetting','004':'Before Time',
  '005':'Towards a Philosophy of Photography','014':'The Question Concerning Technology in China: An Essay on Cosmotechnics',
  '021':'The Original Accident','022':'Artificial Hells','023':'AI Art','024':'The Wretched of the Screen',
  '025':'The Civil Contract of Photography','026':'An Introduction to Visual Culture','027':'The Skin of the Film',
  '028':'Familiar Frames','029':'Painting: The Concept of the Diagram','030':'Balance',
  '031':'The Syntax of the Image','032':'Do Artifacts Have Politics?','033':'Art and Illusion',
  '034':'Art as Experience','035':'Ways of Seeing','036':'The Beautiful and the Sinister',
  '037':'On Photography','038':'An Anthropology of Images','039':'Mnemosyne Atlas','040':'Algorithms of Oppression',
  '041':'The Iconic Turn','042':'A Cyborg Manifesto','043':'Supersizing the Mind',
  '044':'Postphenomenology and Technoscience','045':'Perspective as Symbolic Form',
  '046':'Techniques of the Observer','047':'Workers Leaving the Factory','048':'The Minor Gesture',
  '049':'Custodians of the Internet','050':'The Age of Surveillance Capitalism',
  '051':'Algorithms of Oppression','052':'Atlas of AI','053':'Custodians of the Internet'
};
let language='es';
try {if(localStorage.getItem(languageStorageKey)==='en')language='en';} catch {}
let questionIndex=0,currentReading=null;
try {
  const previousId=localStorage.getItem(questionStorageKey);
  const previousIndex=orderedQuestions.findIndex(reading=>reading.id===previousId);
  if(previousIndex>=0)questionIndex=(previousIndex+1)%orderedQuestions.length;
} catch {}
function renderQuestion(){
  if(!currentReading)return;
  const reading=currentReading;
  const prompt=language==='en'?(englishQuestions[reading.id]||reading.question):reading.question;
  const book=language==='en'?(englishBooks[reading.id]||reading.book):reading.book;
  questionAuthor.textContent=reading.author;
  questionBook.textContent=book;
  questionPrompt.textContent=prompt;
  questionCta.textContent=language==='en'?'Go to reading':'Ir al reading';
  questionLink.href='/readings/'+reading.slug+'/';
  questionLink.setAttribute('aria-label',`${reading.author}, ${book}. ${prompt} — ${language==='en'?'read the reading':'leer el reading'} ${reading.id}`);
  questionBlock.classList.toggle('long',prompt.length>95);
}
function showQuestion(){
  currentReading=orderedQuestions[questionIndex];
  renderQuestion();
  try {localStorage.setItem(questionStorageKey,currentReading.id);} catch {}
  questionIndex=(questionIndex+1)%orderedQuestions.length;
}
function setLanguage(next){
  language=next;
  document.documentElement.lang=language;
  homeSlogan.textContent=language==='en'?'IMAGES ARE NOT NEUTRAL':'LAS IMÁGENES NO SON NEUTRAS';
  languageEs.classList.toggle('selected',language==='es');
  languageEn.classList.toggle('selected',language==='en');
  languageToggle.setAttribute('aria-label',language==='en'?'Cambiar a español':'Switch to English');
  document.getElementById('another-question').setAttribute('aria-label',language==='en'?'Show another question':'Mostrar otra pregunta');
  try {localStorage.setItem(languageStorageKey,language);} catch {}
  renderQuestion();
}
languageToggle.addEventListener('click',()=>setLanguage(language==='es'?'en':'es'));
document.getElementById('another-question').addEventListener('click',showQuestion);
showQuestion();
setLanguage(language);
const visual = document.getElementById('visual');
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
  addEventListener('pointerout',event=>{
    if (event.relatedTarget) return;
    targetX=targetY=0;if (imageReady) schedule();
  });
  addEventListener('resize',()=>{if (imageReady) resize();},{passive:true});
}

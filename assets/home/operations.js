// Pixel displacement fallback for browsers where WebGL is unavailable.
(() => {
  const layer=document.getElementById('dissection');
  const image=document.querySelector('.fallback');
  const stage=document.querySelector('.stage');
  const visual=document.getElementById('visual');
  if(!layer||!image||!stage||!visual)return;

  const pieces=[
    {number:'01',name:'figura',crop:[.26,.10,.43,.69],dx:-.28,dy:-.04},
    {number:'02',name:'agua',crop:[.57,.48,.42,.20],dx:.16,dy:-.24},
    {number:'03',name:'multitud',crop:[.04,.68,.44,.27],dx:-.16,dy:.12}
  ];
  let active=-1;
  let baseBounds=visual.getBoundingClientRect();
  let width=0,height=0,sourcePixels=null,depthValues=null,outputPixels=null;
  let targetX=0,targetY=0,currentX=0,currentY=0,frame=0;
  const warpCanvas=document.createElement('canvas');
  warpCanvas.className='depth-fallback';
  warpCanvas.setAttribute('aria-hidden','true');
  visual.append(warpCanvas);
  const warpContext=warpCanvas.getContext('2d',{willReadFrequently:false});

  function prepareWarp(){
    if(!image.complete||!image.naturalWidth)return;
    width=image.naturalWidth;height=image.naturalHeight;
    for(const piece of pieces){
      const [x,y,w,h]=piece.crop;
      piece.fragment.width=Math.round(w*width);piece.fragment.height=Math.round(h*height);
      piece.fragment.getContext('2d').drawImage(image,x*width,y*height,w*width,h*height,0,0,piece.fragment.width,piece.fragment.height);
    }
    warpCanvas.width=width;warpCanvas.height=height;
    const source=document.createElement('canvas');source.width=width;source.height=height;
    const sourceContext=source.getContext('2d',{willReadFrequently:true});
    sourceContext.drawImage(image,0,0,width,height);
    sourcePixels=sourceContext.getImageData(0,0,width,height).data;
    const depthCanvas=document.createElement('canvas');depthCanvas.width=depthCanvas.height=256;
    const depthContext=depthCanvas.getContext('2d',{willReadFrequently:true});
    depthContext.filter='blur(2px)';depthContext.drawImage(image,0,0,256,256);
    const depthPixels=depthContext.getImageData(0,0,256,256).data;
    depthValues=new Float32Array(width*height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const mx=Math.min(255,Math.floor(x/width*256));
      const my=Math.min(255,Math.floor(y/height*256));
      const i=(my*256+mx)*4;
      depthValues[y*width+x]=(depthPixels[i]*.2126+depthPixels[i+1]*.7152+depthPixels[i+2]*.0722)/255;
    }
    outputPixels=warpContext.createImageData(width,height);
    drawWarp();
  }

  function reflected(value,max){
    if(max<1)return 0;
    const span=max*2;
    let position=((value%span)+span)%span;
    if(position>max)position=span-position;
    return Math.round(position);
  }

  function drawWarp(){
    if(!sourcePixels||!depthValues||!outputPixels)return;
    const shiftX=currentX*.27*width,shiftY=currentY*.27*height;
    const source=sourcePixels,destination=outputPixels.data;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x,depth=depthValues[i];
      const sx=reflected(x-shiftX*depth,width-1);
      const sy=reflected(y-shiftY*depth,height-1);
      const from=(sy*width+sx)*4,to=i*4;
      destination[to]=source[from];destination[to+1]=source[from+1];
      destination[to+2]=source[from+2];destination[to+3]=source[from+3];
    }
    warpContext.putImageData(outputPixels,0,0);
  }

  function setDepth(x,y){
    targetX=Math.max(-1,Math.min(1,x));
    targetY=Math.max(-1,Math.min(1,y));
    dispatchEvent(new CustomEvent('tsil-depth-motion',{detail:{x:targetX,y:targetY}}));
    if(!frame)frame=requestAnimationFrame(animateDepth);
  }
  function animateDepth(){
    frame=0;
    currentX+=(targetX-currentX)*.14;
    currentY+=(targetY-currentY)*.14;
    drawWarp();
    if(Math.abs(targetX-currentX)+Math.abs(targetY-currentY)>.003)frame=requestAnimationFrame(animateDepth);
  }

  function drawDissection(){
    if(!image.complete||!image.naturalWidth)return;
    const box=image.getBoundingClientRect();
    const frameBox=stage.getBoundingClientRect();
    pieces.forEach((piece,i)=>{
      const [x,y,w,h]=piece.crop;
      const bounds=visual.getBoundingClientRect();
      const mobile=matchMedia('(max-width:600px)').matches;
      const coverScale=mobile?Math.max(bounds.width/image.naturalWidth,bounds.height/image.naturalHeight):1;
      const renderedWidth=mobile?image.naturalWidth*coverScale:box.width;
      const renderedHeight=mobile?image.naturalHeight*coverScale:box.height;
      const originX=bounds.left-frameBox.left+(bounds.width-renderedWidth)/2;
      const originY=bounds.top-frameBox.top+(bounds.height-renderedHeight)/2;
      const left=originX+x*renderedWidth;
      const top=originY+y*renderedHeight;
      const marker=piece.marker;
      const markerSize=mobile?44:35;
      marker.style.cssText=`position:absolute;left:${left+w*renderedWidth/2-markerSize/2}px;top:${top+h*renderedHeight/2-markerSize/2}px;width:${markerSize}px;height:${markerSize}px;border:1px solid #ff5a2c;border-radius:50%;background:#101112dd;color:#eeece7;font:700 11px Arial;cursor:pointer;z-index:7;pointer-events:auto;opacity:${active===i?1:.72};`;
      marker.setAttribute('aria-pressed',String(active===i));
      const fragment=piece.fragment;
      fragment.style.left=`${left}px`;fragment.style.top=`${top}px`;
      fragment.style.width=`${w*renderedWidth}px`;fragment.style.height=`${h*renderedHeight}px`;
      fragment.style.opacity=active===i?'1':'0';
      fragment.style.transform=active===i?`translate(${piece.dx*renderedWidth}px,${piece.dy*renderedHeight}px) scale(1.025)`:'translate(0,0) scale(1)';
    });
  }

  addEventListener('tsil-dissection-select',event=>{active=event.detail.index;drawDissection();});
  pieces.forEach((piece,i)=>{
    piece.marker=document.createElement('button');piece.marker.type='button';piece.marker.className='fallback-marker';
    piece.marker.textContent=piece.number;piece.marker.setAttribute('aria-label',`Separar fragmento ${piece.number}: ${piece.name}`);layer.append(piece.marker);
    piece.fragment=document.createElement('canvas');piece.fragment.className='fallback-fragment';piece.fragment.setAttribute('aria-hidden','true');
    piece.fragment.style.cssText='position:absolute;z-index:6;pointer-events:none;opacity:0;box-shadow:0 12px 30px #0009;outline:1px solid #ff5a2c;transition:transform .35s ease,opacity .2s ease';layer.append(piece.fragment);
    piece.marker.addEventListener('mouseenter',()=>{active=i;drawDissection()});
    piece.marker.addEventListener('mouseleave',()=>{if(active===i){active=-1;drawDissection()}});
    piece.marker.addEventListener('click',()=>{active=active===i?-1:i;drawDissection()});
  });

  visual.addEventListener('pointermove',event=>{
    setDepth((event.clientX-baseBounds.left)/baseBounds.width*2-1,(event.clientY-baseBounds.top)/baseBounds.height*2-1);
  },{passive:true});
  visual.addEventListener('pointerdown',event=>setDepth((event.clientX-baseBounds.left)/baseBounds.width*2-1,(event.clientY-baseBounds.top)/baseBounds.height*2-1),{passive:true});
  visual.addEventListener('pointerleave',()=>setDepth(0,0),{passive:true});
  addEventListener('resize',()=>{baseBounds=visual.getBoundingClientRect();prepareWarp();drawDissection();},{passive:true});
  if(image.complete){prepareWarp();drawDissection();}else image.addEventListener('load',()=>{prepareWarp();drawDissection();},{once:true});

  const removeFallback=()=>{
    if(!visual.classList.contains('ready'))return;
    warpCanvas.remove();
    for(const piece of pieces)piece.marker.remove();
  };
  new MutationObserver(removeFallback).observe(visual,{attributes:true,attributeFilter:['class']});
  if('DeviceOrientationEvent'in window&&matchMedia('(pointer:coarse)').matches){
    let neutral=null,started=false;
    const orientation=event=>{
      if(!Number.isFinite(event.gamma)||!Number.isFinite(event.beta))return;
      if(!neutral)neutral={gamma:event.gamma,beta:event.beta};
      setDepth((event.gamma-neutral.gamma)/23,(event.beta-neutral.beta)/23);
    };
    const startOrientation=async()=>{
      if(started)return;
      try{
        if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return;
        addEventListener('deviceorientation',orientation,{passive:true});started=true;
      }catch{}
    };
    if(typeof DeviceOrientationEvent.requestPermission==='function')visual.addEventListener('pointerdown',startOrientation,{once:true,passive:true});
    else {addEventListener('deviceorientation',orientation,{passive:true});started=true;}
  }
})();

// Interacciones visuales independientes de WebGL y Three.js.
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
  let depthX=0,depthY=0,depthCurrentX=0,depthCurrentY=0,depthFrame=0;
  let baseBounds=visual.getBoundingClientRect();
  const depthPlanes=document.createElement('div');
  depthPlanes.className='depth-planes';
  depthPlanes.style.cssText='position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden';
  visual.append(depthPlanes);
  const surfaces=['background','figure','crowd'].map(name=>{
    const canvas=document.createElement('canvas');
    canvas.className=`depth-plane depth-${name}`;
    canvas.style.cssText='position:absolute;left:0;top:0;right:auto;bottom:auto;inset:auto;opacity:1;pointer-events:none;will-change:transform';
    depthPlanes.append(canvas);
    return {name,canvas};
  });

  function figureMask(ctx,w,h){
    ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(.39*w,.84*h);
    ctx.bezierCurveTo(.37*w,.75*h,.36*w,.51*h,.37*w,.42*h);
    ctx.bezierCurveTo(.38*w,.36*h,.42*w,.34*h,.50*w,.34*h);
    ctx.bezierCurveTo(.59*w,.34*h,.63*w,.38*h,.63*w,.43*h);
    ctx.bezierCurveTo(.64*w,.55*h,.63*w,.77*h,.61*w,.84*h);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.ellipse(.50*w,.29*h,.13*w,.115*h,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(.40*w,.42*h);ctx.bezierCurveTo(.36*w,.33*h,.34*w,.23*h,.32*w,.14*h);
    ctx.moveTo(.61*w,.42*h);ctx.bezierCurveTo(.66*w,.32*h,.69*w,.23*h,.69*w,.14*h);
    ctx.lineWidth=.085*w;ctx.stroke();
    ctx.beginPath();ctx.ellipse(.32*w,.105*h,.05*w,.075*h,-.15,0,Math.PI*2);
    ctx.ellipse(.69*w,.105*h,.05*w,.075*h,.15,0,Math.PI*2);ctx.fill();
  }
  function crowdMask(ctx,w,h){
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,.66*h);ctx.lineTo(.08*w,.62*h);ctx.lineTo(.17*w,.67*h);
    ctx.lineTo(.24*w,.65*h);ctx.lineTo(.34*w,.72*h);ctx.lineTo(.42*w,.69*h);ctx.lineTo(.50*w,.75*h);
    ctx.lineTo(.59*w,.71*h);ctx.lineTo(.68*w,.74*h);ctx.lineTo(.78*w,.67*h);ctx.lineTo(.88*w,.69*h);
    ctx.lineTo(w,.65*h);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
  }
  function paintDepthPlanes(){
    if(!image.complete||!image.naturalWidth)return;
    const imageRect=image.getBoundingClientRect(),visualRect=visual.getBoundingClientRect();
    const scale=visualRect.width/(visual.offsetWidth||visualRect.width);
    const w=imageRect.width/scale,h=imageRect.height/scale,dpr=Math.min(devicePixelRatio||1,2);
    Object.assign(depthPlanes.style,{left:`${(imageRect.left-visualRect.left)/scale}px`,top:`${(imageRect.top-visualRect.top)/scale}px`,width:`${w}px`,height:`${h}px`});
    for(const {name,canvas} of surfaces){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      canvas.style.width=`${w}px`;canvas.style.height=`${h}px`;
      const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(image,0,0,w,h);
      if(name==='figure'||name==='crowd'){
        ctx.globalCompositeOperation='destination-in';
        if(name==='figure')figureMask(ctx,w,h);else crowdMask(ctx,w,h);
      }else{
        ctx.globalCompositeOperation='destination-out';figureMask(ctx,w,h);crowdMask(ctx,w,h);
      }
      ctx.globalCompositeOperation='source-over';
    }
  }

  function setDepth(x,y){
    depthX=Math.max(-1,Math.min(1,x));
    depthY=Math.max(-1,Math.min(1,y));
    dispatchEvent(new CustomEvent('tsil-depth-motion',{detail:{x:depthX,y:depthY}}));
    if(!depthFrame)depthFrame=requestAnimationFrame(animateDepth);
  }
  function animateDepth(){
    depthFrame=0;
    depthCurrentX+=(depthX-depthCurrentX)*.18;
    depthCurrentY+=(depthY-depthCurrentY)*.18;
    const travel=Math.min(115,Math.max(50,innerWidth*.08));
    const x=depthCurrentX*travel,y=-depthCurrentY*travel;
    visual.style.setProperty('--depth-x',`${x}px`);
    visual.style.setProperty('--depth-y',`${y}px`);
    layer.style.transform=`translate3d(${x}px,${y}px,0)`;
    const intensity=Math.min(1,Math.hypot(depthCurrentX,depthCurrentY));
    for(const {name,canvas} of surfaces){
      const factor=name==='background'?.18:name==='figure'?.75:1.3;
      const expansion=name==='background'?.025:name==='figure'?.08:.15;
      canvas.style.transform=`translate3d(${x*factor}px,${y*factor}px,0) scale(${1+intensity*expansion})`;
    }
    if(Math.abs(depthX-depthCurrentX)+Math.abs(depthY-depthCurrentY)>.004)depthFrame=requestAnimationFrame(animateDepth);
  }

  function draw(){
    const box=image.getBoundingClientRect();
    const frame=stage.getBoundingClientRect();
    pieces.forEach((piece,i)=>{
      const [x,y,w,h]=piece.crop;
      const left=box.left-frame.left+x*box.width;
      const top=box.top-frame.top+y*box.height;
      const width=w*box.width,height=h*box.height;
      piece.panel.style.cssText=`position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;background-image:url('./imagen.jpg');background-repeat:no-repeat;background-size:${box.width}px ${box.height}px;background-position:${-x*box.width}px ${-y*box.height}px;outline:1px solid #ff5a2c;box-shadow:0 12px 30px #0008;opacity:${active===i?1:0};transform:translate(${active===i?piece.dx*box.width:0}px,${active===i?piece.dy*box.height:0}px) scale(${active===i?1.06:1});transition:transform .5s,opacity .2s;pointer-events:none;z-index:6`;
      piece.marker.style.cssText=`position:absolute;left:${left+width/2-17}px;top:${top+height/2-17}px;width:35px;height:35px;border:1px solid #ff5a2c;border-radius:50%;background:#101112dd;color:#eeece7;font:700 11px Arial;cursor:pointer;z-index:7;pointer-events:auto`;
      piece.marker.setAttribute('aria-pressed',String(active===i));
    });
  }

  pieces.forEach((piece,i)=>{
    piece.panel=document.createElement('div');
    piece.panel.setAttribute('aria-hidden','true');
    layer.append(piece.panel);
    piece.marker=document.createElement('button');
    piece.marker.type='button';
    piece.marker.className='fallback-marker';
    piece.marker.textContent=piece.number;
    piece.marker.setAttribute('aria-label',`Separar fragmento ${piece.number}: ${piece.name}`);
    layer.append(piece.marker);
    piece.marker.addEventListener('mouseenter',()=>{active=i;draw()});
    piece.marker.addEventListener('mouseleave',()=>{if(active===i){active=-1;draw()}});
    piece.marker.addEventListener('click',()=>{active=active===i?-1:i;draw()});
  });

  visual.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    setDepth((event.clientX-baseBounds.left)/baseBounds.width*2-1,(event.clientY-baseBounds.top)/baseBounds.height*2-1);
  },{passive:true});
  visual.addEventListener('pointerleave',()=>setDepth(0,0),{passive:true});
  addEventListener('pointerout',event=>{
    if(event.relatedTarget)return;
    setDepth(0,0);
  });
  addEventListener('resize',()=>{baseBounds=visual.getBoundingClientRect();draw();paintDepthPlanes();},{passive:true});
  if(image.complete){draw();paintDepthPlanes();}else image.addEventListener('load',()=>{draw();paintDepthPlanes();},{once:true});
  visual.classList.contains('ready')&&depthPlanes.remove();
  new MutationObserver(()=>{if(visual.classList.contains('ready'))depthPlanes.remove();}).observe(visual,{attributes:true,attributeFilter:['class']});

  const tilt=document.getElementById('tilt');
  if(tilt&&'DeviceOrientationEvent'in window&&matchMedia('(pointer:coarse)').matches){
    tilt.classList.add('available');
    let neutral=null,started=false;
    const orientation=event=>{
      if(!Number.isFinite(event.gamma)||!Number.isFinite(event.beta))return;
      if(!neutral)neutral={gamma:event.gamma,beta:event.beta};
      setDepth((event.gamma-neutral.gamma)/17,(event.beta-neutral.beta)/17);
      tilt.textContent='Inclinación activa';
    };
    tilt.addEventListener('click',async()=>{
      if(started)return;
      try{
        if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw new Error('Permission not granted');
        addEventListener('deviceorientation',orientation,{passive:true});
        started=true;tilt.textContent='Mueve el móvil ↗';
      }catch(error){tilt.textContent='Usa el dedo ↗';}
    });
  }
})();

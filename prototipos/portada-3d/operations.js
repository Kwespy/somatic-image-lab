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

  function setDepth(x,y){
    depthX=Math.max(-1,Math.min(1,x));
    depthY=Math.max(-1,Math.min(1,y));
    if(!depthFrame)depthFrame=requestAnimationFrame(animateDepth);
  }
  function animateDepth(){
    depthFrame=0;
    depthCurrentX+=(depthX-depthCurrentX)*.18;
    depthCurrentY+=(depthY-depthCurrentY)*.18;
    visual.style.setProperty('--depth-x',`${depthCurrentX*42}px`);
    visual.style.setProperty('--depth-y',`${-depthCurrentY*42}px`);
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

  function moveDepth(x,y){
    depthX=x;depthY=y;
    if(visual.classList.contains('ready')){
      const canvas=visual.querySelector('canvas');
      if(canvas){
        canvas.style.transformOrigin='center';
        canvas.style.transform=`translate3d(${x*28}px,${y*28}px,0) scale(1.08)`;
        return;
      }
    }
    image.style.transform=`translate(calc(-50% + ${x*28}px),calc(-50% + ${y*28}px)) scale(1.06)`;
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
  addEventListener('pointerout',event=>{
    if(event.relatedTarget)return;
    setDepth(0,0);
  });
  addEventListener('resize',()=>{baseBounds=visual.getBoundingClientRect();draw();},{passive:true});
  if(image.complete)draw();else image.addEventListener('load',draw,{once:true});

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

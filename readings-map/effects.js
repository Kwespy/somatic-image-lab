// Intervenciones sobre una sola fotografía. Son ejemplos de lectura de TSIL;
// las marcas, recortes y rótulos no son datos extraídos de la escena.
const ink='#eeece7', hot='#eeece7', dark='rgba(12,12,11,.78)';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const degradedCache=new Map();
function degradedSource(photograph,size,W,H){
  const key=`${photograph.naturalWidth}x${photograph.naturalHeight}:${size}:${W}/${H}`;
  if(degradedCache.has(key))return degradedCache.get(key);
  const canvas=document.createElement('canvas');canvas.width=size;canvas.height=Math.round(size*H/W);
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.filter='grayscale(1)';
  const nw=photograph.naturalWidth,nh=photograph.naturalHeight,aspect=W/H;let sx=0,sy=0,sw=nw,sh=nh;
  if(nw/nh>aspect){sw=nh*aspect;sx=(nw-sw)/2;}else{sh=nw/aspect;sy=(nh-sh)/2;}
  ctx.drawImage(photograph,sx,sy,sw,sh,0,0,canvas.width,canvas.height);ctx.filter='none';
  ctx.fillStyle='rgba(52,65,74,.22)';ctx.fillRect(0,0,canvas.width,canvas.height);degradedCache.set(key,canvas);return canvas;
}
export const activeEffects=new Set(['007','008','009','011','013','014','017','018','019','021','023','024','027','029','030','033','034','036','038','039','041','042','043','045','048','050','052','053']);

export function drawEffect(ctx,id,{photo,focus,language,photograph,W,H,mobile,label}){
  const t=(es,en)=>language==='en'?en:es;
  const strokeTone=color=>color;
  const line=(x,y,X,Y,color=ink,width=1)=>{ctx.strokeStyle=strokeTone(color);ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();};
  const rect=(x,y,w,h,color=ink,width=1)=>{ctx.strokeStyle=strokeTone(color);ctx.lineWidth=width;ctx.strokeRect(x,y,w,h);};
  const fill=(x,y,w,h,color=dark)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const dot=(x,y,r=5,color=hot)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const circle=(x,y,r,color=ink,width=1)=>{ctx.strokeStyle=strokeTone(color);ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();};
  const text=(s,x,y,color=ink,size=13)=>label(s,x,y,color,size);
  const tag=(s,x=665,y=135)=>label(s,x,y,ink,12,'tag');
  const arrow=(x,y,X,Y,color=hot)=>{line(x,y,X,Y,color,2);const a=Math.atan2(Y-y,X-x);line(X,Y,X-12*Math.cos(a-.5),Y-12*Math.sin(a-.5),color,2);line(X,Y,X-12*Math.cos(a+.5),Y-12*Math.sin(a+.5),color,2);};
  const crop=(x,y,w,h,dx,dy,dw,dh)=>{ctx.save();ctx.filter='grayscale(1)';ctx.drawImage(photograph,x,y,w,h,dx,dy,dw,dh);ctx.filter='none';ctx.fillStyle='rgba(52,65,74,.22)';ctx.fillRect(dx,dy,dw,dh);ctx.restore();};
  const cropWindow=(u,v,du,dv,dx,dy,dw,dh)=>{
    const nw=photograph.naturalWidth,nh=photograph.naturalHeight,aspect=W/H;
    let sx=0,sy=0,sw=nw,sh=nh;
    if(nw/nh>aspect){sw=nh*aspect;sx=(nw-sw)/2;}else{sh=nw/aspect;sy=(nh-sh)/2;}
    crop(sx+u*sw,sy+v*sh,du*sw,dv*sh,dx,dy,dw,dh);
  };
  const contrastPhoto=(x,y,w,h,amount=1.65)=>{
    const nw=photograph.naturalWidth,nh=photograph.naturalHeight,aspect=w/h;
    let sx=0,sy=0,sw=nw,sh=nh;
    if(nw/nh>aspect){sw=nh*aspect;sx=(nw-sw)/2;}else{sh=nw/aspect;sy=(nh-sh)/2;}
    ctx.save();ctx.filter=`grayscale(1) contrast(${amount})`;ctx.drawImage(photograph,sx,sy,sw,sh,x,y,w,h);ctx.filter='none';
    ctx.fillStyle='rgba(52,65,74,.22)';ctx.fillRect(x,y,w,h);ctx.restore();
  };
  const window=(x,y,w,h)=>{fill(0,0,W,H,'rgba(8,9,10,.64)');ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();photo(ctx);ctx.restore();rect(x,y,w,h,hot,3);};
  const bars=(x,y,w,h,n=24)=>{for(let i=0;i<n;i++){let b=(Math.sin(i*12.7)*.5+.5)*h;fill(x+i*w/n,y+h-b,w/n-2,b,i%5===0?hot:'rgba(238,236,231,.7)');}};
  const vignette=()=>fill(0,0,W,H,'rgba(8,8,7,.38)');
  const f=clamp(focus.x,160,840), g=clamp(focus.y,140,600);
  photo(ctx);
  switch(id){
    case '006': // Geología: el archivo visible está sostenido por materiales y energía.
      vignette();for(let i=0;i<8;i++){line(0,485+i*18,1000,470+i*23,i%2?hot:'rgba(238,236,231,.58)',1);}
      for(let i=0;i<46;i++)dot((i*97)%1000,500+(i*53)%220,1+(i%3),i%4?ink:hot);
      tag(t('MATERIA → ENERGÍA → IMAGEN','MATTER → ENERGY → IMAGE'),585,160);arrow(744,177,745,480);break;
    case '007': // La interfaz altera qué parte de la imagen llega a verse.
      window(200,150,590,395);fill(658,145,152,45);text(t('VER / FILTRAR','VIEW / FILTER'),668,173);rect(180,130,632,435,ink,1);
      for(let i=0;i<4;i++){fill(810,200+i*68,35,48,i===2?hot:'rgba(238,236,231,.45)');line(845,224+i*68,925,224+i*68);}
      line(f,150,f,545,hot,1);break;
    case '008': // Un cuerpo encuadra información para convertirla en experiencia.
      vignette();ctx.save();ctx.beginPath();ctx.arc(f,g,165,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,165,ink,2);
      for(let i=0;i<10;i++)line(650+i*22,155,650+i*22,260,'rgba(238,236,231,.4)',1);
      arrow(770,305,f+110,g-95);tag(t('CUERPO / ENCUADRE','BODY / FRAME'),660,145);break;
    case '009': // La imagen corporal aparece segmentada, sin separarse de sus unidades.
      const stripH=H/12;
      for(let i=0;i<12;i++){
        const y=i*stripH,distance=Math.abs(y+stripH/2-g);
        const shift=(i%2?1:-1)*Math.max(0,9-distance*.04);
        cropWindow(0,i/12,1,1/12,shift,y,W,stripH);
      }
      break;
    case '010': // Formularios y protocolos median antes de la vista final.
      vignette();fill(587,155,320,350);rect(587,155,320,350,ink,1);tag(t('ANTES DE VER','BEFORE VIEWING'),600,190);
      for(let i=0;i<4;i++){rect(611,220+i*58,27,27,i===2?hot:ink);line(658,235+i*58,865,235+i*58,ink,1);}
      arrow(747,510,747,589);break;
    case '011': // La misma escena bajo un marco de versión cambiante.
      ctx.save();ctx.beginPath();ctx.rect(f,0,W-f,H);ctx.clip();photo(ctx,24,0,W,H);ctx.restore();line(f,120,f,610,hot,3);
      tag(t('VERSIÓN 1','VERSION 1'),185,145);tag(t('ACTUALIZACIÓN 2','UPDATE 2'),650,145);circle(f,363,16,hot,2);break;
    case '012': // La foto se vuelve divisible y recombinable como datos.
      vignette();for(let y=145;y<490;y+=86)for(let x=360;x<935;x+=96){const sx=clamp(x+(x+y)%3*65,0,900),sy=clamp(y+(x*y)%5*19,0,640);crop(sx/1000*photograph.naturalWidth,sy/740*photograph.naturalHeight,photograph.naturalWidth*.09,photograph.naturalHeight*.12,x,y,93,83);rect(x,y,93,83,'rgba(238,236,231,.4)',1);}
      rect(354,139,584,442,hot,2);tag(t('REORGANIZAR / DATOS','REARRANGE / DATA'),620,135);break;
    case '013': // Recibir luz, proyectar una imagen y fijarla en un soporte.
      const paneW=228,paneH=350,paneY=205,paneXs=[145,386,627];
      {const x=paneXs[0];ctx.save();ctx.beginPath();ctx.rect(x,paneY,paneW,paneH);ctx.clip();
       ctx.translate(2*x+paneW,2*paneY+paneH);ctx.scale(-1,-1);photo(ctx,x,paneY,paneW,paneH);ctx.restore();}
      {const x=paneXs[1],slant=(f/W-.5)*20;ctx.save();ctx.beginPath();ctx.moveTo(x+18,paneY);ctx.lineTo(x+paneW,paneY+slant);ctx.lineTo(x+paneW-18,paneY+paneH);ctx.lineTo(x,paneY+paneH-slant);ctx.closePath();ctx.clip();
       ctx.transform(1,slant/paneH,0,1,0,0);photo(ctx,x,paneY,paneW,paneH);ctx.restore();}
      photo(ctx,paneXs[2],paneY,paneW,paneH);
      line(382,190,382,565,ink,.8);line(625,190,625,565,ink,.8);
      break;
    case '014': // La misma imagen cambia al moverse su marco de referencia.
      {const w=360,h=300,x=clamp(f-w/2,18,W-w-18),y=clamp(g-h/2,20,H-h-20);
       const angle=(f/W-.5)*.16,scale=.94+(g/H)*.12;
       ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(f,g);ctx.rotate(angle);ctx.scale(scale,scale);photo(ctx,-f,-g,W,H);ctx.restore();
       rect(x,y,w,h,ink,.8);}
      break;
    case '015': // Las seis capas de la computación planetaria sostienen la vista.
      vignette();const names=language==='en'?['EARTH','CLOUD','CITY','ADDRESS','INTERFACE','USER']:['TIERRA','NUBE','CIUDAD','DIRECCIÓN','INTERFAZ','USUARIO'];
      names.forEach((s,i)=>{const x=210+i*23,y=145+i*67;ctx.save();ctx.beginPath();ctx.rect(x,y,615,56);ctx.clip();photo(ctx,i*7,0,W,H);ctx.restore();fill(x,y,185,56,'rgba(10,10,9,.72)');rect(x,y,615,56,i===5?hot:ink,1);text(s,x+15,y+35,ink,13);});break;
    case '016': // Una imagen cambia de acción al pasar por soportes y redes.
      vignette();for(let i=0;i<3;i++){const x=235+i*225,y=196+(i%2)*62;ctx.save();ctx.beginPath();ctx.rect(x,y,188,230);ctx.clip();photo(ctx,x-40,y-50,W*.6,H*.65);ctx.restore();rect(x,y,188,230,i===2?hot:ink,2);if(i)arrow(x-30,y+95,x-4,y+95);}
      tag(t('MATERIAL → RED → PÚBLICO','MATERIAL → NETWORK → PUBLIC'),557,160);break;
    case '017': // La mirada cambia la relación con lo que la imagen deja ver.
      fill(0,0,W,H,'rgba(8,9,10,.72)');
      {const r=clamp(118+g*.055,130,165);ctx.save();ctx.beginPath();ctx.arc(f,g,r,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,r,ink,.8);}
      break;
    case '018': // Lectura maquínica sin destinatario humano.
      vignette();for(let i=0;i<5;i++){let x=235+i*130,y=180+(i%2)*90;rect(x,y,102,195,i===2?hot:ink,2);text(String(i+1).padStart(2,'0'),x+10,y+28,ink,13);}
      line(f,175,f,560,hot,2);bars(310,550,520,65);tag(t('LECTURA AUTOMÁTICA','MACHINE READING'),635,145);break;
    case '019': // La foto deja de ser escena y funciona como espacio de seguimiento.
      fill(0,0,W,H,'rgba(8,9,10,.72)');
      {const x=clamp(f-145,8,W-298),y=clamp(g-105,8,H-218),w=290,h=210;
       ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();contrastPhoto(x,y,w,h,1.9);ctx.restore();
       rect(x,y,w,h,ink,.8);line(f,0,f,H,ink,.7);line(0,g,W,g,ink,.7);
       line(f,g,f+(f<W/2?125:-125),g+(g<H/2?72:-72),ink,.9);}
      break;
    case '020': // El marco expositivo distribuye valor y atención.
      vignette();fill(155,155,740,420,'rgba(230,226,217,.82)');ctx.save();ctx.beginPath();ctx.rect(390,190,330,330);ctx.clip();photo(ctx,190,65,620,470);ctx.restore();rect(390,190,330,330,'#151512',12);
      fill(730,400,105,38,'#f8f6f0');text(t('SIN TÍTULO','UNTITLED'),738,423,'#151512',10);break;
    case '021': // Una falla posible se vuelve visible en la propia imagen.
      vignette();const x=clamp(f,350,760);ctx.save();ctx.beginPath();ctx.rect(x,145,160,365);ctx.clip();photo(ctx,20,0,W,H);ctx.restore();
      line(x,145,x+25,260,hot,3);line(x+25,260,x-17,365,hot,3);line(x-17,365,x+12,510,hot,3);tag(t('FALLA DEL ENCUADRE','FRAME FAILURE'),665,135);break;
    case '022': // La cantidad de participantes no decide por sí sola el poder.
      vignette();for(let i=0;i<7;i++){circle(215+i*96,255,25,ink,2);line(215+i*96,280,215+i*96,380,ink,2);}
      rect(645,388,280,105,hot,2);text(t('¿QUIÉN DECIDE?','WHO DECIDES?'),674,449,ink,20);for(let i=0;i<7;i++)arrow(215+i*96,385,720,388,ink);break;
    case '023': // La apariencia inmediata se abre en capas de exposición.
      {const spread=4+Math.abs(f-500)*.018,vertical=3+Math.abs(g-370)*.012;
       for(let i=3;i>=0;i--){ctx.save();ctx.globalAlpha=.12+i*.045;photo(ctx,(i-1.5)*spread,(i-1.5)*vertical,W,H);ctx.restore();}}
      break;
    case '024': // La circulación produce copias cada vez más degradadas.
      {const copies=[{size:210,x:clamp(f-365,8,710),y:clamp(g-190,8,460)},
                     {size:105,x:clamp(f-245,8,820),y:clamp(g-80,8,575)},
                     {size:52,x:clamp(f-125,8,900),y:clamp(g+30,8,640)}];
       copies.forEach(({size,x,y})=>{const small=degradedSource(photograph,size,W,H);
         ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(small,x,y,220,162);ctx.restore();rect(x,y,220,162,ink,.7);});}
      break;
    case '025': // Tres posiciones implicadas en un encuentro fotográfico.
      vignette();[[255,300],[710,250],[510,530]].forEach(([x,y],i)=>{circle(x,y,42,i===1?hot:ink,2);text(String(i+1),x-5,y+5,ink,14);});
      line(255,300,710,250);line(710,250,510,530);line(510,530,255,300);tag(t('APARECE / FOTOGRAFÍA / MIRA','APPEARS / PHOTOGRAPHS / LOOKS'),590,140);break;
    case '026': // La pantalla organiza cómo buscamos sentido.
      vignette();rect(220,158,590,400,ink,2);line(220,205,810,205,ink,2);circle(248,180,6,hot);circle(273,180,6,ink);
      rect(250,238,520,205,hot,2);fill(250,460,320,18,'rgba(238,236,231,.42)');fill(250,494,410,12,'rgba(238,236,231,.24)');tag(t('MARCO DE VISIÓN','FRAME OF VIEW'),652,145);break;
    case '027': // Una mirada se acerca a la superficie y a su textura.
      vignette();ctx.save();ctx.beginPath();ctx.arc(f,g,174,0,Math.PI*2);ctx.clip();photo(ctx,-175,-130,1330,990);ctx.restore();circle(f,g,174,hot,3);
      for(let i=0;i<20;i++)dot(f-120+(i*49)%235,g-105+(i*71)%210,1.3,'rgba(238,236,231,.6)');tag(t('CERCA DE LA SUPERFICIE','CLOSE TO THE SURFACE'),635,145);break;
    case '028': // Un archivo sin nombre deja abierta la relación que lo transmite.
      vignette();rect(225,135,570,310,ink,2);fill(225,384,570,61,'rgba(10,10,9,.8)');text(t('NOMBRE: __________________','NAME: __________________'),252,422,ink,17);
      tag(t('¿QUIÉN RECUERDA?','WHO REMEMBERS?'),625,145);break;
    case '029': // Un diagrama desordena el cliché reconocible.
      vignette();for(let i=0;i<15;i++){let x=280+i*37,y=210+(i%3)*53;line(x,y,x+135,y+140,i%4?ink:hot,8);}
      ctx.save();ctx.beginPath();ctx.arc(f,g,105,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,105,hot,3);tag(t('INTERRUMPIR EL CLICHÉ','DISRUPT THE CLICHÉ'),625,145);break;
    case '030': // Un punto desplaza tensiones en el campo.
      vignette();for(let i=0;i<13;i++){let a=i*Math.PI*2/13;arrow(500+Math.cos(a)*220,365+Math.sin(a)*165,f,g,i%3?ink:hot);}
      dot(f,g,12,hot);circle(f,g,27,ink,2);tag(t('PESO / DIRECCIÓN','WEIGHT / DIRECTION'),640,145);break;
    case '031': // La composición orienta la atención antes de una interpretación.
      vignette();const points=[[690,200],[530,340],[335,460],[620,535]];points.forEach(([x,y],i)=>{circle(x,y,26,i===0?hot:ink,2);text(String(i+1),x-5,y+5,ink,14);if(i)arrow(points[i-1][0],points[i-1][1],x,y,hot);});
      tag(t('RECORRIDO DE LA MIRADA','PATH OF ATTENTION'),615,145);break;
    case '032': // Diseño de acceso: una barrera existe antes de ver la foto.
      vignette();fill(250,135,515,440,'rgba(10,10,9,.85)');rect(250,135,515,440,ink,2);line(250,230,765,230,hot,3);
      circle(505,336,38,hot,3);line(505,374,505,420,hot,4);tag(t('ACCESO CONDICIONADO','CONDITIONAL ACCESS'),610,145);break;
    case '033': // La expectativa se corrige al recibir más del campo.
      vignette();let w=clamp(f,260,800);ctx.save();ctx.beginPath();ctx.rect(200,175,w-200,360);ctx.clip();photo(ctx);ctx.restore();rect(200,175,w-200,360,hot,3);
      for(let i=0;i<4;i++)line(w+15,210+i*83,860,210+i*83,ink,2);tag(t('ANTICIPAR → CORREGIR','ANTICIPATE → CORRECT'),615,145);break;
    case '034': // Una acción desplaza la imagen y deja una respuesta detrás.
      {const w=330,h=255,x=clamp(f-w/2,8,W-w-8),y=clamp(g-h/2,8,H-h-8);
       const responseX=clamp(x+(f-500)*.24,8,W-w-8),responseY=clamp(y+(g-370)*.18,8,H-h-8);
       ctx.save();ctx.beginPath();ctx.rect(responseX,responseY,w,h);ctx.clip();ctx.globalAlpha=.6;photo(ctx,responseX-(f-500)*.1,responseY-(g-370)*.1,W,H);ctx.restore();
       ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();photo(ctx,x-(f-500)*.18,y-(g-370)*.14,W,H);ctx.restore();
       rect(responseX,responseY,w,h,'rgba(238,236,231,.55)',.7);rect(x,y,w,h,ink,1);}
      break;
    case '035': // La reproducción cambia el lugar de encuentro de una misma imagen.
      vignette();for(let i=0;i<3;i++){const x=180+i*250;ctx.save();ctx.beginPath();ctx.rect(x,235,205,245);ctx.clip();photo(ctx,x-120,100+i*25,620,430);ctx.restore();rect(x,235,205,245,i===2?hot:ink,2);}
      tag(t('MISMA IMAGEN / OTRO LUGAR','SAME IMAGE / NEW CONTEXT'),610,145);break;
    case '036': // Una familiaridad visual alterada puede inquietar.
      photo(ctx);ctx.save();ctx.globalAlpha=.5;photo(ctx,18,0,980,H);ctx.restore();vignette();
      ctx.save();ctx.beginPath();ctx.arc(f,g,130,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,130,hot,2);tag(t('FAMILIAR / EXTRAÑO','FAMILIAR / UNCANNY'),640,145);break;
    case '037': // Fotografiar transforma la escena en un objeto transportable.
      vignette();for(let i=0;i<3;i++){const x=195+i*180,y=235+i*30;fill(x,y,245,275,'#eee9df');ctx.save();ctx.beginPath();ctx.rect(x+12,y+12,221,210);ctx.clip();photo(ctx,x-40,y-80,480,370);ctx.restore();dot(x+122,y-5,6,hot);}
      tag(t('CONSERVAR / CIRCULAR','KEEP / CIRCULATE'),640,145);break;
    case '038': // El cuerpo mueve el marco; el medio reorganiza lo que aparece.
      {const w=310,h=235,x=clamp(f-w/2,8,W-w-8),y=clamp(g-h/2,8,H-h-8);
       ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();photo(ctx,x-(f-500)*.28,y-(g-370)*.22,W,H);ctx.restore();
       rect(x,y,w,h,ink,1);line(x+12,y+12,x+42,y+12,ink,.7);line(x+12,y+12,x+12,y+42,ink,.7);}
      break;
    case '039': // Fragmentos de una misma imagen forman una constelación móvil.
      {const fragments=[
        {u:.02,v:.02,du:.44,dv:.46,x:clamp(150+(f-500)*.12,22,260),y:clamp(120+(g-370)*.08,18,230),w:270,h:230},
        {u:.52,v:.03,du:.44,dv:.42,x:clamp(525-(f-500)*.1,420,700),y:clamp(155-(g-370)*.08,22,260),w:250,h:210},
        {u:.1,v:.53,du:.38,dv:.42,x:clamp(245-(f-500)*.08,30,360),y:clamp(430-(g-370)*.1,300,480),w:230,h:210},
        {u:.55,v:.52,du:.42,dv:.44,x:clamp(625+(f-500)*.12,430,740),y:clamp(430+(g-370)*.1,290,480),w:250,h:220}
       ];
       fragments.forEach(a=>{cropWindow(a.u,a.v,a.du,a.dv,a.x,a.y,a.w,a.h);rect(a.x,a.y,a.w,a.h,ink,.7);});}
      break;
    case '040': // Un ranking decide la visibilidad de una búsqueda.
      vignette();fill(260,145,600,420);rect(260,145,600,420,ink,2);tag(t('RESULTADOS','RESULTS'),300,185);
      for(let i=0;i<4;i++){const y=205+i*81;rect(290,y,150,67,i===0?hot:ink,2);text('0'+(i+1),470,y+42,i===0?hot:ink,25);line(520,y+25,810,y+25,ink,1);line(520,y+47,720,y+47,ink,1);}break;
    case '041': // El contraste y la escala hacen que la forma organice el sentido.
      {const w=260,h=250,x=clamp(f-w/2,8,W-w-8),y=clamp(g-h/2,8,H-h-8);
       ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();contrastPhoto(x,y,w,h,1.8);ctx.restore();
       rect(x,y,w,h,ink,.8);}
      break;
    case '042': // Una frontera móvil mezcla la imagen fotográfica y su lectura técnica.
      {const band=clamp(f-95,0,W-190);
       contrastPhoto(band,0,190,H,1.8);
       ctx.save();ctx.beginPath();ctx.rect(band,0,190,H);ctx.clip();
       for(let x=band+8;x<band+190;x+=12)line(x,0,x,H,'rgba(238,236,231,.26)',.55);
       for(let y=8;y<H;y+=12)line(band,y,band+190,y,'rgba(238,236,231,.18)',.5);
       ctx.restore();line(band,0,band,H,ink,.8);line(band+190,0,band+190,H,ink,.8);}
      break;
    case '043': // Ajustar una imagen con la herramienta, recibir su respuesta.
      vignette();rect(220,180,420,315,ink,2);rect(350,245,390,315,hot,2);arrow(645,345,745,345);arrow(735,450,640,450);
      circle(f,g,35,hot,2);tag(t('AJUSTAR → RESPUESTA','ADJUST → RESPONSE'),610,145);break;
    case '044': // Falso color como traducción, sin fingir registro térmico.
      vignette();ctx.save();ctx.beginPath();ctx.rect(455,170,360,355);ctx.clip();photo(ctx);fill(455,170,180,355,'rgba(238,236,231,.18)');fill(635,170,180,355,'rgba(238,236,231,.1)');ctx.restore();rect(455,170,360,355,ink,2);
      tag(t('SIMULACIÓN · NO TÉRMICA','SIMULATION · NOT THERMAL'),560,145);break;
    case '045': // La perspectiva organiza una vista y deja zonas inaccesibles.
      vignette();const van=[f,260];for(let x=105;x<=905;x+=160)line(x,590,van[0],van[1],ink,1);
      fill(710,245,185,245,'rgba(10,10,9,.85)');rect(710,245,185,245,hot,2);text(t('OCULTO','HIDDEN'),735,370,ink,17);tag(t('UNA POSICIÓN','ONE POSITION'),625,145);break;
    case '046': // Un feed encadena imágenes y dirige tiempo de atención.
      vignette();rect(520,115,300,500,ink,2);fill(520,115,300,50);text('•••',535,149,ink,19);rect(535,180,270,260,hot,2);
      for(let i=0;i<3;i++)fill(545,480+i*38,215-i*27,11,'rgba(238,236,231,.55)');arrow(842,245,842,475);tag(t('DESLIZAR / REPETIR','SCROLL / REPEAT'),650,145);break;
    case '047': // No inventamos una fábrica: el antes de esta protesta queda fuera.
      vignette();rect(180,180,425,355,ink,2);fill(605,180,215,355,'rgba(10,10,9,.91)');rect(605,180,215,355,hot,2);
      text(t('¿QUÉ PASÓ','WHAT HAPPENED'),626,317,ink,16);text(t('ANTES?','BEFORE?'),626,347,ink,16);arrow(585,365,625,365);break;
    case '048': // Una variación local desplaza y reorganiza las capas cercanas.
      {const stripH=H/18;
       for(let i=0;i<18;i++){
         const y=i*stripH,dist=Math.abs(y+stripH/2-g),strength=Math.max(0,1-dist/185);
         const shift=Math.sin((i+f*.025)*1.3)*strength*18;
         cropWindow(0,i/18,1,1/18,shift,y,W,stripH);
       }
       circle(f,g,54,'rgba(238,236,231,.7)',.65);}
      break;
    case '049': // Publicar no equivale a ser visto: filtro en el camino.
      vignette();rect(225,205,250,275,ink,2);rect(650,205,250,275,ink,2);fill(540,180,60,355,'rgba(10,10,9,.92)');rect(540,180,60,355,hot,2);
      arrow(475,343,540,343);line(540,230,600,460,hot,5);text(t('PUBLICADA','POSTED'),275,192,ink,14);text(t('VISIBLE','VISIBLE'),727,192,ink,14);break;
    case '050': // Pausas y desplazamientos dejan una secuencia calculable.
      vignette();for(let i=0;i<7;i++){const x=240+i*91,y=250+Math.sin(i*1.5)*90;dot(x,y,8,i===6?hot:ink);if(i)arrow(240+(i-1)*91,250+Math.sin((i-1)*1.5)*90,x,y,hot);}
      circle(f,g,60,hot,2);tag(t('RASTROS → PREDICCIÓN','TRACES → PREDICTION'),630,145);break;
    case '051': // Cambiar el orden cambia qué imagen parece representar a otros.
      vignette();for(let i=0;i<4;i++){const x=220+i*170;rect(x,260,145,210,i===0?hot:ink,2);text('0'+(i+1),x+18,302,i===0?hot:ink,21);}
      arrow(750,500,280,500);tag(t('ORDEN DE APARICIÓN','ORDER OF APPEARANCE'),605,145);break;
    case '052': // Solo cambia la etiqueta; la fotografía permanece idéntica.
      vignette();rect(165,160,670,240,ink,2);const label=f>500?t('DISTURBIO','RIOT'):t('PROTESTA','PROTEST');
      tag(label,565,215);line(240,325,760,325,ink,2);dot(f,325,12,hot);
      text(t('PROTESTA','PROTEST'),220,370,ink,12);text(t('DISTURBIO','RIOT'),705,370,ink,12);break;
    case '053': // La imagen llega a moderación aislada de la conversación que la rodea.
      vignette();
      const mx=clamp(f-260,140,430),my=clamp(g-185,115,300);
      ctx.save();ctx.beginPath();ctx.rect(mx,my,520,360);ctx.clip();photo(ctx,mx-65,my-35,650,430);ctx.restore();
      rect(mx,my,520,360,ink,2);rect(mx+15,my-14,520,360,hot,2);
      fill(mx+28,my+290,200,42,'rgba(9,10,11,.83)');text(t('IMAGEN SOLA','IMAGE ALONE'),mx+40,my+317,ink,12);
      line(mx+534,my+60,mx+610,my+15,hot,2);
      tag(t('EL CONTEXTO QUEDA FUERA','CONTEXT FALLS OUTSIDE'),mx+470,my-28);break;
    default:
      vignette();
      const gx=clamp(f-250,145,435),gy=clamp(g-175,115,300);
      ctx.save();ctx.beginPath();ctx.rect(gx,gy,500,350);ctx.clip();photo(ctx,gx-50,gy-30,610,410);ctx.restore();
      rect(gx,gy,500,350,ink,2);rect(gx+14,gy-13,500,350,hot,2);break;
  }
}

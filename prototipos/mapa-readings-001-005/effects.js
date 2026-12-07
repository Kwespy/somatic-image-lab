// Intervenciones sobre una sola fotografía. Son ejemplos de lectura de TSIL;
// las marcas, recortes y rótulos no son datos extraídos de la escena.
const ink='#f2eee5', hot='#ff5a2c', dark='rgba(12,12,11,.78)';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const activeEffects=new Set(['007','008','011','018','021','027','029','030','033','036','043','045','050','052']);

export function drawEffect(ctx,id,{photo,focus,language,photograph,W,H,mobile}){
  const t=(es,en)=>language==='en'?en:es;
  const line=(x,y,X,Y,color=ink,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();};
  const rect=(x,y,w,h,color=ink,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.strokeRect(x,y,w,h);};
  const fill=(x,y,w,h,color=dark)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const dot=(x,y,r=5,color=hot)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const circle=(x,y,r,color=ink,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();};
  const text=(s,x,y,color=ink,size=13)=>{ctx.fillStyle=color;ctx.font=`600 ${size*(mobile?1.45:1)}px Arial, sans-serif`;ctx.fillText(s,x,y);};
  const tag=(s,x=665,y=135)=>{const w=Math.min(360,Math.max(92,s.length*(mobile?10:8)+23));fill(x,y-(mobile?32:22),w,mobile?43:32,'rgba(12,12,11,.82)');text(s,x+10,y,ink,12);};
  const arrow=(x,y,X,Y,color=hot)=>{line(x,y,X,Y,color,2);const a=Math.atan2(Y-y,X-x);line(X,Y,X-12*Math.cos(a-.5),Y-12*Math.sin(a-.5),color,2);line(X,Y,X-12*Math.cos(a+.5),Y-12*Math.sin(a+.5),color,2);};
  const crop=(x,y,w,h,dx,dy,dw,dh)=>{ctx.drawImage(photograph,x,y,w,h,dx,dy,dw,dh);};
  const window=(x,y,w,h)=>{fill(0,0,W,H,'rgba(8,9,10,.64)');ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();photo(ctx);ctx.restore();rect(x,y,w,h,hot,3);};
  const bars=(x,y,w,h,n=24)=>{for(let i=0;i<n;i++){let b=(Math.sin(i*12.7)*.5+.5)*h;fill(x+i*w/n,y+h-b,w/n-2,b,i%5===0?hot:'rgba(242,238,229,.7)');}};
  const vignette=()=>fill(0,0,W,H,'rgba(8,8,7,.38)');
  const f=clamp(focus.x,160,840), g=clamp(focus.y,140,600);
  photo(ctx);
  switch(id){
    case '006': // Geología: el archivo visible está sostenido por materiales y energía.
      vignette();for(let i=0;i<8;i++){line(0,485+i*18,1000,470+i*23,i%2?hot:'rgba(240,238,230,.58)',1);}
      for(let i=0;i<46;i++)dot((i*97)%1000,500+(i*53)%220,1+(i%3),i%4?ink:hot);
      tag(t('MATERIA → ENERGÍA → IMAGEN','MATTER → ENERGY → IMAGE'),585,160);arrow(744,177,745,480);break;
    case '007': // La interfaz altera qué parte de la imagen llega a verse.
      window(200,150,590,395);fill(658,145,152,45);text(t('VER / FILTRAR','VIEW / FILTER'),668,173);rect(180,130,632,435,ink,1);
      for(let i=0;i<4;i++){fill(810,200+i*68,35,48,i===2?hot:'rgba(240,238,230,.45)');line(845,224+i*68,925,224+i*68);}
      line(f,150,f,545,hot,1);break;
    case '008': // Un cuerpo encuadra información para convertirla en experiencia.
      vignette();ctx.save();ctx.beginPath();ctx.arc(f,g,165,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,165,ink,2);
      for(let i=0;i<10;i++)line(650+i*22,155,650+i*22,260,'rgba(240,238,230,.4)',1);
      arrow(770,305,f+110,g-95);tag(t('CUERPO / ENCUADRE','BODY / FRAME'),660,145);break;
    case '009': // Lo que parece información libre está conectado con cuerpos.
      vignette();for(let i=0;i<7;i++){const x=210+i*105;rect(x,190,66,55,ink,1);text('0'+(i+1),x+12,223,ink,14);arrow(x+33,245,x+33,390);dot(x+33,390,8);}
      line(180,435,870,435,hot,3);tag(t('CUERPOS ↔ DATOS','BODIES ↔ DATA'));break;
    case '010': // Formularios y protocolos median antes de la vista final.
      vignette();fill(587,155,320,350);rect(587,155,320,350,ink,1);tag(t('ANTES DE VER','BEFORE VIEWING'),600,190);
      for(let i=0;i<4;i++){rect(611,220+i*58,27,27,i===2?hot:ink);line(658,235+i*58,865,235+i*58,ink,1);}
      arrow(747,510,747,589);break;
    case '011': // La misma escena bajo un marco de versión cambiante.
      ctx.save();ctx.beginPath();ctx.rect(f,0,W-f,H);ctx.clip();photo(ctx,24,0,W,H);ctx.restore();line(f,120,f,610,hot,3);
      tag(t('VERSIÓN 1','VERSION 1'),185,145);tag(t('ACTUALIZACIÓN 2','UPDATE 2'),650,145);circle(f,363,16,hot,2);break;
    case '012': // La foto se vuelve divisible y recombinable como datos.
      vignette();for(let y=145;y<490;y+=86)for(let x=360;x<935;x+=96){const sx=clamp(x+(x+y)%3*65,0,900),sy=clamp(y+(x*y)%5*19,0,640);crop(sx/1000*photograph.naturalWidth,sy/740*photograph.naturalHeight,photograph.naturalWidth*.09,photograph.naturalHeight*.12,x,y,93,83);rect(x,y,93,83,'rgba(240,238,230,.4)',1);}
      rect(354,139,584,442,hot,2);tag(t('REORGANIZAR / DATOS','REARRANGE / DATA'),620,135);break;
    case '013': // Recibir, proyectar, fijar: operaciones técnicas distintas.
      vignette();for(let i=0;i<3;i++){const x=165+i*260;ctx.save();ctx.beginPath();ctx.rect(x,210,220,220);ctx.clip();if(i===0){ctx.translate(x+220,210+220);ctx.rotate(Math.PI);photo(ctx,-x,-210,W,H);}else photo(ctx);ctx.restore();rect(x,210,220,220,i===2?hot:ink,2);}
      tag(t('RECIBIR  →  PROYECTAR  →  FIJAR','RECEIVE  →  PROJECT  →  FIX'),380,155);break;
    case '014': // Dos organizaciones posibles, no una regla técnica universal.
      vignette();rect(230,185,420,330,ink,2);rect(365,225,420,330,hot,3);
      line(230,185,650,515,ink,1);line(365,555,785,225,hot,1);tag(t('DOS REGLAS DE ENCUADRE','TWO RULES OF FRAMING'),590,160);break;
    case '015': // Las seis capas de la computación planetaria sostienen la vista.
      vignette();const names=language==='en'?['EARTH','CLOUD','CITY','ADDRESS','INTERFACE','USER']:['TIERRA','NUBE','CIUDAD','DIRECCIÓN','INTERFAZ','USUARIO'];
      names.forEach((s,i)=>{const x=210+i*23,y=145+i*67;ctx.save();ctx.beginPath();ctx.rect(x,y,615,56);ctx.clip();photo(ctx,i*7,0,W,H);ctx.restore();fill(x,y,185,56,'rgba(10,10,9,.72)');rect(x,y,615,56,i===5?hot:ink,1);text(s,x+15,y+35,ink,13);});break;
    case '016': // Una imagen cambia de acción al pasar por soportes y redes.
      vignette();for(let i=0;i<3;i++){const x=235+i*225,y=196+(i%2)*62;ctx.save();ctx.beginPath();ctx.rect(x,y,188,230);ctx.clip();photo(ctx,x-40,y-50,W*.6,H*.65);ctx.restore();rect(x,y,188,230,i===2?hot:ink,2);if(i)arrow(x-30,y+95,x-4,y+95);}
      tag(t('MATERIAL → RED → PÚBLICO','MATERIAL → NETWORK → PUBLIC'),557,160);break;
    case '017': // Una demanda de la imagen es una relación con quien mira.
      vignette();circle(592,350,160,ink,2);circle(592,350,78,hot,2);line(592,350,825,201,hot,2);
      rect(795,147,130,95,ink,2);text('?',849,212,hot,60);tag(t('¿QUÉ PIDE?','WHAT DOES IT ASK?'),620,132);break;
    case '018': // Lectura maquínica sin destinatario humano.
      vignette();for(let i=0;i<5;i++){let x=235+i*130,y=180+(i%2)*90;rect(x,y,102,195,i===2?hot:ink,2);text(String(i+1).padStart(2,'0'),x+10,y+28,ink,13);}
      line(f,175,f,560,hot,2);bars(310,550,520,65);tag(t('LECTURA AUTOMÁTICA','MACHINE READING'),635,145);break;
    case '019': // La imagen participa en un circuito de operación.
      vignette();rect(170,170,300,330,ink,2);rect(665,190,160,95,hot,2);rect(665,390,160,95,ink,2);
      arrow(470,335,665,237);arrow(745,285,745,390);tag(t('ENTRADA → CÁLCULO → ACCIÓN','INPUT → COMPUTE → ACTION'),460,145);break;
    case '020': // El marco expositivo distribuye valor y atención.
      vignette();fill(155,155,740,420,'rgba(230,226,217,.82)');ctx.save();ctx.beginPath();ctx.rect(390,190,330,330);ctx.clip();photo(ctx,190,65,620,470);ctx.restore();rect(390,190,330,330,'#151512',12);
      fill(730,400,105,38,'#f8f6f0');text(t('SIN TÍTULO','UNTITLED'),738,423,'#151512',10);break;
    case '021': // Una falla posible se vuelve visible en la propia imagen.
      vignette();const x=clamp(f,350,760);ctx.save();ctx.beginPath();ctx.rect(x,145,160,365);ctx.clip();photo(ctx,20,0,W,H);ctx.restore();
      line(x,145,x+25,260,hot,3);line(x+25,260,x-17,365,hot,3);line(x-17,365,x+12,510,hot,3);tag(t('FALLA DEL ENCUADRE','FRAME FAILURE'),665,135);break;
    case '022': // La cantidad de participantes no decide por sí sola el poder.
      vignette();for(let i=0;i<7;i++){circle(215+i*96,255,25,ink,2);line(215+i*96,280,215+i*96,380,ink,2);}
      rect(355,420,300,105,hot,2);text(t('¿QUIÉN DECIDE?','WHO DECIDES?'),393,481,ink,20);for(let i=0;i<7;i++)arrow(215+i*96,385,470,420,ink);break;
    case '023': // La apariencia inmediata conserva un tiempo de producción oculto.
      vignette();for(let i=0;i<8;i++)rect(170+i*43,205+i*18,390,245,i===7?hot:ink,1);
      for(let i=0;i<6;i++)dot(250+i*82,575,5,hot);tag(t('ARCHIVO · ENERGÍA · TIEMPO','ARCHIVE · ENERGY · TIME'),570,155);break;
    case '024': // Pérdida de horizonte y escala estable.
      vignette();for(let i=0;i<4;i++){ctx.save();ctx.translate(205+i*188,230+(i%2)*55);ctx.rotate((i-1.5)*.09);ctx.beginPath();ctx.rect(0,0,160,255);ctx.clip();photo(ctx,-205-i*188,-230-(i%2)*55,W,H);ctx.restore();rect(205+i*188,230+(i%2)*55,160,255,i===2?hot:ink,1);}
      line(110,585,900,480,hot,2);tag(t('SIN HORIZONTE FIJO','NO FIXED HORIZON'),650,155);break;
    case '025': // Tres posiciones implicadas en un encuentro fotográfico.
      vignette();[[255,300],[710,250],[510,530]].forEach(([x,y],i)=>{circle(x,y,42,i===1?hot:ink,2);text(String(i+1),x-5,y+5,ink,14);});
      line(255,300,710,250);line(710,250,510,530);line(510,530,255,300);tag(t('APARECE / FOTOGRAFÍA / MIRA','APPEARS / PHOTOGRAPHS / LOOKS'),590,140);break;
    case '026': // La pantalla organiza cómo buscamos sentido.
      vignette();rect(220,158,590,400,ink,2);line(220,205,810,205,ink,2);circle(248,180,6,hot);circle(273,180,6,ink);
      rect(250,238,520,205,hot,2);fill(250,460,320,18,'rgba(240,238,230,.42)');fill(250,494,410,12,'rgba(240,238,230,.24)');tag(t('MARCO DE VISIÓN','FRAME OF VIEW'),652,145);break;
    case '027': // Una mirada se acerca a la superficie y a su textura.
      vignette();ctx.save();ctx.beginPath();ctx.arc(f,g,174,0,Math.PI*2);ctx.clip();photo(ctx,-175,-130,1330,990);ctx.restore();circle(f,g,174,hot,3);
      for(let i=0;i<20;i++)dot(f-120+(i*49)%235,g-105+(i*71)%210,1.3,'rgba(240,238,230,.6)');tag(t('CERCA DE LA SUPERFICIE','CLOSE TO THE SURFACE'),635,145);break;
    case '028': // Un archivo sin nombre deja abierta la relación que lo transmite.
      vignette();rect(225,185,570,360,ink,2);fill(225,474,570,71,'rgba(10,10,9,.8)');text(t('NOMBRE: __________________','NAME: __________________'),252,516,ink,17);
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
    case '034': // Acción, consecuencia y percepción forman una experiencia.
      vignette();const seq=[[280,270],[690,270],[485,510]];seq.forEach(([x,y],i)=>{circle(x,y,61,i===2?hot:ink,2);text(String(i+1),x-5,y+6,ink,18);});
      arrow(345,270,625,270);arrow(669,327,538,477);arrow(430,480,305,330);tag(t('HACER → RECIBIR → PERCIBIR','DO → UNDERGO → PERCEIVE'),565,145);break;
    case '035': // La reproducción cambia el lugar de encuentro de una misma imagen.
      vignette();for(let i=0;i<3;i++){const x=180+i*250;ctx.save();ctx.beginPath();ctx.rect(x,235,205,245);ctx.clip();photo(ctx,x-120,100+i*25,620,430);ctx.restore();rect(x,235,205,245,i===2?hot:ink,2);}
      tag(t('MISMA IMAGEN / OTRO LUGAR','SAME IMAGE / NEW CONTEXT'),610,145);break;
    case '036': // Una familiaridad visual alterada puede inquietar.
      photo(ctx);ctx.save();ctx.globalAlpha=.5;photo(ctx,18,0,980,H);ctx.restore();vignette();
      ctx.save();ctx.beginPath();ctx.arc(f,g,130,0,Math.PI*2);ctx.clip();photo(ctx);ctx.restore();circle(f,g,130,hot,2);tag(t('FAMILIAR / EXTRAÑO','FAMILIAR / UNCANNY'),640,145);break;
    case '037': // Fotografiar transforma la escena en un objeto transportable.
      vignette();for(let i=0;i<3;i++){const x=195+i*180,y=235+i*30;fill(x,y,245,275,'#eee9df');ctx.save();ctx.beginPath();ctx.rect(x+12,y+12,221,210);ctx.clip();photo(ctx,x-40,y-80,480,370);ctx.restore();dot(x+122,y-5,6,hot);}
      tag(t('CONSERVAR / CIRCULAR','KEEP / CIRCULATE'),640,145);break;
    case '038': // Imagen, medio y cuerpo no coinciden en un solo objeto.
      vignette();circle(385,350,150,ink,2);rect(455,220,300,260,hot,2);circle(725,350,112,ink,2);
      tag(t('IMAGEN','IMAGE'),275,180);tag(t('MEDIO','MEDIUM'),450,180);tag(t('CUERPO','BODY'),725,180);break;
    case '039': // Una misma forma reaparece con otros tiempos y relaciones.
      vignette();for(let i=0;i<3;i++){const x=200+i*230;rect(x,215,200,270,i===2?hot:ink,2);ctx.save();ctx.beginPath();ctx.rect(x+10,225,180,210);ctx.clip();photo(ctx,x-40+i*18,110,W*.48,H*.55);ctx.restore();}
      arrow(400,370,430,370);arrow(630,370,660,370);tag(t('FORMAS QUE REAPARECEN','FORMS THAT REAPPEAR'),605,145);break;
    case '040': // Un ranking decide la visibilidad de una búsqueda.
      vignette();fill(260,145,600,420);rect(260,145,600,420,ink,2);tag(t('RESULTADOS','RESULTS'),300,185);
      for(let i=0;i<4;i++){const y=205+i*81;rect(290,y,150,67,i===0?hot:ink,2);text('0'+(i+1),470,y+42,i===0?hot:ink,25);line(520,y+25,810,y+25,ink,1);line(520,y+47,720,y+47,ink,1);}break;
    case '041': // Mostrar relaciones con la imagen sin convertirla en una frase.
      vignette();for(let i=0;i<7;i++){let x=240+(i%4)*170,y=220+Math.floor(i/4)*205;circle(x,y,4,hot,2);if(i)line(x,y,240+((i-1)%4)*170,220+Math.floor((i-1)/4)*205,ink,2);}
      rect(210,185,675,330,ink,1);tag(t('RELACIONES VISIBLES','VISIBLE RELATIONS'),630,145);break;
    case '042': // Las fronteras de cuerpo y máquina se vuelven permeables.
      vignette();circle(445,345,135,ink,2);for(let i=0;i<7;i++){let y=210+i*45;line(550,y,710,y,hot,2);dot(710,y,4,hot);}
      rect(650,172,140,335,ink,2);line(550,210,650,210,hot,2);tag(t('CUERPO ↔ MÁQUINA','BODY ↔ MACHINE'),610,145);break;
    case '043': // Ajustar una imagen con la herramienta, recibir su respuesta.
      vignette();rect(220,180,420,315,ink,2);rect(350,245,390,315,hot,2);arrow(645,345,745,345);arrow(735,450,640,450);
      circle(f,g,35,hot,2);tag(t('AJUSTAR → RESPUESTA','ADJUST → RESPONSE'),610,145);break;
    case '044': // Falso color como traducción, sin fingir registro térmico.
      vignette();ctx.save();ctx.beginPath();ctx.rect(455,170,360,355);ctx.clip();photo(ctx);fill(455,170,180,355,'rgba(255,82,28,.44)');fill(635,170,180,355,'rgba(50,84,255,.4)');ctx.restore();rect(455,170,360,355,ink,2);
      tag(t('SIMULACIÓN · NO TÉRMICA','SIMULATION · NOT THERMAL'),560,145);break;
    case '045': // La perspectiva organiza una vista y deja zonas inaccesibles.
      vignette();const van=[f,260];for(let x=105;x<=905;x+=160)line(x,590,van[0],van[1],ink,1);
      fill(710,245,185,245,'rgba(10,10,9,.85)');rect(710,245,185,245,hot,2);text(t('OCULTO','HIDDEN'),735,370,ink,17);tag(t('UNA POSICIÓN','ONE POSITION'),625,145);break;
    case '046': // Un feed encadena imágenes y dirige tiempo de atención.
      vignette();rect(520,115,300,500,ink,2);fill(520,115,300,50);text('•••',535,149,ink,19);rect(535,180,270,260,hot,2);
      for(let i=0;i<3;i++)fill(545,480+i*38,215-i*27,11,'rgba(240,238,230,.55)');arrow(842,245,842,475);tag(t('DESLIZAR / REPETIR','SCROLL / REPEAT'),650,145);break;
    case '047': // No inventamos una fábrica: el antes de esta protesta queda fuera.
      vignette();rect(180,180,425,355,ink,2);fill(605,180,215,355,'rgba(10,10,9,.91)');rect(605,180,215,355,hot,2);
      text(t('¿QUÉ PASÓ','WHAT HAPPENED'),626,317,ink,16);text(t('ANTES?','BEFORE?'),626,347,ink,16);arrow(585,365,625,365);break;
    case '048': // Un gesto pequeño puede cambiar la atención fuera del centro.
      vignette();circle(550,320,155,ink,2);dot(550,320,13,ink);circle(790,480,44,hot,3);dot(790,480,7,hot);arrow(700,390,790,480);
      tag(t('FUERA DEL CENTRO','AWAY FROM THE CENTRE'),625,145);break;
    case '049': // Publicar no equivale a ser visto: filtro en el camino.
      vignette();rect(225,205,250,275,ink,2);rect(650,205,250,275,ink,2);fill(540,180,60,355,'rgba(10,10,9,.92)');rect(540,180,60,355,hot,2);
      arrow(475,343,540,343);line(540,230,600,460,hot,5);text(t('PUBLICADA','POSTED'),275,510,ink,14);text(t('VISIBLE','VISIBLE'),727,510,ink,14);break;
    case '050': // Pausas y desplazamientos dejan una secuencia calculable.
      vignette();for(let i=0;i<7;i++){const x=240+i*91,y=250+Math.sin(i*1.5)*90;dot(x,y,8,i===6?hot:ink);if(i)arrow(240+(i-1)*91,250+Math.sin((i-1)*1.5)*90,x,y,hot);}
      circle(f,g,60,hot,2);tag(t('RASTROS → PREDICCIÓN','TRACES → PREDICTION'),630,145);break;
    case '051': // Cambiar el orden cambia qué imagen parece representar a otros.
      vignette();for(let i=0;i<4;i++){const x=220+i*170;rect(x,260,145,210,i===0?hot:ink,2);text('0'+(i+1),x+18,302,i===0?hot:ink,21);}
      arrow(750,500,280,500);tag(t('ORDEN DE APARICIÓN','ORDER OF APPEARANCE'),605,145);break;
    case '052': // Solo cambia la etiqueta; la fotografía permanece idéntica.
      vignette();rect(165,180,670,365,ink,2);const label=f>500?t('DISTURBIO','RIOT'):t('PROTESTA','PROTEST');
      tag(label,565,235);line(240,480,760,480,ink,2);dot(f,480,12,hot);
      text(t('PROTESTA','PROTEST'),220,518,ink,12);text(t('DISTURBIO','RIOT'),705,518,ink,12);break;
    default: break;
  }
}

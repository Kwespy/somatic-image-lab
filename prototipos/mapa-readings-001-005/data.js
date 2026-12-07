// Cada operación visual interpreta una pregunta de un reading; no ilustra literalmente su libro.
export const readings = [
  {
    id: '001', author: 'Peter Weibel', slug: '001-peter-weibel',
    es: { word: 'medio', question: '¿Qué cambia cuando esta foto se recorta para una pantalla?', gesture: 'La escena completa y el recorte ponen la atención en lugares distintos.' },
    en: { word: 'medium', question: 'What changes when this photo is cropped for a screen?', gesture: 'The full scene and the crop direct attention to different places.' }
  },
  {
    id: '002', author: 'Karen Barad', slug: '002-karen-barad-meeting-the-universe-halfway',
    es: { word: 'corte', question: '¿A quién dejamos fuera cuando recortamos la protesta?', gesture: 'Mueve el encuadre: cada selección también deja algo fuera.' },
    en: { word: 'cut', question: 'Who is left out when we crop the protest?', gesture: 'Move the frame: each selection also leaves something out.' }
  },
  {
    id: '003', author: 'Paul Ricœur', slug: '003-paul-ricoeur-la-memoria-la-historia-el-olvido',
    es: { word: 'huella', question: '¿Qué sabemos de esta protesta además de lo que vemos?', gesture: 'Autor, lugar y fecha ayudan a situar la fotografía.' },
    en: { word: 'trace', question: 'What do we know about this protest beyond what we see?', gesture: 'Author, place and date help situate the photograph.' }
  },
  {
    id: '004', author: 'Georges Didi-Huberman', slug: '004-georges-didi-huberman-ante-el-tiempo',
    es: { word: 'tiempos', question: '¿Qué cambia al mirar hoy una foto de 2019?', gesture: 'Una misma toma se mira y se vuelve a leer en tiempos distintos.' },
    en: { word: 'times', question: 'What changes when we look at a 2019 photo today?', gesture: 'The same exposure can be seen and read at different times.' }
  },
  {
    id: '005', author: 'Vilém Flusser', slug: '005-vilem-flusser-hacia-una-filosofia-de-la-fotografia',
    es: { word: 'programa', question: '¿Qué parte de la escena selecciona el aparato?', gesture: 'Mueve la zona de captura para explorar las posibilidades del encuadre.' },
    en: { word: 'program', question: 'Which part of the scene does the apparatus select?', gesture: 'Move the capture area to explore framing possibilities.' }
  }
];

// Estas rutas son conexiones editoriales del Lab, no afirmaciones de diálogo entre autores.
export const paths = [
  { from: '001', to: '002', es: '¿Quién define el límite?', en: 'Who draws the boundary?' },
  { from: '001', to: '005', es: '¿Qué permite el aparato?', en: 'What does the apparatus allow?' },
  { from: '002', to: '003', es: '¿Qué queda como huella?', en: 'What remains as a trace?' },
  { from: '002', to: '005', es: '¿Cómo actúa el aparato?', en: 'How does the apparatus act?' },
  { from: '003', to: '004', es: '¿Qué tiempos guarda?', en: 'What times does it hold?' }
];

// "Jugar, conectar y crecer": e-book for families, read inside the landing (InteractiveBook).
// Text provided by Cuncuna: keep it as is.

// Canva embed URLs (shared designs + "?embed"). If one is empty, its block is not shown.
export const RIMAS_EMBED_URL = 'https://www.canva.com/design/DAHIFMUcGeY/iNEWXgZmibAriHl4mrOz-w/view?embed';
export const MATERIAL_EMBED_URL = 'https://www.canva.com/design/DAHCLeZs3qI/fGJmEe4Xxd1MHgQjz7gU-Q/view?embed';

export const EBOOK = {
  title: 'Jugar, conectar y crecer',
  subtitle: 'Preguntas y respuestas para conocer nuestra manera de jugar, acompañar y aprender',
};

/**
 * Pages. Block types:
 *  - { type: 'p', text }
 *  - { type: 'box', title, text } | { type: 'box', title, list: [] }   → highlighted box
 *  - { type: 'phrase', text }                                         → big highlighted phrase
 *  - { type: 'quote', text }                                          → big quote (Winnicott)
 *  - { type: 'embed', id }                                            → Canva material (see EBOOK_EMBEDS)
 *  - { type: 'cta' }                                                  → “¿Querés más ideas…? Escribinos” (WhatsApp)
 */
export const EBOOK_PAGES = [
  {
    id: 'bienvenidos',
    title: 'Bienvenidos',
    icon: '👋',
    color: 'yellow',
    blocks: [
      {
        type: 'p',
        text: 'En Cuncuna, cada canción, cada juego y cada movimiento tienen una intención. Creamos este e-book para compartir con las familias la mirada que sostiene nuestras clases. Al final encontrarán materiales y propuestas sencillas para realizar en casa, seguir jugando y disfrutar en familia. Gracias por permitirnos acompañarlos en esta etapa tan especial.',
      },
    ],
  },
  {
    id: 'que-es',
    title: '¿Qué es Cuncuna?',
    icon: '🐛',
    color: 'pink',
    blocks: [
      {
        type: 'p',
        text: 'Cuncuna es un proyecto de estimulación musical y juego consciente para la primera infancia. Trabajamos la música a través de experiencias vivenciales que integran el cuerpo, el movimiento, los sentidos y el juego, dentro de un entorno cuidado, respetuoso y sensible.',
      },
      {
        type: 'p',
        text: 'Cada propuesta tiene una intención pedagógica, pero también deja espacio para la espontaneidad, la exploración y la iniciativa de cada niño.',
      },
      {
        type: 'p',
        text: 'En Cuncuna no buscamos que todos hagan lo mismo. Acompañamos a cada niño para que pueda observar, descubrir, expresarse y participar desde su propio momento de desarrollo.',
      },
    ],
  },
  {
    id: 'repetir',
    title: '¿Por qué repetimos algunas actividades?',
    icon: '🔁',
    color: 'blue',
    blocks: [
      {
        type: 'p',
        text: 'Repetir no es hacer siempre lo mismo: permite anticipar, comprender y aprender. Lo conocido reduce la ansiedad y brinda seguridad. El niño puede dedicar su energía a explorar, jugar y crear cuando se siente regulado y confiado.',
      },
      {
        type: 'box',
        title: 'Repetir es aprender',
        text: 'Cuando una canción, un juego o una rutina se repite, el niño la reconoce, la anticipa y la hace propia. Esa familiaridad construye confianza. Desde ese lugar seguro, puede animarse a explorar lo nuevo con mayor libertad y espontaneidad.',
      },
      {
        type: 'box',
        title: 'Rutinas sensoriales sociales',
        list: [
          'Son interacciones estructuradas y repetitivas entre el niño y el adulto.',
          'No dependen de objetos, sino del encuentro y la conexión mutua.',
          'Cuando el niño se siente visto y acompañado, puede explorar con confianza.',
          'La rutina crea un entorno seguro y predecible.',
        ],
      },
    ],
  },
  {
    id: 'edades',
    title: '¿Por qué en las clases hay niños de distintas edades?',
    icon: '🧒',
    color: 'yellow',
    blocks: [
      {
        type: 'p',
        text: 'Los más pequeños observan, imitan y se animan al ver a los mayores. Cada niño participa desde su propio momento de desarrollo, explorando a su ritmo en un entorno compartido y seguro.',
      },
      { type: 'p', text: 'Los mayores aprenden a esperar, regular sus movimientos y cuidar al otro.' },
      { type: 'phrase', text: 'Porque crecer juntos también es aprender juntos.' },
    ],
  },
  {
    id: 'a-su-manera',
    title: 'Cada niño participa a su manera',
    icon: '👀',
    color: 'pink',
    blocks: [
      { type: 'phrase', text: 'No esperamos que todos hagan lo mismo. Observar también es participar.' },
      {
        type: 'p',
        text: 'Cada niño tiene su propio ritmo de exploración y participación. Mirar, escuchar y observar también son formas válidas de estar presente y aprender. El adulto acompaña con presencia respetuosa, sin forzar ni invadir. La confianza y la seguridad permiten que cada niño se sume cuando está listo.',
      },
    ],
  },
  {
    id: 'juego',
    title: '¿Qué lugar ocupa el juego en Cuncuna?',
    icon: '🧸',
    color: 'blue',
    blocks: [
      {
        type: 'p',
        text: 'Para los niños, jugar no es solamente una manera de entretenerse. Es su forma natural de explorar el mundo, comprender lo que sucede, expresar lo que sienten y relacionarse con los demás.',
      },
      {
        type: 'p',
        text: 'Durante el juego, el niño investiga, imagina, repite, crea y transforma. También aprende a esperar, resolver pequeñas dificultades, comunicar sus intereses y compartir experiencias con otros.',
      },
      {
        type: 'quote',
        text: 'Desde la mirada de Donald Winnicott, el juego se desarrolla en un espacio de seguridad y confianza en el que el niño puede desplegar su creatividad y mostrarse espontáneamente.',
      },
      {
        type: 'p',
        text: 'Por eso, en Cuncuna cuidamos tanto la propuesta como el entorno y la presencia del adulto. Cuando un niño se siente seguro, puede entregarse al juego, explorar con libertad y construir aprendizajes significativos.',
      },
    ],
  },
  {
    id: 'clase',
    title: '¿Cómo se organiza una clase de Cuncuna?',
    icon: '🥁',
    color: 'yellow',
    blocks: [
      {
        type: 'p',
        text: 'La estructura de nuestras clases está inspirada en la metodología Batucado. Cada encuentro conserva una secuencia reconocible que ayuda a los niños a anticipar lo que sucederá y a transitar con seguridad de una experiencia a otra.',
      },
      // TODO: si el cliente pasa los momentos de la clase, mostrarlos como una línea de tiempo ilustrada.
    ],
  },
  {
    id: 'en-casa',
    title: 'Para seguir disfrutando en casa',
    icon: '🏡',
    color: 'pink',
    blocks: [
      { type: 'p', text: 'Te dejamos materiales y propuestas sencillas para seguir jugando, cantando y conectando en familia.' },
      { type: 'embed', id: 'rimas' },
    ],
  },
  {
    id: 'material',
    title: 'Material para jugar en casa',
    icon: '🧺',
    color: 'blue',
    blocks: [{ type: 'embed', id: 'material' }],
  },
  {
    id: 'mas-ideas',
    title: '¿Querés más ideas para jugar en casa?',
    icon: '💬',
    color: 'yellow',
    blocks: [{ type: 'cta' }],
  },
];

// Materials embedded on the last page (only the ones with a URL are shown).
export const EBOOK_EMBEDS = [
  // ratio = width / height of the Canva page (both designs are 512 × 800), so Canva doesn't add black bars.
  { id: 'rimas', title: 'Rimas en movimiento', text: 'Un recurso para acompañar el desarrollo desde el juego.', url: RIMAS_EMBED_URL, ratio: 512 / 800 },
  { id: 'material', title: 'Material para jugar en casa', text: '', url: MATERIAL_EMBED_URL, ratio: 512 / 800 },
].filter((e) => e.url);

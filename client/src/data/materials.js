// Materials of “Para seguir disfrutando en casa”, rebuilt as books of the website (StoryBook).
// Texts taken from Cuncuna's PDFs (only typos/accents fixed). Each page: { id, title, kicker?,
// icon, color (yellow | pink | blue), variant? ('opener' = full-color chapter page), blocks }.
//
// Block types:
//  { type: 'lead', text }                     big intro paragraph
//  { type: 'p', text }                        paragraph
//  { type: 'phrase', text }                   highlighted phrase
//  { type: 'chips', items: [[icon, text]] }   colorful labels (what it stimulates)
//  { type: 'moment', text }                   “Ideal para…” ribbon
//  { type: 'list', title?, items: [] }        checklist
//  { type: 'steps', items: [] }               numbered bubbles
//  { type: 'note', title?, text }             highlighted box
//  { type: 'game', age?, how, stimulates }    game card: age sticker + “Cómo jugar” + “Qué estimula”
//  { type: 'tiles', items: [[icon, text, color]] }  chapter tiles
//  { type: 'signature', text }                handwritten-like signature
//  { type: 'cta' }                            WhatsApp + Instagram
// Videos: see MATERIAL_VIDEOS below.

/**
 * Videos of each page (taken from the Canva designs: only the video, cut out of the page,
 * saved in Cuncuna's Cloudinary). ratio = width / height. To change one, paste another link
 * (Cloudinary or YouTube) in `url`.
 */
export const MATERIAL_VIDEOS = {
  // Rimas en movimiento
  'diez-duendecitos': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/diez-duendecitos.mp4', ratio: 1.606 },
  'bellos-bollitos': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/bellos-bollitos.mp4', ratio: 1.606 },
  'cangrejito': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/cangrejito.mp4', ratio: 1.606 },
  'canto-rodado': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/canto-rodado.mp4', ratio: 1.606 },
  'chaparron': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/chaparron.mp4', ratio: 1.606 },
  'caracol': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/caracol.mp4', ratio: 1.606 },
  'la-cueva': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_305,w_350,h_218/q_auto/cuncuna/materiales/rimas/la-cueva.mp4', ratio: 1.606 },
  'las-vocales': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_323,w_350,h_218/q_auto/cuncuna/materiales/rimas/las-vocales.mp4', ratio: 1.606 },
  'los-delfines': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_53,y_323,w_350,h_218/q_auto/cuncuna/materiales/rimas/los-delfines.mp4', ratio: 1.606 },
  'un-pollito': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/un-pollito.mp4', ratio: 0.713 },
  'libelula-lila': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/libelula-lila.mp4', ratio: 0.713 },
  'gato-barrigon': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/gato-barrigon.mp4', ratio: 0.713 },
  'a-la-ola': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/a-la-ola.mp4', ratio: 0.713 },
  'ratoncito-roedor': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/ratoncito-roedor.mp4', ratio: 0.713 },
  'pocas-pulgas': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/pocas-pulgas.mp4', ratio: 0.713 },
  'semilla-soy': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/semilla-soy.mp4', ratio: 0.713 },
  'siete-serpientes': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/siete-serpientes.mp4', ratio: 0.713 },
  'pescan-los-patitos': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/c_crop,x_54,y_188,w_348,h_488/q_auto/cuncuna/materiales/rimas/pescan-los-patitos.mp4', ratio: 0.713 },
  // Recursos para conectar
  'rima-calma': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/q_auto/cuncuna/materiales/recursos/rima-calma.mp4', ratio: 0.64 },
  'rima-bebes': { url: 'https://res.cloudinary.com/kw99onjb/video/upload/q_auto/cuncuna/materiales/recursos/rima-bebes.mp4', ratio: 0.64 },
};

const withVideos = (pages) => pages.map((p) => (MATERIAL_VIDEOS[p.id]?.url ? { ...p, video: MATERIAL_VIDEOS[p.id] } : p));

const rhyme = (id, title, n, icon, color, chips, moment, text) => ({
  id,
  title,
  kicker: `Rima ${n} de 18`,
  icon,
  color,
  blocks: [{ type: 'chips', items: chips }, ...(moment ? [{ type: 'moment', text: moment }] : []), { type: 'p', text }],
});

export const RIMAS_BOOK = {
  id: 'rimas',
  title: 'Rimas en movimiento',
  subtitle: 'Un recurso para acompañar el desarrollo desde el juego',
  eyebrow: 'Cuncuna Taller',
  icon: '🎶',
  color: 'yellow',
  // Original cover (first page of the PDF). coverBg = its background color, to show it whole.
  coverUrl: 'https://res.cloudinary.com/kw99onjb/image/upload/v1796953459/cuncuna/materiales/rimas/portada.jpg',
  coverBg: '#6F938A',
  pages: withVideos([
    {
      id: 'para-jugar-en-familia',
      title: 'Rimas, un recurso para jugar en familia',
      icon: '💛',
      color: 'pink',
      blocks: [
        { type: 'lead', text: 'Este ebook es una invitación a jugar, repetir, observar y a disfrutar.' },
        { type: 'phrase', text: 'No se trata de hacerlo “perfecto”, sino de estar presentes.' },
        { type: 'p', text: 'Porque en lo simple, repetido y compartido, es donde sucede lo más importante.' },
        {
          type: 'note',
          text: 'Las rimas que encontrarán en este material están inspiradas en la metodología de Tamara Chubarovsky, que propone acompañar el desarrollo infantil a través del ritmo, el lenguaje y el movimiento.',
        },
        { type: 'signature', text: 'Con cariño, Moni y Pato' },
      ],
    },
    {
      id: 'que-son',
      title: '¿Qué son las rimas?',
      icon: '🎵',
      color: 'blue',
      blocks: [
        {
          type: 'lead',
          text: 'Las rimas en movimiento son textos breves, rítmicos y sonoros que se acompañan con gestos de manos o movimientos de todo el cuerpo.',
        },
        {
          type: 'p',
          text: 'Su musicalidad y repetición no solo captan la atención de los niños, sino que generan un efecto simultáneo a nivel físico, emocional y mental. A través de ellas, el niño escucha, observa, imita, anticipa y participa activamente.',
        },
        { type: 'p', text: 'Cada rima puede tener una intención diferente:' },
        {
          type: 'chips',
          items: [
            ['⚡', 'Activan y despiertan'],
            ['🌙', 'Invitan a la calma'],
            ['🎯', 'Concentración'],
            ['🤸', 'Coordinación'],
            ['🤝', 'Vínculo'],
          ],
        },
      ],
    },
    {
      id: 'por-que-en-casa',
      title: '¿Por qué usar rimas en casa?',
      icon: '🏡',
      color: 'yellow',
      blocks: [
        { type: 'lead', text: 'Las rimas en movimiento son una herramienta simple y poderosa para sostener el juego y el encuentro en lo cotidiano.' },
        { type: 'phrase', text: 'No requieren materiales, solo presencia, disponibilidad y repetición.' },
        {
          type: 'list',
          title: 'Cuando un adulto ofrece una rima, está ofreciendo también:',
          items: ['Un momento de conexión', 'Un lenguaje compartido', 'Una experiencia que se construye en vínculo'],
        },
      ],
    },
    {
      id: 'como-usar',
      title: '¿Cómo proponemos usar este material?',
      icon: '🧭',
      color: 'pink',
      blocks: [
        { type: 'p', text: 'Este material está pensado para acompañarlos en casa de manera simple y respetuosa. Sugerimos:' },
        { type: 'steps', items: ['Elegir una rima', 'Que el adulto la aprenda primero', 'Repetirla durante un período de tiempo (por ejemplo, un mes)'] },
        { type: 'p', text: 'La repetición permite que el niño se apropie de la experiencia, anticipe, gane seguridad y participe cada vez más activamente.' },
        {
          type: 'note',
          title: 'Importante',
          text: 'Recomendamos no mostrar el video directamente al niño, sino que sea el adulto quien encarne la rima y la transmita. El vínculo es el canal principal del aprendizaje.',
        },
      ],
    },
    rhyme('diez-duendecitos', 'Diez duendecitos', 1, '🖐️', 'yellow', [['✋', 'Motricidad fina'], ['🧠', 'Memoria y atención'], ['🗣️', 'Lenguaje'], ['🌙', 'Calma o activa']], 'Jugar con los dedos', 'Esta rima con movimiento invita al juego con los dedos, combinando ritmo, palabra y acción de manera simple y significativa. A través de su repetición, favorece la motricidad fina, la memoria, la atención y el desarrollo del lenguaje, al mismo tiempo que acompaña la regulación emocional, pudiendo calmar o activar según cómo se proponga. En pocos segundos, una rima puede centrar, organizar y generar bienestar, contribuyendo a la maduración del sistema nervioso y fortaleciendo la coordinación, el vínculo y el contacto con el entorno.'),
    rhyme('bellos-bollitos', 'Bellos bollitos', 2, '🥐', 'pink', [['🎯', 'Atención y concentración'], ['🌙', 'Calma']], 'Antes de la comida o cuando están dispersos', 'Esta rima con movimiento es ideal para momentos en que los niños están dispersos, ya que ayuda a recuperar la atención y la concentración de manera suave y lúdica. Sus gestos redondos y envolventes acompañan el ritmo de la palabra, generando una sensación de organización y calma en el cuerpo. Por eso, funciona especialmente bien antes de la comida u otros momentos que requieren mayor registro.'),
    rhyme('cangrejito', 'Cangrejito', 3, '🦀', 'blue', [['↔️', 'Lateralidad'], ['🎵', 'Versión cantada'], ['🤝', 'Conexión']], 'La hora del baño y los tiempos de espera', 'Esta rima en versión cantada invita al juego rítmico y corporal, favoreciendo especialmente el desarrollo de la lateralidad a través de movimientos alternados. Puede adaptarse fácilmente en velocidad, comenzando de manera lenta y luego más rápida, acompañando la atención y el disfrute del niño. Es ideal para momentos cotidianos como la hora del baño o tiempos de espera, transformándolos en espacios de conexión y juego compartido. Su repetición organiza, entretiene y estimula el cuerpo y la mente de forma simple y significativa.'),
    rhyme('canto-rodado', 'Canto rodado', 4, '🪨', 'yellow', [['⚡', 'Activa'], ['🗣️', 'Sonido “R”'], ['🤸', 'Coordinación']], 'Cuando necesitamos energizarnos', 'Esta rima es dinámica y alegre, ideal para activar el cuerpo y el ánimo. A través de su ritmo y repetición, permite trabajar el sonido de la “r” de manera lúdica, favoreciendo el desarrollo del lenguaje. Puede proponerse con movimientos como saltos, ayudando a liberar energía y a canalizar la necesidad de movimiento de forma organizada. Es una excelente opción para momentos en los que necesitamos energizarnos, generando disfrute, coordinación y conexión a través del juego.'),
    rhyme('chaparron', 'Chaparrón', 5, '🌧️', 'blue', [['🤸', 'Coordinación'], ['↔️', 'Lateralidad'], ['💛', 'Su nombre en la rima']], 'Días de lluvia', 'Esta rima es ideal para días de lluvia, transformando ese momento en una oportunidad de juego y conexión. Puede comenzarse con una mano y luego alternar, acompañando el desarrollo de la coordinación y la lateralidad. También permite jugar con la velocidad, haciéndola lenta y luego más rápida, adaptándose a la atención del niño. Se pueden cambiar palabras e incluso incorporar su nombre, generando mayor cercanía y participación. Es una linda forma de anticipar la salida bajo la lluvia, disponiendo el cuerpo y el ánimo para disfrutar, incluso antes de abrir el paraguas.'),
    rhyme('caracol', 'Caracol', 6, '🐌', 'pink', [['🌙', 'Calma'], ['🫶', 'Contacto'], ['🧍', 'Conciencia corporal']], 'Al despertar', 'Esta rima es ideal para acompañar momentos de despertar, invitando a comenzar el día de manera suave y progresiva. Al realizarla sobre el cuerpo del niño con las manos, se favorece el contacto, la conexión y la conciencia corporal. Su ritmo pausado transmite calma y organización, por lo que también puede utilizarse cuando buscamos que el niño haga las cosas con más tranquilidad, invitándolo a moverse “como el caracol”. A través del juego y la repetición, promueve el bienestar y un registro más consciente del propio cuerpo.'),
    rhyme('la-cueva', 'La cueva', 7, '⛰️', 'yellow', [['🥁', 'Ritmo'], ['🗣️', 'Pronunciación'], ['🧍', 'Organización corporal']], 'Para caminar al ritmo de la palabra', 'Esta rima permite regular el ritmo del cuerpo a través de los pasos, alternando entre movimientos más rápidos y más lentos según el momento. Acompañada por la palabra, favorece la conciencia del ritmo y la organización corporal. Además, al marcar la separación en sílabas, ayuda a mejorar la pronunciación y a fortalecer el desarrollo del lenguaje de manera lúdica. Su repetición invita a coordinar movimiento y voz, generando atención, disfrute y aprendizaje en simultáneo.'),
    rhyme('las-vocales', 'Las vocales', 8, '🔤', 'blue', [['🗣️', 'Lenguaje'], ['👂', 'Conciencia fonológica'], ['🎭', 'Expresión']], null, 'Esta rima propone un acercamiento lúdico a las vocales, integrando el sonido con el cuerpo y la emoción. A través de la gesticulación y el movimiento, cada vocal se asocia a una expresión corporal y emocional, facilitando su reconocimiento y aprendizaje. Su repetición favorece el desarrollo del lenguaje, la conciencia fonológica y la expresión, generando una experiencia significativa donde el niño no solo escucha, sino que también siente y representa cada sonido con todo su cuerpo.'),
    rhyme('los-delfines', 'Los delfines', 9, '🐬', 'pink', [['🧍', 'Postura'], ['👅', 'Desarrollo orofacial'], ['🗣️', 'Habla']], 'Para jugar en el suelo', 'Esta rima se propone para realizar en el suelo, invitando al movimiento corporal de manera lúdica. A través de su ejecución, activa la zona cervical y favorece una mejor organización postural. Al mismo tiempo, promueve la correcta posición de la lengua en reposo, acompañando el desarrollo orofacial. Su repetición integra cuerpo y lenguaje, generando una experiencia de juego que aporta bienestar y contribuye al desarrollo de funciones importantes para el habla.'),
    rhyme('un-pollito', 'Un pollito', 10, '🐣', 'yellow', [['🎯', 'Atención'], ['⏳', 'Anticipación'], ['🌙', 'Calma']], 'La hora de la comida', 'Esta rima es ideal para acompañar la hora de la comida, transformándola en un momento más lúdico y ameno. A través del juego, ayuda a captar la atención del niño y a generar una disposición más positiva frente al momento de alimentarse. Su ritmo y repetición favorecen la anticipación y la participación, promoviendo un clima de calma, conexión y disfrute compartido.'),
    rhyme('libelula-lila', 'Libélula lila', 11, '🦋', 'blue', [['🗣️', 'Sonido “L”'], ['🌊', 'Movimiento suave'], ['🤸', 'Coordinación']], 'En primavera', 'Esta rima invita a un movimiento suave y ondulante, acompañando el ritmo de la palabra de manera fluida y armónica. A través de su repetición, permite trabajar el sonido de la “l” de forma lúdica, favoreciendo el desarrollo del lenguaje. Es especialmente linda para usar en primavera, conectando con un clima más liviano y alegre, y generando una experiencia de juego que combina expresión, coordinación y disfrute.'),
    rhyme('gato-barrigon', 'Gato barrigón', 12, '🐱', 'pink', [['🍎', 'Hábitos saludables'], ['✏️', 'Se puede adaptar']], 'La hora de la comida', 'Esta rima permite abordar de manera lúdica los hábitos de alimentación, ofreciendo una alternativa amable para acompañar elecciones más saludables. A través del juego y la repetición, se pueden adaptar las palabras y modificar las comidas que aparecen en el relato, orientando el mensaje hacia lo que se quiera trabajar. De este modo, el niño participa, se identifica y comprende desde la experiencia, favoreciendo la incorporación de nuevos hábitos sin necesidad de imponerlos.'),
    rhyme('a-la-ola', 'A la ola', 13, '🌊', 'blue', [['🌊', 'Movimiento amplio'], ['🗣️', 'Sonido “L”']], null, 'Esta rima invita a movimientos expansivos y ondulantes que acompañan el ritmo de la palabra, generando una experiencia corporal fluida y organizada. A través de su repetición, permite trabajar el sonido de la “l” de forma lúdica, favoreciendo el desarrollo del lenguaje.'),
    rhyme('ratoncito-roedor', 'Ratoncito roedor', 14, '🐭', 'yellow', [['🥕', 'Nuevos alimentos'], ['✏️', 'Se puede adaptar'], ['💛', 'Disfrute']], 'La hora de la comida', 'Esta rima acompaña de manera lúdica la incorporación de nuevos alimentos, especialmente en la hora de la comida. A través del juego y la repetición, invita al niño a explorar y aceptar nuevas propuestas de forma más amable. Puede adaptarse fácilmente, cambiando y creando con los alimentos que se quieran introducir, favoreciendo la participación y el interés. De este modo, se promueve una relación más positiva con la comida, desde el vínculo, la creatividad y el disfrute compartido.'),
    rhyme('pocas-pulgas', 'Pocas pulgas', 15, '🐾', 'pink', [['😝', 'Trabalenguas'], ['⚡', 'Agilidad en el habla'], ['🎯', 'Atención']], 'Para los más grandes', 'Esta rima, con formato de trabalenguas, propone un desafío lúdico especialmente para los más grandes. Invita a jugar con la velocidad, intentando decirla cada vez más rápido, lo que estimula la atención, la coordinación y la agilidad en el habla. A través de su repetición, favorece la pronunciación y el dominio del lenguaje, generando disfrute y motivación desde el juego.'),
    rhyme('semilla-soy', 'Semilla soy', 16, '🌱', 'blue', [['🌙', 'Calma'], ['💗', 'Regulación emocional'], ['🫶', 'Contención']], 'Después de un berrinche o una frustración', 'Esta rima es una herramienta valiosa para acompañar momentos en los que el niño necesita volver a la calma, como después de un berrinche, una frustración o en una transición que requiere bajar la energía. A través de su ritmo y suavidad, invita a regular el cuerpo y las emociones de manera progresiva. Su repetición genera contención, organiza y ayuda a pasar de un estado de mayor activación a uno de mayor tranquilidad, desde el vínculo y el acompañamiento respetuoso.'),
    rhyme('siete-serpientes', 'Siete serpientes', 17, '🐍', 'yellow', [['🗣️', 'Sonido “S”'], ['👂', 'Conciencia fonológica'], ['📖', 'Para cuentos']], 'Jugar a los animales de la selva', 'Esta rima permite trabajar el sonido de la “s” de manera lúdica, favoreciendo el desarrollo del lenguaje y la conciencia fonológica. A través de su ritmo y repetición, invita a jugar con la voz y la pronunciación, incorporando sonidos largos y sostenidos. Puede acompañarse con el juego de animales de la selva o integrarse en la narración de un cuento, utilizándola cada vez que aparece una serpiente. De este modo, se enriquece la experiencia, se sostiene la atención y se promueve una participación más activa del niño.'),
    rhyme('pescan-los-patitos', 'Pescan los patitos', 18, '🦆', 'pink', [['💧', 'Juego sensorial'], ['🎯', 'Atención'], ['🤸', 'Coordinación']], 'El baño o el juego con agua', 'Esta rima es ideal para acompañar el juego con agua, sumando ritmo y lenguaje a una experiencia sensorial muy disfrutable. A través de su repetición, invita a la participación y al juego compartido, favoreciendo la atención y la coordinación. Puede utilizarse durante el baño o en momentos de exploración con agua, transformando la actividad en una experiencia más rica, lúdica y significativa.'),
    {
      id: 'confiar-en-lo-simple',
      title: 'Confiar en lo simple',
      icon: '🌼',
      color: 'yellow',
      blocks: [
        { type: 'lead', text: 'Las rimas en movimiento son una herramienta simple, pero profundamente significativa.' },
        { type: 'phrase', text: 'No se trata de hacer muchas, ni de hacerlas perfecto, sino de elegir, repetir y disfrutar.' },
        { type: 'p', text: 'En la repetición es donde el niño encuentra seguridad, anticipa, participa y hace propio el aprendizaje.' },
        {
          type: 'list',
          title: 'Algunas recomendaciones',
          items: [
            'Elegí una rima y repetila durante varios días o semanas',
            'Ofrecela con tu cuerpo, tu voz y tu presencia',
            'No es necesario mostrar el video al niño: el vínculo es el canal principal',
            'Adaptá el ritmo según el momento (más lento para calmar, más dinámico para activar)',
            'Podés cambiar palabras y hacerla propia',
          ],
        },
      ],
    },
    {
      id: 'en-lo-cotidiano',
      title: 'Lo valioso sucede en lo cotidiano',
      icon: '☀️',
      color: 'blue',
      blocks: [
        { type: 'lead', text: 'Muchas veces, lo más valioso sucede en lo cotidiano.' },
        { type: 'p', text: 'Una rima antes de dormir, en la mesa, en el baño o en un momento de espera puede transformar la experiencia.' },
        {
          type: 'chips',
          items: [
            ['🌙', 'Antes de dormir'],
            ['🍽️', 'En la mesa'],
            ['🛁', 'En el baño'],
            ['⏳', 'En una espera'],
          ],
        },
        { type: 'phrase', text: 'Son pequeños espacios de encuentro que, repetidos en el tiempo, construyen algo mucho más grande.' },
      ],
    },
    {
      id: 'tip',
      title: 'Tip',
      icon: '💡',
      color: 'pink',
      blocks: [
        {
          type: 'note',
          title: 'Para niños con dificultades en el lenguaje',
          text: 'En niños con dificultades en el lenguaje, como la dislexia, se recomienda ofrecer las rimas de manera más lenta, pronunciando de forma clara y exagerada cada consonante.',
        },
        { type: 'p', text: 'La repetición pausada permite que el niño registre mejor los sonidos, los diferencie y pueda anticiparlos.' },
        {
          type: 'p',
          text: 'Por ejemplo, en la rima Libélula lila, podemos acentuar especialmente el sonido de la “l”, sosteniéndolo y haciéndolo más visible en la voz y en el gesto.',
        },
        { type: 'phrase', text: 'De esta manera, favorecemos el desarrollo de la conciencia fonológica, fundamental para el lenguaje y futuros aprendizajes.' },
      ],
    },
    {
      id: 'cierre',
      title: 'El aprendizaje sucede',
      icon: '💗',
      color: 'yellow',
      variant: 'closing',
      blocks: [
        { type: 'lead', text: 'Este material es una invitación a jugar, a conectar y a acompañar el desarrollo desde un lugar amoroso y respetuoso.' },
        { type: 'phrase', text: 'Porque cuando hay presencia, repetición y disfrute… el aprendizaje sucede.' },
        { type: 'cta' },
      ],
    },
  ]),
};

const game = (id, title, kicker, icon, color, { age, how, stimulates, extra }) => ({
  id,
  title,
  kicker,
  icon,
  color,
  blocks: [{ type: 'game', age, how, stimulates }, ...(extra ? [{ type: 'phrase', text: extra }] : [])],
});

export const RECURSOS_BOOK = {
  id: 'recursos',
  title: 'Recursos para conectar',
  subtitle: 'En colaboración con Espacio Janguia',
  eyebrow: 'Cuncuna Taller',
  icon: '🤲',
  color: 'blue',
  coverUrl: 'https://res.cloudinary.com/kw99onjb/image/upload/v1796953460/cuncuna/materiales/recursos/portada.jpg',
  coverBg: '#E8E0D8',
  pages: withVideos([
    {
      id: 'puente',
      title: '¿Y si la música se convirtiera en el puente que los une cada día?',
      icon: '🌈',
      color: 'pink',
      blocks: [
        { type: 'lead', text: 'Este material nace para acompañarte en una etapa única y profunda: los primeros años de vida.' },
        { type: 'phrase', text: 'En Cuncuna creemos que el juego y la música no se enseñan, se viven.' },
        { type: 'p', text: 'Se exploran con el cuerpo, con los sentidos y, sobre todo, con un adulto presente.' },
        { type: 'p', text: 'Estos recursos están pensados para ayudarte a transformar lo cotidiano en momentos de conexión real.' },
        { type: 'signature', text: 'Con cariño, Mónica y Patricia' },
      ],
    },
    {
      id: 'para-que-sirve',
      title: '¿Para qué sirve?',
      icon: '✨',
      color: 'yellow',
      blocks: [
        { type: 'p', text: 'Para ofrecerte propuestas simples que estimulan:' },
        {
          type: 'chips',
          items: [
            ['🤸', 'Motricidad'],
            ['🗣️', 'Lenguaje'],
            ['🖐️', 'Desarrollo sensorial'],
            ['💗', 'Regulación emocional'],
            ['🤝', 'Vínculo'],
          ],
        },
        { type: 'note', text: 'No necesitás materiales costosos. Necesitás presencia, disponibilidad y ganas de compartir.' },
      ],
    },
    {
      id: 'recursos',
      title: 'Recursos',
      icon: '🧺',
      color: 'blue',
      blocks: [
        { type: 'p', text: 'Cuatro recursos simples para jugar en casa:' },
        {
          type: 'tiles',
          items: [
            ['🥚', 'Shakers', 'yellow'],
            ['🎵', 'Rimas', 'pink'],
            ['🧣', 'Pañuelos', 'blue'],
            ['🪇', 'Sonajas y maracas', 'yellow'],
          ],
        },
      ],
    },
    // ── Shakers
    {
      id: 'shakers',
      title: 'Shakers',
      kicker: 'Capítulo 1',
      icon: '🥚',
      color: 'yellow',
      variant: 'opener',
      blocks: [
        { type: 'phrase', text: 'Pequeños sonidos, grandes conexiones' },
        {
          type: 'p',
          text: 'Los shakers son una puerta de entrada al mundo del ritmo, la escucha y la regulación. Con un elemento pequeño podemos trabajar coordinación, atención, pausa e inhibición del movimiento, siempre desde el juego compartido.',
        },
        { type: 'p', text: 'En Cuncuna no buscamos que el niño “lo haga bien”, sino que experimente, explore y se conecte con el adulto a través del sonido y el cuerpo.' },
      ],
    },
    game('percutimos', 'Percutimos y nos encontramos', 'Shakers · Juego 1', '🥁', 'pink', {
      age: '1 a 3 años',
      how: 'Cada uno toma un shaker. Primero exploramos libremente. Luego el adulto propone un ritmo simple y el niño lo imita. Después invertimos los roles: el niño propone y el adulto sigue.',
      stimulates: 'Coordinación motriz, escucha activa, atención compartida y confianza. Cuando el adulto imita al niño, refuerza su autoestima y le transmite que su propuesta es valiosa.',
    }),
    game('stop-and-go', 'Stop & Go: me muevo y me detengo', 'Shakers · Juego 2', '🚦', 'blue', {
      age: '1,5 a 3 años',
      how: 'Nos movemos o caminamos mientras suena el shaker. Cuando el sonido se detiene, el cuerpo también se detiene. Quedamos en silencio unos segundos. Luego retomamos el movimiento cuando vuelve a sonar. Podemos acompañarlo con un pequeño tarareo repetitivo que anticipe la pausa.',
      stimulates: 'Inhibición del movimiento, control interno, atención y regulación emocional.',
      extra: 'La repetición da seguridad y hace que el juego sea previsible y disfrutable.',
    }),
    game('fuerte-suave-silencio', 'Fuerte – Suave – Silencio', 'Shakers · Juego 3', '🔊', 'yellow', {
      age: '1 a 3 años',
      how: 'Agitamos fuerte. Luego suave. Luego silencio total, con el shaker quieto y el cuerpo quieto. Alternamos varias veces.',
      stimulates: 'Discriminación auditiva, autorregulación, comprensión de consignas y conciencia corporal. El contraste entre sonido y silencio ayuda al niño a organizar su atención.',
    }),
    {
      id: 'shakers-rutinas',
      title: 'Shakers para acompañar rutinas',
      kicker: 'Shakers',
      icon: '⏰',
      color: 'pink',
      blocks: [
        {
          type: 'p',
          text: 'El shaker puede transformarse en una señal sonora que organiza el día. Un mismo pequeño ritmo puede indicar que es momento de guardar, de lavarse las manos o de anticipar la merienda.',
        },
        { type: 'chips', items: [['🧸', 'Guardar'], ['🧼', 'Lavarse las manos'], ['🍪', 'La merienda']] },
        { type: 'phrase', text: 'La repetición de ese patrón rítmico genera previsibilidad. Y cuando el niño sabe lo que va a suceder, se siente más seguro y coopera con mayor facilidad.' },
      ],
    },
    {
      id: 'cada-juego-objetivo',
      title: 'Cada juego tiene un objetivo',
      kicker: 'Shakers',
      icon: '🎯',
      color: 'blue',
      blocks: [
        {
          type: 'p',
          text: 'Cuando jugamos a movernos y detenernos de repente, estamos trabajando la inhibición del movimiento. Este “freno interno” es una función fundamental del desarrollo. Permite al niño pausar una acción, esperar, escuchar una consigna y regular su impulso.',
        },
        {
          type: 'note',
          text: 'A nivel del desarrollo neurológico, estos juegos fortalecen las funciones ejecutivas, especialmente el control inhibitorio y la atención sostenida. Estas habilidades serán la base para aprendizajes futuros como seguir reglas, concentrarse en una tarea o tolerar la frustración.',
        },
        { type: 'phrase', text: 'La pausa también se aprende jugando.' },
        { type: 'p', text: 'Cuando el adulto participa con calma y disponibilidad, el niño no solo aprende a detenerse: aprende a autorregularse en vínculo.' },
      ],
    },
    // ── Rimas
    {
      id: 'rimas',
      title: 'Rimas',
      kicker: 'Capítulo 2',
      icon: '🎵',
      color: 'pink',
      variant: 'opener',
      blocks: [
        { type: 'p', text: 'Son textos rimados que van acompañados de movimientos de manos o de todo el cuerpo.' },
        {
          type: 'p',
          text: 'Por su composición rítmica y sonora tienen un efecto simultáneo a nivel físico, emocional y mental. Pueden tener diferentes objetivos o efectos. Por ejemplo, algunas son activadoras, otras más relajantes, otras ayudan más a la concentración, etc.',
        },
      ],
    },
    {
      id: 'rima-calma',
      title: 'Rima que lleva a la calma',
      kicker: 'Rimas',
      icon: '🌙',
      color: 'blue',
      blocks: [
        { type: 'chips', items: [['🎯', 'Objetivo: regulación y cierre de actividad']] },
        { type: 'p', text: 'Estas rimas se realizan con movimientos lentos, repetitivos y previsibles. La voz baja la intensidad y el cuerpo acompaña suavemente.' },
        { type: 'list', title: 'Se pueden usar:', items: ['Al finalizar el juego', 'Antes de dormir', 'Para transiciones que suelen generar resistencia'] },
      ],
    },
    {
      id: 'rima-bebes',
      title: 'Rima para bebés',
      kicker: 'Rimas · 6 meses en adelante',
      icon: '👶',
      color: 'yellow',
      blocks: [
        { type: 'chips', items: [['🤝', 'Vínculo'], ['🧍', 'Esquema corporal'], ['⏳', 'Anticipación']] },
        { type: 'p', text: 'En esta etapa las rimas se acompañan con movimientos en el cuerpo del bebé: manos, pies, balanceos suaves o pequeños juegos de dedos.' },
        {
          type: 'list',
          title: 'La clave está en:',
          items: ['Repetir siempre el mismo ritmo', 'Nombrar partes del cuerpo', 'Pausar levemente antes del momento esperado (por ejemplo, antes de un “¡llegó!” o cosquilla)'],
        },
        { type: 'note', title: 'Qué estimula', text: 'Conciencia corporal, lenguaje temprano, memoria auditiva y apego.' },
        { type: 'phrase', text: 'El bebé empieza a anticipar lo que viene. Esa anticipación construye seguridad.' },
      ],
    },
    // ── Pañuelos
    {
      id: 'panuelos',
      title: 'Pañuelos',
      kicker: 'Capítulo 3',
      icon: '🧣',
      color: 'blue',
      variant: 'opener',
      blocks: [
        { type: 'phrase', text: 'El pañuelo, un recurso de juego en casa…' },
        { type: 'p', text: 'Un objeto cotidiano que puede abrir un mundo de imaginación.' },
        { type: 'p', text: 'El pañuelo deja de ser tela… y se convierte en disfraz, capa, alfombra, luna o hasta en un charco que nadie quiere pisar.' },
        { type: 'chips', items: [['🎭', 'Disfraz'], ['🦸', 'Capa'], ['🌙', 'Luna'], ['💧', 'Charco']] },
      ],
    },
    {
      id: 'aparecer-desaparecer',
      title: 'Aparecer y desaparecer',
      kicker: 'Pañuelos',
      icon: '🙈',
      color: 'pink',
      blocks: [
        {
          type: 'p',
          text: 'A través de juegos y diferentes materiales (manos, pañuelos, mantas, etc.) puedo elaborar la presencia o ausencia de mi cuidador, sin que ello represente angustia en el modo de atravesarlo.',
        },
        { type: 'phrase', text: 'También jugamos a las escondidas en casa y participamos todos en familia del antiguo juego.' },
      ],
    },
    {
      id: 'guardar-y-sacar',
      title: 'A guardar…',
      kicker: 'Pañuelos · Guardar y sacar',
      icon: '📦',
      color: 'yellow',
      blocks: [
        {
          type: 'p',
          text: 'Es importante estimular desde pequeños el orden y la organización. Con canciones vamos trabajando el depositar y extraer diferentes materiales (objetos, instrumentos, etc.) como una recreación-representación de lo que ocurre con el control de esfínteres en etapas posteriores.',
        },
        { type: 'p', text: 'El orden y la limpieza además organizan nuestro pensamiento para dar prioridades en las actividades cotidianas, que luego se transformarán en hábitos saludables:' },
        {
          type: 'chips',
          items: [
            ['🧼', 'Lavar las manos'],
            ['💦', 'Lavar el rostro'],
            ['🪥', 'Cepillar los dientes'],
            ['🛁', 'Bañarse'],
            ['😌', 'Descansar'],
            ['🧸', 'Jugar'],
            ['🍽️', 'Comer'],
            ['🌙', 'Dormir'],
          ],
        },
      ],
    },
    // ── Sonajas y maracas
    {
      id: 'sonajas-maracas',
      title: 'Sonajas y maracas',
      kicker: 'Capítulo 4',
      icon: '🪇',
      color: 'yellow',
      variant: 'opener',
      blocks: [
        { type: 'phrase', text: 'Movimiento, ritmo y coordinación' },
        {
          type: 'p',
          text: 'Las sonajas y maracas invitan al movimiento amplio, al ritmo sostenido y a la exploración del sonido en el espacio. A diferencia del shaker pequeño y más focalizado, estos instrumentos suelen estimular movimientos más grandes del brazo y del cuerpo completo.',
        },
        { type: 'p', text: 'Son ideales para trabajar coordinación, lateralidad y conciencia espacial, siempre desde el juego compartido.' },
        { type: 'note', text: 'En Cuncuna, el instrumento no es solo un objeto que suena: es una extensión del cuerpo.' },
      ],
    },
    game('sonido-que-viaja', 'Sonido que viaja', 'Sonajas y maracas · Juego 1', '✈️', 'blue', {
      age: '1 a 3 años',
      how: 'Agitamos la maraca arriba, abajo, a un costado, al otro. Invitamos al niño a seguir el recorrido del sonido con el cuerpo. Podemos acompañar con consignas simples: arriba, abajo, adelante, atrás.',
      stimulates: 'Coordinación gruesa, noción espacial, seguimiento visual y auditivo. El niño integra movimiento y sonido al mismo tiempo.',
    }),
    game('caminamos-con-ritmo', 'Caminamos con ritmo', 'Sonajas y maracas · Juego 2', '👣', 'pink', {
      age: '2 a 3 años (a los bebés, los papás los alzan y marcan el ritmo con pasos largos y cortos)',
      how: 'Caminamos por el espacio marcando un pulso regular con la maraca. Podemos variar la velocidad: lento, rápido, muy lento. También podemos detenernos cuando el sonido se detiene.',
      stimulates: 'Ritmo interno, coordinación bilateral y control inhibitorio. El cuerpo aprende a organizarse siguiendo un pulso externo.',
    }),
    game('eco-musical', 'Eco musical', 'Sonajas y maracas · Juego 3', '🔁', 'yellow', {
      how: 'El adulto hace un patrón breve con la maraca. El niño repite. Luego invertimos los roles. Podemos comenzar con secuencias muy simples y aumentar la complejidad según la edad.',
      stimulates: 'Memoria auditiva, atención, imitación y turnos. Este juego fortalece la escucha y la espera activa.',
    }),
    {
      id: 'maracas-rutinas',
      title: 'Maracas que acompañan rutinas',
      kicker: 'Sonajas y maracas',
      icon: '⏰',
      color: 'blue',
      blocks: [
        { type: 'p', text: 'Las maracas pueden transformarse en organizadoras del día. Un pequeño patrón repetido puede indicar que es momento de guardar, ordenar o prepararse para otra actividad.' },
        { type: 'p', text: 'La regularidad del sonido ayuda a anticipar transiciones y disminuye la resistencia.' },
        { type: 'phrase', text: 'Cuando el niño reconoce el ritmo asociado a una acción, el cuerpo comienza a prepararse antes de que llegue la indicación verbal.' },
      ],
    },
    {
      id: 'mas-que-el-oido',
      title: 'Algo más que el oído',
      kicker: 'Sonajas y maracas',
      icon: '🧠',
      color: 'pink',
      blocks: [
        {
          type: 'p',
          text: 'Las sonajas y maracas estimulan algo más que el oído. Cuando el niño agita, coordina ambos hemisferios cerebrales, integra movimiento con sonido y fortalece la conexión entre acción y consecuencia.',
        },
        {
          type: 'p',
          text: 'Este tipo de experiencias favorecen la maduración de circuitos vinculados al ritmo, la planificación motriz y la regulación. Esa capacidad de organizarse siguiendo un pulso será base para futuros aprendizajes como el lenguaje, la lectura y la escritura, que también tienen ritmo y secuencia.',
        },
        { type: 'phrase', text: 'El ritmo externo se convierte, poco a poco, en ritmo interno.' },
        { type: 'note', text: 'En la primera infancia no buscamos precisión musical. Buscamos experiencia corporal, repetición y disfrute compartido. Porque cuando el adulto participa, el sonido se transforma en vínculo.' },
      ],
    },
    {
      id: 'vivi-la-experiencia',
      title: 'Viví la experiencia Cuncuna',
      icon: '💗',
      color: 'yellow',
      variant: 'closing',
      blocks: [
        { type: 'lead', text: 'El desarrollo no sucede en grandes momentos.' },
        { type: 'phrase', text: 'Sucede en lo pequeño, en lo cotidiano, en una canción repetida mil veces, en una pausa compartida, en una mirada que acompaña.' },
        { type: 'p', text: 'Si este material te inspiró, imaginá todo lo que podemos construir juntos cuando el juego se vuelve un hábito y la música un puente.' },
        { type: 'p', text: 'Te esperamos para seguir explorando, cantando y creciendo juntos. Escribinos y sumate a nuestros próximos talleres.' },
        { type: 'cta' },
      ],
    },
  ]),
};

/* ── “Conocé más sobre Cuncuna” (before: a Canva presentation) ─────────────────────────── */

const CONOCE = 'https://res.cloudinary.com/kw99onjb';
// A photo of the presentation, cut out of its page (Cloudinary crop of the exported page).
const conocePhoto = (page, crop, alt, ratio, extra = '') => ({
  type: 'photo',
  url: `${CONOCE}/image/upload/${crop}${extra}/w_700/cuncuna/materiales/conoce/${page}.jpg`,
  alt,
  ratio,
});

export const CONOCE_BOOK = {
  id: 'conoce',
  title: 'Jugar de una manera diferente',
  subtitle: 'Un espacio para compartir, crear y descubrir juntos desde los primeros años',
  eyebrow: 'Conocé más sobre Cuncuna',
  icon: '🐛',
  color: 'blue',
  // Original cover of the presentation, shown whole inside a frame (it is horizontal).
  coverUrl: `${CONOCE}/image/upload/cuncuna/materiales/conoce/p01.jpg`,
  coverLayout: 'framed',
  pages: [
    {
      id: 'que-es',
      title: 'Cuncuna, Play & Music',
      icon: '🎶',
      color: 'pink',
      blocks: [
        { type: 'lead', text: 'Un espacio para compartir, crear y descubrir juntos desde los primeros años.' },
        { type: 'p', text: 'Cuncuna es un proyecto de estimulación musical y juego consciente para la primera infancia.' },
        { type: 'phrase', text: 'Trabajamos la música a través de experiencias vivenciales, el cuerpo, el movimiento y el juego, en un entorno cuidado y sensible.' },
      ],
    },
    {
      id: 'el-juego',
      title: 'El juego',
      icon: '🧸',
      color: 'yellow',
      blocks: [
        { type: 'phrase', text: '“El juego es el trabajo de los niños.” — Jean Piaget' },
        { type: 'p', text: 'Donald Winnicott define al juego como:' },
        {
          type: 'note',
          text: '“Una serie de actividades voluntarias que divierten y se ejecutan sin razón u objetivo específico alguno distinto de distraerse y pasar un rato agradable.”',
        },
      ],
    },
    {
      id: 'aprendizaje',
      title: '¿Cómo lograr un aprendizaje significativo a través del juego?',
      icon: '🌱',
      color: 'blue',
      blocks: [
        { type: 'chips', items: [['❤️', 'Corazón'], ['💭', 'Cabeza'], ['🤸', 'Cuerpo']] },
        {
          type: 'list',
          items: [
            'Corazón: generar emociones, para que los niños puedan desarrollar su imaginación.',
            'Cabeza: expandir la imaginación.',
            'Cuerpo: incorporar movimiento, que puedan experimentar con distintas partes del cuerpo y el máximo de los sentidos.',
          ],
        },
      ],
    },
    {
      id: 'lo-que-sostiene',
      title: 'Lo que sostiene cada encuentro',
      icon: '🤝',
      color: 'pink',
      blocks: [
        { type: 'lead', text: 'En el centro, una conexión real entre el niño y su adulto.' },
        {
          type: 'chips',
          items: [
            ['💗', 'Apego'],
            ['🔁', 'Rutinas'],
            ['🧸', 'Juego'],
            ['🖐️', 'Sentidos'],
            ['🔎', 'Exploración'],
            ['💬', 'Comunicación'],
            ['🫶', 'Vínculo'],
          ],
        },
      ],
    },
    {
      id: 'estructura',
      title: 'Estructura de una clase Cuncuna',
      kicker: 'Basada en la metodología Batucado',
      icon: '🗓️',
      color: 'yellow',
      blocks: [
        conocePhoto('p06', 'c_crop,x_1104,y_550,w_496,h_350', 'Dos bebés jugando con un pandero', 496 / 350),
        {
          type: 'steps',
          items: [
            'Saludo y rima',
            'Concepto sonoro y musical: cuento y musicalización',
            'Música y movimiento',
            'Danzas y bailes con elementos',
            'Exploración',
            'Burbujas y despedida',
          ],
        },
      ],
    },
    {
      id: 'recursos-clase',
      title: 'Recursos',
      icon: '🪇',
      color: 'blue',
      blocks: [
        conocePhoto('p07', 'c_crop,x_1104,y_565,w_496,h_335', 'Instrumentos: metalófono, pandero, maracas y sonajero', 496 / 335),
        {
          type: 'list',
          items: [
            'Cuentos cantados e improvisados: les ponemos sonidos y movimientos al narrarlos.',
            'Optimizar todo lo que nos rodea: no hace falta comprar demasiado, sino observar lo que brinda el ambiente.',
            'Inhibición del movimiento.',
            'Forte, piano y silencio (estatuas).',
          ],
        },
      ],
    },
    {
      id: 'mas-recursos',
      title: 'Más recursos',
      icon: '🎤',
      color: 'pink',
      blocks: [
        conocePhoto('p08', 'c_crop,x_0,y_150,w_420,h_520', 'Un nene jugando en el piso de la sala', 420 / 520, '/e_auto_contrast'),
        {
          type: 'list',
          items: [
            'Silabeos y tarareos simples: creamos canciones.',
            'Casitas mágicas y uso de pañuelos.',
            'Rimas en movimiento.',
            'Canciones que pasan de generación en generación.',
            'Variedad musical y sonora.',
          ],
        },
      ],
    },
    {
      id: 'rimas-en-movimiento',
      title: 'Rimas en movimiento',
      icon: '👐',
      color: 'yellow',
      video: { url: `${CONOCE}/video/upload/c_crop,x_396,y_0,w_562,h_720/q_auto/cuncuna/materiales/conoce/rima-video.mp4`, ratio: 562 / 720 },
      blocks: [
        { type: 'lead', text: 'Son textos rimados que van acompañados de movimientos de manos o de todo el cuerpo.' },
        {
          type: 'p',
          text: 'Por su composición rítmica y sonora tienen un efecto simultáneo a nivel físico, emocional y mental. Pueden tener diferentes objetivos: algunas son activadoras, otras más relajantes, otras ayudan más a la concentración.',
        },
      ],
    },
    {
      id: 'recursos-que-nos-rodean',
      title: 'Utilizar los recursos que nos rodean',
      icon: '🏡',
      color: 'blue',
      video: { url: `${CONOCE}/video/upload/q_auto/cuncuna/materiales/conoce/recursos-video.mp4`, ratio: 16 / 9 },
      blocks: [{ type: 'phrase', text: 'No hace falta comprar demasiado: lo que hay en casa también invita a jugar, explorar y sonar.' }],
    },
    {
      id: 'fin-del-juego',
      title: 'Fin del juego',
      icon: '🧺',
      color: 'yellow',
      blocks: [
        conocePhoto('p12', 'c_crop,x_0,y_120,w_450,h_560', 'Bloques de madera sobre una alfombra', 450 / 560, '/e_auto_contrast'),
        { type: 'lead', text: 'El juego termina, según María Catarinau, cuando guardamos y ordenamos el espacio.' },
        { type: 'p', text: 'Fuente: @rayuelatiemposdejuego' },
      ],
    },
    {
      id: 'gracias',
      title: '¡Gracias!',
      icon: '💗',
      color: 'pink',
      variant: 'closing',
      blocks: [
        conocePhoto('p13', 'c_crop,x_0,y_0,w_835,h_900', 'Dos nenes tocando tambores y riéndose', 835 / 900),
        { type: 'phrase', text: 'Cada juego compartido deja huella. Cada canción repetida construye seguridad. Cada pausa acompañada fortalece el vínculo.' },
        { type: 'cta' },
      ],
    },
  ],
};

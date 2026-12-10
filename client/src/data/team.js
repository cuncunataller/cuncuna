// Team members. The `slug` links each teacher with her photo (Media.teamMember)
// and with the compositions she wrote (Media.composers).
// `seno: true` shows the “Seño” badge (teachers who lead the classes).
// `composer: true` shows the “Compositora” badge.
// `bio` (optional) is shown in the landing in the teacher's own words.

export const TEAM = [
  {
    slug: 'patricia-vitalone',
    name: 'Patricia Vitalone',
    shortName: 'Pato',
    founder: true,
    role: 'Mamá de tres hijos, abogada, licenciada en Ciencias para la Familia y creadora de Cuncuna Taller.',
    color: 'yellow',
  },
  {
    slug: 'monica-galvan-moreno',
    name: 'Mónica Galván Moreno',
    shortName: 'Moni',
    founder: true,
    role: 'Cocreadora de Cuncuna Taller, psicóloga, profesora de Música y especialista en Estimulación Temprana.',
    color: 'pink',
  },
  {
    slug: 'ana-micaela-irupe-cabrera',
    name: 'Ana Micaela Irupé Cabrera',
    shortName: 'Mica',
    role: 'Psicóloga y profesora de Canto, Guitarra y Piano.',
    bio: 'Psicóloga.\nDiplomada en Psicoterapia en Infancia y Adolescencia desde el Modelo Sistémico.\nPsicóloga en Hospital Móvil Ruta de la Embarazada y del Niño.',
    color: 'blue',
  },
  {
    slug: 'agustina-albornoz',
    seno: true, // da clases como “seño”
    name: 'Agustina Albornoz',
    role: 'Psicóloga, profesora de Inglés y Guitarra y compositora de Cuncuna: creó la canción de saludo con la que se inicia cada clase de Cuncuna.',
    composer: true, // badge “Compositora”
    bio: "Licenciada en Psicología por la Universidad del Norte Santo Tomás de Aquino, con formación en Terapia Sistémica y en Terapia Dialéctico Conductual (DBT). Atiende en su consultorio a personas, parejas y familias.\nEn Cuncuna lleva adelante los talleres de estimulación del desarrollo a través de la música para niños de 6 meses a 4 años junto a sus adultos, aportando recursos de la psicología para acompañar el desarrollo físico, cognitivo, social y emocional y, sobre todo, el vínculo entre las familias y sus hijos. También fue ayudante en la cátedra de Desarrollo II y coordinó talleres de educación emocional para adolescentes.",
    color: 'pink',
  },
  {
    slug: 'paula-kira',
    seno: true, // da clases como “seño”
    name: 'Paula Kira',
    role: 'Fonoaudióloga.',
    bio: 'Hola, soy Paula Kira, me recibí de fonoaudióloga y soy una apasionada del mundo de las infancias. Me encanta aprender, jugar y acompañar cada pequeño descubrimiento de mis alumnos. Creo que cada niño tiene sus propios tiempos y que, con amor, paciencia y mucho juego, podemos construir experiencias hermosas y significativas.',
    color: 'yellow',
  },
  {
    slug: 'aldana-noelia-ayusa-abad',
    name: 'Aldana Noelia Ayusa Abad',
    composer: true,
    role: 'Compositora de Cuncuna, estudiante avanzada de Música y profesora de Piano.',
    bio: 'Estudiante del profesorado de Música en el ISMUNT, con orientación en Piano. Se desempeña como pianista y compositora, con especial interés en la creación musical.\nLo que más me gusta de Cuncuna es la calidez de su gente y lo mágico que se siente cada encuentro.\nMe siento muy agradecida de ser parte de este taller a través de la música y poder ver cómo sus propuestas emocionan, atraviesan y despiertan la creatividad y la expresión de los niños.',
    color: 'blue',
  },
  {
    slug: 'agustina-vidaurre',
    seno: true, // da clases como “seño”
    name: 'Agustina Vidaurre',
    role: '', // ya lo dice su presentación (bio)
    bio: 'Soy Agustina Vidaurre, estudiante del profesorado de música del nivel superior. Canto y toco el piano.',
    color: 'pink',
  },
  {
    slug: 'melanie-deana',
    seno: true, // da clases como “seño”
    name: 'Melanie Deana',
    shortName: 'Memi',
    role: 'Estudiante de Fonoaudiología.',
    bio: '¡Hola! Soy la seño Memi, estudiante de Fonoaudiología, apasionada por la música y el trabajo con niños. Me encanta acompañar a los más pequeños en sus primeros aprendizajes, creando experiencias donde puedan descubrir, expresarse y comunicarse a través de la música 💛',
    color: 'yellow',
  },
  {
    slug: 'lizzy-aguirre',
    name: 'Lizzy Aguirre',
    role: '', // TODO: completar su rol / formación
    color: 'blue',
  },
];

export const FOUNDERS = TEAM.filter((m) => m.founder);
export const TEAM_MEMBERS = TEAM.filter((m) => !m.founder);

export const getMember = (slug) => TEAM.find((m) => m.slug === slug);

export const getInitials = (name = "") =>
  String(name || "")
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

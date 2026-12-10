// Global site data: contact, social links, navigation and WhatsApp messages per CTA.

export const SITE = {
  name: 'Cuncuna – Play & Music',
  tagline: 'Música, juego y vínculo desde los primeros años',
  email: 'cuncuna.taller@gmail.com',
  instagramUrl: 'https://www.instagram.com/cuncuna.tuc/',
  instagramHandle: '@cuncuna.tuc',
  aboutUrl: 'https://canva.link/vjvgndv4afs5scc', // Canva: más información sobre Cuncuna
  city: 'Tucumán',
  foundedYear: 2017,
  anniversaryYear: 2027,
};

export const WHATSAPP_NUMBERS = [
  {
    id: 'ar',
    label: 'WhatsApp',
    display: '+54 9 381 479-1989',
    number: '5493814791989',
  },
  {
    id: 'pa',
    label: 'WhatsApp',
    display: '+507 6498-9955',
    number: '50764989955',
  },
];

export const PRIMARY_WHATSAPP = WHATSAPP_NUMBERS[0].number;

// Each CTA opens WhatsApp with a different, warm predefined message.
export const WHATSAPP_MESSAGES = {
  default: 'Hola! Vi la web y quiero información sobre las clases de Cuncuna 😊',
  navbar: 'Hola! Quiero inscribir a mi peque en Cuncuna. ¿Me cuentan cómo hacerlo? 🎶',
  hero: 'Hola! Vi la web y quiero sumarme a Cuncuna 😊 ¿Me pasan información sobre las clases?',
  about: 'Hola! Me gustaría reservar una clase para mi peque en Cuncuna 🐛 ¿Qué días tienen disponibles?',
  history: 'Hola! Leí la historia de Cuncuna y me encantaría ser parte 💛 ¿Cómo puedo sumarme?',
  team: 'Hola! Me gustaría conocerlas en una clase de Cuncuna 😊 ¿Cuándo podemos ir?',
  resources: 'Hola! Me encantaron los recursos para familias. ¿Tienen más ideas para jugar en casa? 🎵',
  support: 'Hola! Me gustaría hacerles una consulta sobre crianza y juego 💛',
  enrollment: (locationName) =>
    `Hola! Quiero inscribir a mi peque en Cuncuna, en la sede ${locationName}. ¿Me pasan información? 😊`,
  ctaBand: 'Hola! Quiero que mi peque viva la experiencia Cuncuna 🎶 ¿Me cuentan cómo empezar?',
  floating: 'Hola! Tengo una consulta sobre Cuncuna 😊',
  faq: 'Hola! Leí las preguntas frecuentes en la web y tengo otra consulta 😊',
  process: 'Hola! Me encantaron las canciones y cuentos de Cuncuna 🎶 ¿Cómo puedo sumarme a las clases?',
};

export const NAV_LINKS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'que-es', label: '¿Qué es?' },
  { id: 'historia', label: 'Historia' },
  { id: 'proceso', label: 'Proceso creativo' },
  { id: 'equipo', label: 'Equipo' },
  { id: 'recursos', label: 'Recursos' },
  { id: 'acompanamiento', label: 'Familias' },
  { id: 'inscripciones', label: 'Inscripciones' },
  { id: 'preguntas', label: 'Preguntas frecuentes', shortLabel: 'Preguntas' },
  { id: 'contacto', label: 'Contacto' },
];

export const CHILD_AGE_OPTIONS = ['6–12 meses', '1–2 años', '2–3 años', '3–4 años'];

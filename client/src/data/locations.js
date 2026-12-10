// Sedes. Days and times change during the year, so they are optional:
// if `schedule` is empty, the card shows "Días y horarios variables: consultanos".
// Optional fields: address, mapsUrl, ages, schedule.
// Enrollments are handled by each venue: inscriptionContact (who), inscriptionPhone (to show)
// and inscriptionWhatsapp (digits only, for the wa.me link). Without it, Cuncuna's WhatsApp is used.
export const LOCATIONS = [
  {
    id: 'libro-de-oro',
    name: 'Libro de Oro – Yerba Buena',
    address: 'Yerba Buena, Tucumán', // TODO: dirección exacta
    mapsUrl: '', // TODO: link de Google Maps
    ages: '6 meses a 4 años',
    schedule: [],
    inscriptionContact: 'Libro de Oro', // todas sus sucursales
    inscriptionPhone: '+54 9 381 515-0096',
    inscriptionWhatsapp: '5493815150096',
    color: 'yellow',
  },
  {
    id: 'cuspide',
    name: 'Cúspide – San Martín',
    address: 'San Martín, San Miguel de Tucumán', // TODO: dirección exacta
    mapsUrl: '', // TODO: link de Google Maps
    ages: '6 meses a 4 años',
    schedule: [],
    inscriptionContact: 'Bloom Eventos',
    inscriptionPhone: '+54 9 381 699-5946',
    inscriptionWhatsapp: '5493816995946',
    color: 'pink',
  },
];

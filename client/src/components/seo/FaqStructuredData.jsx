import { useEffect } from 'react';
import { FAQ } from '../../data/faq';

/**
 * Tells Google the site's frequently asked questions (FAQPage), built from the same
 * data as the "Preguntas frecuentes" section, so both always match.
 */
export default function FaqStructuredData() {
  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: [...(f.answer || []), f.closing].filter(Boolean).join('\n\n'),
        },
      })),
    };
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'faq-structured-data';
    el.textContent = JSON.stringify(data);
    document.getElementById('faq-structured-data')?.remove();
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  return null;
}

import { PRIMARY_WHATSAPP } from '../data/site';

/** Builds a wa.me link with a URL-encoded predefined message. */
export function buildWhatsAppLink(number = PRIMARY_WHATSAPP, message = '') {
  const clean = String(number).replace(/\D/g, '');
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${clean}${text}`;
}

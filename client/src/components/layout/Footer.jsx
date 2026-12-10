import Logo from '../ui/Logo';
import Blob from '../ui/Blob';
import { InstagramIcon, MailIcon, WhatsAppIcon } from '../ui/Icons';
import { NAV_LINKS, SITE, WHATSAPP_MESSAGES, WHATSAPP_NUMBERS } from '../../data/site';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { scrollToSection } from '../../lib/utils';

// The admin panel is reached directly at /admin (no visible link).
export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-cuncuna-cream-deep pb-24 pt-12 md:pb-12 md:pt-16">
      <Blob shape={3} color="yellow" className="absolute -left-20 -top-16 h-64 w-64" opacity={0.6} />
      <Blob shape={6} color="blue" className="absolute -bottom-24 right-10 h-72 w-72" opacity={0.5} />

      <div className="container-cuncuna relative z-[2] grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <Logo height={120} />
          <p className="mt-4 max-w-xs text-base font-medium leading-snug md:mt-5 md:text-lg">{SITE.tagline}</p>
          <p className="mt-1 text-sm text-cuncuna-gray-soft md:mt-2">{SITE.city}</p>

          {/* Mobile: just three round buttons */}
          <ul className="mt-6 flex gap-3 md:hidden" aria-label="Contacto">
            <li>
              <a href={buildWhatsAppLink(WHATSAPP_NUMBERS[0].number, WHATSAPP_MESSAGES.default)} target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp" className="flex h-12 w-12 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark">
                <WhatsAppIcon className="h-6 w-6" />
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} aria-label="Escribinos por correo electrónico" className="flex h-12 w-12 items-center justify-center rounded-full bg-cuncuna-yellow">
                <MailIcon className="h-6 w-6" />
              </a>
            </li>
            <li>
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Seguinos en Instagram" className="flex h-12 w-12 items-center justify-center rounded-full bg-cuncuna-blue">
                <InstagramIcon className="h-6 w-6" />
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label="Navegación del pie" className="hidden md:block">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cuncuna-gray-soft">Recorrido</h2>
          <ul className="space-y-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="transition-colors hover:text-cuncuna-pink-dark"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden md:block">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cuncuna-gray-soft">Contacto</h2>
          <ul className="space-y-3 text-sm">
            {WHATSAPP_NUMBERS.map((n) => (
              <li key={n.id}>
                <a
                  href={buildWhatsAppLink(n.number, WHATSAPP_MESSAGES.default)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-cuncuna-pink-dark"
                >
                  <WhatsAppIcon className="h-4 w-4" /> {n.display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 hover:text-cuncuna-pink-dark">
                <MailIcon className="h-4 w-4" /> {SITE.email}
              </a>
            </li>
            <li>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-cuncuna-pink-dark"
              >
                <InstagramIcon className="h-4 w-4" /> {SITE.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-cuncuna relative z-[2] mt-8 border-t border-cuncuna-gray/40 pt-5 text-center text-xs text-cuncuna-gray-soft md:mt-12 md:pt-6 md:text-left">
        © 2026 Cuncuna – Play &amp; Music
      </div>
    </footer>
  );
}

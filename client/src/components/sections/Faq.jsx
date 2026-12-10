import SectionTitle from '../ui/SectionTitle';
import Highlight from '../ui/Highlight';
import Blob from '../ui/Blob';
import WhatsAppButton from '../ui/WhatsAppButton';
import { FAQ } from '../../data/faq';
import { cn } from '../../lib/utils';

const ACCENTS = ['bg-cuncuna-yellow', 'bg-cuncuna-pink', 'bg-cuncuna-blue'];

/** Simple, accessible accordion (native <details>): calm, no flashy effects. */
export default function Faq() {
  if (!FAQ.length) return null;

  return (
    <section id="preguntas" className="relative overflow-hidden py-24 sm:py-28" aria-labelledby="faq-title">
      <Blob shape={2} color="blue" className="absolute -right-32 top-16 h-96 w-96" opacity={0.25} />

      <div className="container-cuncuna relative z-[2] grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionTitle
            eyebrow="Preguntas frecuentes"
            dot="blue"
            title={
              <span id="faq-title">
                Lo que las familias nos <Highlight>preguntan</Highlight>
              </span>
            }
          />
          <div className="mt-8 hidden lg:block">
            <p className="text-body mb-4">¿Tenés otra pregunta?</p>
            <WhatsAppButton messageKey="faq">Escribinos</WhatsAppButton>
          </div>
        </div>

        <div className="space-y-4">
          {FAQ.map((item, i) => (
            <details
              key={item.id}
              open={i === 0}
              className={cn('lift group bg-white shadow-soft', i % 2 ? 'card-organic-2' : 'card-organic')}
            >
              <summary className="flex cursor-pointer list-none items-start gap-4 p-6 sm:p-7 [&::-webkit-details-marker]:hidden">
                <span className={cn('mt-1 h-3 w-3 shrink-0 rounded-full', ACCENTS[i % ACCENTS.length])} aria-hidden="true" />
                <span className="flex-1 text-lg font-semibold leading-snug sm:text-xl">{item.question}</span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cuncuna-cream text-xl leading-none transition-transform duration-300 group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <div className="space-y-4 px-6 pb-7 leading-relaxed text-cuncuna-gray-dark/85 sm:px-7 sm:pl-14">
                {item.answer.map((p, j) => (
                  <p key={j} className={cn('whitespace-pre-line', j === 0 && 'text-lg font-medium text-cuncuna-gray-dark')}>
                    {p}
                  </p>
                ))}
                {item.closing && (
                  <p className="rounded-2xl bg-cuncuna-yellow-light px-5 py-4 font-semibold text-cuncuna-gray-dark">{item.closing}</p>
                )}
              </div>
            </details>
          ))}
        </div>

        <div className="flex flex-col items-center text-center lg:hidden">
          <p className="text-body mb-4">¿Tenés otra pregunta?</p>
          <WhatsAppButton messageKey="faq">Escribinos</WhatsAppButton>
        </div>
      </div>
    </section>
  );
}

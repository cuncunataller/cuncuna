import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import SectionTitle from '../ui/SectionTitle';
import Highlight from '../ui/Highlight';
import Blob from '../ui/Blob';
import Button from '../ui/Button';
import { InstagramIcon, MailIcon, WhatsAppIcon, ChevronIcon } from '../ui/Icons';
import { CHILD_AGE_OPTIONS, PRIMARY_WHATSAPP, SITE, WHATSAPP_MESSAGES, WHATSAPP_NUMBERS } from '../../data/site';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

// One-tap topics: most parents write about the same few things.
const TOPICS = ['Días y horarios', 'Clase de prueba', 'Valores', 'Sedes', 'Otra consulta'];

const schema = z
  .object({
    name: z.string().trim().min(2, 'Contanos tu nombre').max(80),
    childAge: z.enum(CHILD_AGE_OPTIONS, { errorMap: () => ({ message: 'Elegí la edad de tu peque' }) }),
    topics: z.array(z.string()).default([]),
    message: z.string().trim().max(800).optional().or(z.literal('')),
    email: z.string().trim().email('Revisá el correo').optional().or(z.literal('')),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d\s()-]*$/, 'Solo números, espacios y +')
      .max(30)
      .optional()
      .or(z.literal('')),
  })
  .refine((d) => d.topics.length > 0 || (d.message && d.message.length >= 3), {
    path: ['topics'],
    message: 'Elegí un tema o escribinos tu consulta',
  });

function buildMessage(d) {
  const lines = [`Hola! Soy ${d.name || '…'} 😊 Les escribo desde la web de Cuncuna.`];
  if (d.childAge) lines.push(`Mi peque tiene ${d.childAge}.`);
  if (d.topics?.length) lines.push(`Quería consultar por: ${d.topics.join(', ').toLowerCase()}.`);
  if (d.message) lines.push('', d.message);
  const contact = [d.email && `Correo: ${d.email}`, d.phone && `Tel: ${d.phone}`].filter(Boolean);
  if (contact.length) lines.push('', contact.join(' · '));
  return lines.join('\n');
}

/** Direct channels, as big friendly cards. */
function ChannelCard({ href, icon, color, title, detail, external = true }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="lift group flex items-center gap-4 rounded-[1.75rem] bg-white p-4 shadow-soft hover:bg-cuncuna-yellow-light sm:p-5"
    >
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-full', color)}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block truncate text-sm text-cuncuna-gray-soft">{detail}</span>
      </span>
      <ChevronIcon className="h-5 w-5 shrink-0 text-cuncuna-gray transition-transform group-hover:translate-x-1" />
    </a>
  );
}

function StepLabel({ n, children, htmlFor, optional }) {
  const Tag = htmlFor ? 'label' : 'p';
  return (
    <Tag htmlFor={htmlFor} className="mb-2 flex items-center gap-2 text-sm font-semibold">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cuncuna-pink text-xs" aria-hidden="true">
        {n}
      </span>
      {children}
      {optional && <span className="font-normal text-cuncuna-gray-soft">(opcional)</span>}
    </Tag>
  );
}

const ErrorText = ({ id, children }) =>
  children ? (
    <p id={id} className="mt-1.5 text-sm font-medium text-cuncuna-pink-dark" role="alert">
      {children}
    </p>
  ) : null;

const inputClass = (hasError) =>
  cn(
    'w-full rounded-2xl border-2 bg-white px-4 py-3 text-base text-cuncuna-gray-dark outline-none transition placeholder:text-cuncuna-gray-soft/70 focus:border-cuncuna-pink-deep focus:ring-4 focus:ring-cuncuna-pink/30',
    hasError ? 'border-cuncuna-pink-dark' : 'border-cuncuna-gray/30'
  );

const chipClass =
  'inline-block cursor-pointer rounded-full border-2 border-cuncuna-gray/30 bg-white px-4 py-2 text-sm font-medium transition hover:border-cuncuna-gray-dark/40 peer-checked:border-cuncuna-pink-deep peer-checked:bg-cuncuna-pink peer-focus-visible:ring-4 peer-focus-visible:ring-cuncuna-pink/40';

export default function Contact() {
  const [sentLink, setSentLink] = useState(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', topics: [], message: '', email: '', phone: '' },
  });

  const onSubmit = (data) => {
    const link = buildWhatsAppLink(PRIMARY_WHATSAPP, buildMessage(data));
    window.open(link, '_blank', 'noopener,noreferrer');
    setSentLink(link);
  };

  const aria = (field) => ({
    'aria-invalid': errors[field] ? 'true' : 'false',
    'aria-describedby': errors[field] ? `contact-${field}-error` : undefined,
  });

  return (
    <section id="contacto" className="relative overflow-hidden pb-28 pt-24 sm:py-32" aria-labelledby="contact-title">
      <Blob shape={4} color="pink" className="absolute -left-32 bottom-0 h-96 w-96" opacity={0.25} />
      <Blob shape={1} color="blue" className="absolute -right-32 top-10 h-96 w-96" opacity={0.25} />

      <div className="container-cuncuna relative z-[2]">
        <SectionTitle
          eyebrow="Contacto"
          dot="pink"
          title={
            <span id="contact-title">
              ¿Charlamos? Nos encanta <Highlight>conocerlos</Highlight>
            </span>
          }
          subtitle="Elegí lo que te quede más cómodo: escribinos directo o completá el formulario y te armamos el mensaje de WhatsApp."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          {/* Direct channels */}
          <aside aria-labelledby="channels-title">
            <h3 id="channels-title" className="mb-4 text-lg font-semibold">
              Escribinos directo
            </h3>
            <div className="space-y-3">
              {WHATSAPP_NUMBERS.map((n) => (
                <ChannelCard
                  key={n.id}
                  href={buildWhatsAppLink(n.number, WHATSAPP_MESSAGES.default)}
                  icon={<WhatsAppIcon className="h-6 w-6" />}
                  color="bg-cuncuna-pink text-cuncuna-gray-dark"
                  title={n.label}
                  detail={n.display}
                />
              ))}
              <ChannelCard
                href={`mailto:${SITE.email}`}
                external={false}
                icon={<MailIcon className="h-6 w-6" />}
                color="bg-cuncuna-yellow"
                title="Correo electrónico"
                detail={SITE.email}
              />
              <ChannelCard
                href={SITE.instagramUrl}
                icon={<InstagramIcon className="h-6 w-6" />}
                color="bg-cuncuna-blue"
                title="Instagram"
                detail={SITE.instagramHandle}
              />
            </div>
          </aside>

          {/* Form */}
          <div className="card-organic-2 bg-cuncuna-blue-light p-6 sm:p-9">
            <AnimatePresence mode="wait">
              {sentLink ? (
                <motion.div
                  key="done"
                  initial={STATIC_MOTION ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[24rem] flex-col items-center justify-center text-center"
                  role="status"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark">
                    <WhatsAppIcon className="h-8 w-8" />
                  </span>
                  <h3 className="mt-5 text-2xl font-bold">¡Listo! Ya casi está 💛</h3>
                  <p className="text-body mt-2 max-w-sm">
                    Abrimos WhatsApp con tu mensaje armado. Solo falta tocar <strong>enviar</strong> ahí.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button href={sentLink} external variant="whatsapp" icon={<WhatsAppIcon className="h-5 w-5" />}>
                      No se abrió, abrir de nuevo
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        reset();
                        setSentLink(null);
                      }}
                    >
                      Escribir otra consulta
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  id="contact-form"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  initial={STATIC_MOTION ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-7"
                  aria-label="Armá tu consulta por WhatsApp"
                >
                  <h3 className="text-lg font-semibold">O armá tu consulta en 3 pasos</h3>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <StepLabel n={1} htmlFor="contact-name">
                        Tu nombre
                      </StepLabel>
                      <input
                        id="contact-name"
                        autoComplete="name"
                        placeholder="Ej. Laura"
                        className={inputClass(errors.name)}
                        {...register('name')}
                        {...aria('name')}
                      />
                      <ErrorText id="contact-name-error">{errors.name?.message}</ErrorText>
                    </div>
                    <div>
                      <StepLabel n={2} htmlFor="contact-childAge">
                        Edad de tu peque
                      </StepLabel>
                      <select
                        id="contact-childAge"
                        defaultValue=""
                        className={cn(inputClass(errors.childAge), 'appearance-none bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-10')}
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A4A4A' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                        }}
                        {...register('childAge')}
                        {...aria('childAge')}
                      >
                        <option value="" disabled>
                          Elegí una opción
                        </option>
                        {CHILD_AGE_OPTIONS.map((age) => (
                          <option key={age} value={age}>
                            {age}
                          </option>
                        ))}
                      </select>
                      <ErrorText id="contact-childAge-error">{errors.childAge?.message}</ErrorText>
                    </div>
                  </div>

                  <fieldset aria-describedby={errors.topics ? 'contact-topics-error' : undefined}>
                    <legend className="contents">
                      <StepLabel n={3}>¿Sobre qué querés consultar?</StepLabel>
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((t) => (
                        <label key={t}>
                          <input type="checkbox" value={t} className="peer sr-only" {...register('topics')} />
                          <span className={chipClass}>{t}</span>
                        </label>
                      ))}
                    </div>
                    <label htmlFor="contact-message" className="sr-only">
                      Tu mensaje
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      placeholder="Si querés, contanos algo más (opcional)"
                      className={cn(inputClass(false), 'mt-3 resize-y')}
                      {...register('message')}
                    />
                    <ErrorText id="contact-topics-error">{errors.topics?.message}</ErrorText>
                  </fieldset>

                  <details className="group rounded-2xl bg-white/60 px-4 py-3">
                    <summary className="flex cursor-pointer list-none items-start gap-2 text-sm font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                      <ChevronIcon className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
                      <span>
                        Sumar correo o teléfono <span className="font-normal text-cuncuna-gray-soft">(opcional)</span>
                      </span>
                    </summary>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
                          Correo electrónico
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          className={inputClass(errors.email)}
                          {...register('email')}
                          {...aria('email')}
                        />
                        <ErrorText id="contact-email-error">{errors.email?.message}</ErrorText>
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium">
                          Teléfono
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          className={inputClass(errors.phone)}
                          {...register('phone')}
                          {...aria('phone')}
                        />
                        <ErrorText id="contact-phone-error">{errors.phone?.message}</ErrorText>
                      </div>
                    </div>
                  </details>

                  <Button type="submit" variant="whatsapp" size="lg" className="w-full" icon={<WhatsAppIcon className="h-5 w-5" />}>
                    Enviar por WhatsApp
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

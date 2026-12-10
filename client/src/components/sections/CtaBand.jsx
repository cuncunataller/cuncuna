import { motion } from 'framer-motion';
import Blob from '../ui/Blob';
import Highlight from '../ui/Highlight';
import WhatsAppButton from '../ui/WhatsAppButton';
import { STATIC_MOTION } from '../../lib/motion';

export default function CtaBand() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="cta-title">
      <Blob shape={0} color="yellow" className="absolute -left-[8%] top-[5%] h-[55vmin] w-[55vmin]" opacity={0.6} />
      <Blob shape={3} color="pink" className="absolute -right-[6%] top-[15%] h-[50vmin] w-[50vmin]" opacity={0.5} />
      <Blob shape={6} color="blue" className="absolute bottom-[-15%] left-[30%] h-[45vmin] w-[45vmin]" opacity={0.5} />

      <motion.div
        className="container-cuncuna relative z-[2] text-center"
        initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-15% 0px' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <h2 id="cta-title" className="mx-auto max-w-4xl text-[clamp(2.2rem,5.5vw,4.5rem)] font-bold leading-[1.05] tracking-tight">
          Cada niño <Highlight>a su ritmo</Highlight>.
          <span className="mt-2 block">Cada familia, un lugar para encontrarse.</span>
        </h2>
        <p className="text-body mx-auto mt-6 max-w-xl">
          Escribinos y te contamos días, horarios y cómo es una primera clase. Respondemos personalmente.
        </p>
        <div className="mt-10 flex justify-center px-3 sm:px-0">
          <WhatsAppButton messageKey="ctaBand" size="xl">
            Quiero vivir Cuncuna con mi peque
          </WhatsAppButton>
        </div>
      </motion.div>
    </section>
  );
}

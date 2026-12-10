import Navbar from '../components/layout/Navbar';
import FaqStructuredData from '../components/seo/FaqStructuredData';
import Footer from '../components/layout/Footer';
import FloatingWhatsApp from '../components/ui/FloatingWhatsApp';
import ScrollArrows from '../components/ui/ScrollArrows';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Quote from '../components/sections/Quote';
import History from '../components/sections/History';
import Process from '../components/sections/Process';
import Team from '../components/sections/Team';
import Resources from '../components/sections/Resources';
import Support from '../components/sections/Support';
import Enrollment from '../components/sections/Enrollment';
import Faq from '../components/sections/Faq';
import CtaBand from '../components/sections/CtaBand';
import Contact from '../components/sections/Contact';

export default function Landing() {
  return (
    <>
      <a
        href="#que-es"
        className="sr-only z-[70] rounded-full bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <FaqStructuredData />
      <Navbar />
      <main className="relative overflow-x-clip">
        <Hero />
        <About />
        <Quote />
        <History />
        <Process />
        <Team />
        <Resources />
        <Support />
        <Enrollment />
        <Faq />
        <CtaBand />
        <Contact />
      </main>
      <Footer />
      <ScrollArrows />
      <FloatingWhatsApp />
    </>
  );
}

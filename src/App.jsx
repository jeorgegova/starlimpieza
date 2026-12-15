import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from './components/LandingPage/Navbar';
import Hero from './components/LandingPage/Hero';
import Services from './components/LandingPage/Services';
import HorizontalTimelineTestimonials, { testimonials } from './components/LandingPage/Testimonials';
import ContactForm from './components/LandingPage/ContactForm';
import Footer from './components/LandingPage/Footer';
import AboutUs from './components/LandingPage/AboutUs';
import FAQ from './components/LandingPage/FAQ';
import Reserva from './components/Reservas/Reservas';
import JobApplicationForm from './components/JobApplication/JobApplicationForm';
import EmailVerification from './components/EmailVerification';
import ResetPassword from './components/ResetPassword';
import CookieConsent from './components/CookieConsent';
import WhatsAppButton from './components/WhatsAppButton';
import SEO, { localBusinessSchema, websiteSchema, breadcrumbSchema } from './components/SEO';
import { useSiteContent } from './context/SiteContentContext';

function App() {
  const { settings, testimonials: dbTestimonials } = useSiteContent();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentSection, setCurrentSection] = useState('hero');
  const [showJobModal, setShowJobModal] = useState(false);
  const sectionsRef = useRef({});
  const SITE_URL = 'https://starlimpiezas.es';

  // Configuración SEO por ruta
  const getSEOConfig = () => {
    const routesSEO = {
      '/': {
        title: settings.seo_title || 'Star Limpiezas | Servicios de Limpieza Profesionales en Girona y Costa Brava',
        description: settings.seo_description || 'Empresa de limpieza profesional en Girona y Costa Brava. Limpieza de hogares, Airbnb, comunidades, oficinas, restaurantes y servicios forestales.',
        url: SITE_URL
      },
      '/reservas': {
        title: 'Reservar Servicio de Limpieza | Star Limpiezas',
        description: 'Reserva fácilmente tu servicio de limpieza profesional en Girona y Costa Brava. Hogar, Airbnb, comunidad, oficina o restaurante. Atención por WhatsApp.',
        url: `${SITE_URL}/reservas`
      },
      '/verify-email': {
        title: 'Verificación de Email | Star Limpiezas',
        description: 'Verifica tu correo electrónico para activar tu cuenta y gestionar tus reservas de servicios de limpieza.',
        url: `${SITE_URL}/verify-email`,
        robots: 'noindex, nofollow'
      },
      '/reset-password': {
        title: 'Restablecer Contraseña | Star Limpiezas',
        description: 'Restablece tu contraseña de forma segura para acceder a tu cuenta y gestionar tus reservas de limpieza.',
        url: `${SITE_URL}/reset-password`,
        robots: 'noindex, nofollow'
      }
    };

    return routesSEO[location.pathname] || routesSEO['/'];
  };

  const seoConfig = getSEOConfig();

  // Función para scroll suave a una sección específica
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.offsetTop - navbarHeight;
      window.scrollTo({ top: elementPosition, behavior: 'smooth' });
    }
  };

  // Función para manejar navegación (scroll, route, o modal)
  const handleNavigation = (id) => {
    if (id.startsWith('/')) {
      navigate(id);
    } else if (id === 'job-modal') {
      setShowJobModal(true);
    } else {
      // Scroll to section
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => scrollToSection(id), 400);
      } else {
        scrollToSection(id);
      }
    }
  };

  // Detectar la sección actual al hacer scroll en la página principal
  useEffect(() => {
    if (location.pathname !== '/') return;

    const sectionIds = ['hero', 'services', 'aboutUs', 'faq', 'testimonials', 'contact'];

    const detectActiveSection = () => {
      const triggerY = window.scrollY + window.innerHeight * 0.35;
      let activeId = 'hero';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (triggerY >= top && triggerY < bottom) {
          activeId = id;
          break;
        }
      }

      setCurrentSection(activeId);
    };

    detectActiveSection();
    window.addEventListener('scroll', detectActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', detectActiveSection);
  }, [location.pathname]);

  // Combinar schemas
  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...localBusinessSchema,
        name: settings.company_name || localBusinessSchema.name,
        telephone: settings.phone || localBusinessSchema.telephone,
        email: settings.email || localBusinessSchema.email,
        review: (dbTestimonials.length > 0 ? dbTestimonials : testimonials).map(t => ({
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: t.author_name
          },
          reviewBody: t.text,
          reviewRating: {
            '@type': 'Rating',
            ratingValue: t.rating,
            bestRating: '5'
          }
        }))
      },
      // Solo incluimos websiteSchema en la home para el Site Name de Google
      ...(location.pathname === '/' ? [websiteSchema] : []),
      breadcrumbSchema([{ name: 'Inicio', url: SITE_URL }])
    ]
  };

  return (
    <div className="scroll-smooth">
      <SEO
        title={seoConfig.title}
        description={seoConfig.description}
        url={seoConfig.url}
        schema={combinedSchema}
      />

      <Navbar currentSection={currentSection} navigationHandler={handleNavigation} location={location} />
      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Hero />
              <Services />
              <AboutUs />
              <FAQ />
              <HorizontalTimelineTestimonials />
              <ContactForm onOpenJobModal={() => setShowJobModal(true)} />
            </main>
          }
        />
        <Route
          path="/reservas"
          element={<Reserva />}
        />
        <Route
          path="/verify-email"
          element={<EmailVerification />}
        />
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />
      </Routes>
      <Footer onNavigate={handleNavigation} />
      <CookieConsent />
      <WhatsAppButton />
      {showJobModal && (
        <JobApplicationForm onClose={() => setShowJobModal(false)} />
      )}
    </div>
  );
}

export default App;

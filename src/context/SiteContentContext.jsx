import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';

export const DEFAULT_SITE_SETTINGS = {
  company_name: 'Star Limpiezas',
  logo_url: '',
  hero_title: 'Star Limpiezas',
  hero_description:
    'Somos una empresa líder en limpieza profesional ubicada en Mont-ras, provincia de Girona. Especialistas en limpieza de hogares, propiedades Airbnb, comunidades de vecinos, oficinas, restaurantes y servicios forestales. Garantizamos calidad, eficiencia y confianza con más de 10 años de experiencia en este mercado.',
  hero_video_url: '',
  phone: '+34 643 513 174',
  whatsapp: '+34643513174',
  whatsapp_message: 'Hola, necesito información sobre sus servicios de limpieza.',
  email: 'info@starlimpiezas.com',
  address: 'Carrer del Carrilet, 14',
  city: 'Mont-ras',
  province: 'Girona',
  postal_code: '17253',
  country: 'España',
  google_maps_url:
    'https://www.google.com/maps/search/?api=1&query=Carrer+del+Carrilet+14+17253+Mont-ras+Girona+España',
  google_maps_embed_url:
    'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d742.3130216254883!2d3.1533424520107025!3d41.908939298115264!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNDHCsDU0JzMyLjIiTiAzwrAwOScxNC40IkU!5e0!3m2!1ses!2sco!4v1757478879723!5m2!1ses!2sco',
  facebook_url: 'https://www.facebook.com/starlimpiezas',
  instagram_url: 'https://www.instagram.com/starlimpiezas',
  schedule_weekdays: 'Lunes a Viernes: 8:00 - 20:00',
  schedule_saturday: 'Sábados: 9:00 - 14:00 (urgencias)',
  footer_description:
    'Servicios profesionales de limpieza en Girona. Tu tranquilidad es nuestra prioridad.',
  copyright_text: 'Star Limpiezas. Todos los derechos reservados.',
  about_badge: 'Sobre Nosotros',
  about_title: 'Comprometidos con la calidad y el buen servicio',
  about_who_title: 'Quiénes somos',
  about_who_text:
    'En Star Limpiezas somos una empresa líder en servicios de limpieza profesional en Girona y toda la Costa Brava. Con sede en Mont-ras, provincia de Girona, nuestro equipo de profesionales altamente cualificados trabaja con compromiso y eficiencia para ofrecer soluciones personalizadas adaptadas a cada cliente.\n\nCon más de 10 años de experiencia, nos hemos consolidado como la empresa de referencia en el Baix Empordà, Alt Empordà y toda la provincia. Nuestra trayectoria se basa en la confianza de hogares, comunidades, restaurantes, hoteles y propiedades Airbnb.\n\nOfrecemos limpieza de hogares, propiedades turísticas y Airbnb, comunidades, oficinas, restaurantes, cristales profesionales, garajes y servicios forestales especializados.',
  about_mission_title: 'Misión',
  about_mission_text:
    'Brindar servicios de limpieza y mantenimiento de alta calidad, garantizando espacios impecables, seguros y confortables. Soluciones personalizadas y productos respetuosos con el medio ambiente.',
  about_vision_title: 'Visión',
  about_vision_text:
    'Ser la empresa de limpieza de referencia, destacándonos por eficiencia, confianza y compromiso. Innovar y mejorar constantemente para seguir creciendo en el sector.',
  about_highlight_text:
    'Nuestra prioridad es la satisfacción del cliente, asegurando un servicio puntual, seguro y de calidad en cada intervención.',
  seo_title: 'Star Limpiezas | Servicios de Limpieza Profesionales en Girona y Costa Brava',
  seo_description:
    'Empresa de limpieza profesional en Girona y Costa Brava. Limpieza de hogares, Airbnb, comunidades, oficinas, restaurantes y servicios forestales. Presupuesto sin compromiso.',
};

const SiteContentContext = createContext({
  settings: DEFAULT_SITE_SETTINGS,
  services: [],
  values: [],
  faqs: [],
  testimonials: [],
  bankAccounts: [],
  loading: true,
  refreshSiteContent: async () => {},
});

export function SiteContentProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState([]);
  const [values, setValues] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSiteContent = useCallback(async () => {
    try {
      const [
        settingsRes,
        servicesRes,
        subservicesRes,
        valuesRes,
        faqsRes,
        testimonialsRes,
        banksRes,
      ] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('service_available')
          .select('*')
          .order('display_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('service_subservices')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('site_values')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('faqs')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('testimonials')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('bank_accounts')
          .select('*')
          .eq('is_active', true)
          .eq('show_on_web', true)
          .order('display_order', { ascending: true }),
      ]);

      if (settingsRes.data) {
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...settingsRes.data });
      }

      if (servicesRes.data) {
        const subservicesByService = {};
        (subservicesRes.data || []).forEach((sub) => {
          if (!subservicesByService[sub.service_id]) {
            subservicesByService[sub.service_id] = [];
          }
          subservicesByService[sub.service_id].push(sub);
        });

        const mergedServices = servicesRes.data
          .filter((s) => s.is_active !== false)
          .map((s) => ({
            ...s,
            subservices: subservicesByService[s.id] || [],
          }));
        setServices(mergedServices);
      }

      if (valuesRes.data) setValues(valuesRes.data);
      if (faqsRes.data) setFaqs(faqsRes.data);
      if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
      if (banksRes.data) setBankAccounts(banksRes.data);
    } catch (err) {
      console.error('Error loading site content from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSiteContent();
  }, [fetchSiteContent]);

  return (
    <SiteContentContext.Provider
      value={{
        settings,
        services,
        values,
        faqs,
        testimonials,
        bankAccounts,
        loading,
        refreshSiteContent: fetchSiteContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}

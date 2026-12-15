-- ============================================================================
-- STAR LIMPIEZAS - MIGRACIÓN CMS & PARAMETRIZACIÓN WEB
-- Ejecutar en Supabase SQL Editor
-- ============================================================================

-- 1. Función auxiliar para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Función auxiliar para verificar si el usuario autenticado es admin
-- Usa SECURITY INVOKER para respetar RLS; public.users permite lectura de perfil propio o admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    WHERE u.id = (select auth.uid())
      AND u.role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ============================================================================
-- 3. EXTENDER TABLA EXISTENTE: public.service_available
-- ============================================================================
ALTER TABLE public.service_available
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS tag text DEFAULT 'Servicio',
  ADD COLUMN IF NOT EXISTS color text DEFAULT '#17689d',
  ADD COLUMN IF NOT EXISTS gradient text DEFAULT 'linear-gradient(135deg, #17689d 0%, #0f4c75 100%)',
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS price_per_hour numeric(10,2),
  ADD COLUMN IF NOT EXISTS base_price numeric(10,2),
  ADD COLUMN IF NOT EXISTS price_unit text DEFAULT '€/hora',
  ADD COLUMN IF NOT EXISTS price_note text DEFAULT 'Presupuesto sin compromiso',
  ADD COLUMN IF NOT EXISTS modal_title text,
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_on_web boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamp with time zone DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_service_available_active_order
  ON public.service_available (is_active, show_on_web, display_order);

DROP TRIGGER IF EXISTS trg_service_available_updated_at ON public.service_available;
CREATE TRIGGER trg_service_available_updated_at
  BEFORE UPDATE ON public.service_available
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 4. NUEVA TABLA: public.service_subservices (unión 1:N con service_available)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.service_subservices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id bigint NOT NULL REFERENCES public.service_available(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  image_url text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  price numeric(10,2),
  price_unit text DEFAULT '€/hora',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_subservices_service_id
  ON public.service_subservices (service_id, is_active, display_order);

DROP TRIGGER IF EXISTS trg_service_subservices_updated_at ON public.service_subservices;
CREATE TRIGGER trg_service_subservices_updated_at
  BEFORE UPDATE ON public.service_subservices
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. NUEVA TABLA: public.site_settings (configuración general, Hero, About, Contacto)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name text NOT NULL DEFAULT 'Star Limpiezas',
  logo_url text,
  -- Hero
  hero_title text NOT NULL DEFAULT 'Star Limpiezas',
  hero_description text NOT NULL DEFAULT 'Somos una empresa líder en limpieza profesional ubicada en Mont-ras, provincia de Girona. Especialistas en limpieza de hogares, propiedades Airbnb, comunidades de vecinos, oficinas, restaurantes y servicios forestales. Garantizamos calidad, eficiencia y confianza con más de 10 años de experiencia en este mercado.',
  hero_video_url text,
  -- Contacto y Ubicación
  phone text NOT NULL DEFAULT '+34 643 513 174',
  whatsapp text NOT NULL DEFAULT '+34643513174',
  whatsapp_message text NOT NULL DEFAULT 'Hola, necesito información sobre sus servicios de limpieza.',
  email text NOT NULL DEFAULT 'info@starlimpiezas.com',
  address text NOT NULL DEFAULT 'Carrer del Carrilet, 14',
  city text NOT NULL DEFAULT 'Mont-ras',
  province text NOT NULL DEFAULT 'Girona',
  postal_code text NOT NULL DEFAULT '17253',
  country text NOT NULL DEFAULT 'España',
  google_maps_url text DEFAULT 'https://www.google.com/maps/search/?api=1&query=Carrer+del+Carrilet+14+17253+Mont-ras+Girona+España',
  google_maps_embed_url text DEFAULT 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d742.3130216254883!2d3.1533424520107025!3d41.908939298115264!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNDHCsDU0JzMyLjIiTiAzwrAwOScxNC40IkU!5e0!3m2!1ses!2sco!4v1757478879723!5m2!1ses!2sco',
  -- Redes y Horarios
  facebook_url text DEFAULT 'https://www.facebook.com/starlimpiezas',
  instagram_url text DEFAULT 'https://www.instagram.com/starlimpiezas',
  schedule_weekdays text DEFAULT 'Lunes a Viernes: 8:00 - 20:00',
  schedule_saturday text DEFAULT 'Sábados: 9:00 - 14:00 (urgencias)',
  -- Footer
  footer_description text DEFAULT 'Servicios profesionales de limpieza en Girona. Tu tranquilidad es nuestra prioridad.',
  copyright_text text DEFAULT 'Star Limpiezas. Todos los derechos reservados.',
  -- Sobre Nosotros (AboutUs)
  about_badge text NOT NULL DEFAULT 'Sobre Nosotros',
  about_title text NOT NULL DEFAULT 'Comprometidos con la calidad y el buen servicio',
  about_who_title text NOT NULL DEFAULT 'Quiénes somos',
  about_who_text text NOT NULL DEFAULT E'En Star Limpiezas somos una empresa líder en servicios de limpieza profesional en Girona y toda la Costa Brava. Con sede en Mont-ras, provincia de Girona, nuestro equipo de profesionales altamente cualificados trabaja con compromiso y eficiencia para ofrecer soluciones personalizadas adaptadas a cada cliente.\n\nCon más de 10 años de experiencia, nos hemos consolidado como la empresa de referencia en el Baix Empordà, Alt Empordà y toda la provincia. Nuestra trayectoria se basa en la confianza de hogares, comunidades, restaurantes, hoteles y propiedades Airbnb.\n\nOfrecemos limpieza de hogares, propiedades turísticas y Airbnb, comunidades, oficinas, restaurantes, cristales profesionales, garajes y servicios forestales especializados.',
  about_mission_title text NOT NULL DEFAULT 'Misión',
  about_mission_text text NOT NULL DEFAULT 'Brindar servicios de limpieza y mantenimiento de alta calidad, garantizando espacios impecables, seguros y confortables. Soluciones personalizadas y productos respetuosos con el medio ambiente.',
  about_vision_title text NOT NULL DEFAULT 'Visión',
  about_vision_text text NOT NULL DEFAULT 'Ser la empresa de limpieza de referencia, destacándonos por eficiencia, confianza y compromiso. Innovar y mejorar constantemente para seguir creciendo en el sector.',
  about_highlight_text text NOT NULL DEFAULT 'Nuestra prioridad es la satisfacción del cliente, asegurando un servicio puntual, seguro y de calidad en cada intervención.',
  -- SEO
  seo_title text DEFAULT 'Star Limpiezas | Servicios de Limpieza Profesionales en Girona y Costa Brava',
  seo_description text DEFAULT 'Empresa de limpieza profesional en Girona y Costa Brava. Limpieza de hogares, Airbnb, comunidades, oficinas, restaurantes y servicios forestales. Presupuesto sin compromiso.',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 6. NUEVA TABLA: public.site_values (valores corporativos en Sobre Nosotros)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  color text NOT NULL DEFAULT '#17689d',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_values_active_order
  ON public.site_values (is_active, display_order);

DROP TRIGGER IF EXISTS trg_site_values_updated_at ON public.site_values;
CREATE TRIGGER trg_site_values_updated_at
  BEFORE UPDATE ON public.site_values
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 7. NUEVA TABLA: public.bank_accounts (cuentas bancarias para pagos/transferencias)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name text NOT NULL,
  account_holder text NOT NULL,
  iban text NOT NULL,
  swift_bic text,
  concept_hint text,
  is_active boolean NOT NULL DEFAULT true,
  show_on_web boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_active_order
  ON public.bank_accounts (is_active, show_on_web, display_order);

DROP TRIGGER IF EXISTS trg_bank_accounts_updated_at ON public.bank_accounts;
CREATE TRIGGER trg_bank_accounts_updated_at
  BEFORE UPDATE ON public.bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 8. NUEVA TABLA: public.faqs (preguntas frecuentes editables)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_faqs_active_order
  ON public.faqs (is_active, display_order);

DROP TRIGGER IF EXISTS trg_faqs_updated_at ON public.faqs;
CREATE TRIGGER trg_faqs_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 9. NUEVA TABLA: public.testimonials (testimonios editables)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  text text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  review_date date NOT NULL DEFAULT CURRENT_DATE,
  is_owner_response boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_active_order
  ON public.testimonials (is_active, display_order);

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 10. SEGURIDAD RLS Y PERMISOS (Data API)
-- ============================================================================

-- Grants de tabla
GRANT SELECT ON TABLE
  public.service_available,
  public.service_subservices,
  public.site_settings,
  public.site_values,
  public.faqs,
  public.testimonials,
  public.bank_accounts
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.service_available,
  public.service_subservices,
  public.site_settings,
  public.site_values,
  public.faqs,
  public.testimonials,
  public.bank_accounts
TO authenticated;

-- Habilitar RLS en todas las tablas CMS
ALTER TABLE public.service_available ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_subservices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública + escritura solo admin
-- service_available
DROP POLICY IF EXISTS "Public read service_available" ON public.service_available;
CREATE POLICY "Public read service_available" ON public.service_available
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage service_available" ON public.service_available;
CREATE POLICY "Admin manage service_available" ON public.service_available
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- service_subservices
DROP POLICY IF EXISTS "Public read service_subservices" ON public.service_subservices;
CREATE POLICY "Public read service_subservices" ON public.service_subservices
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage service_subservices" ON public.service_subservices;
CREATE POLICY "Admin manage service_subservices" ON public.service_subservices
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings
DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage site_settings" ON public.site_settings;
CREATE POLICY "Admin manage site_settings" ON public.site_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_values
DROP POLICY IF EXISTS "Public read site_values" ON public.site_values;
CREATE POLICY "Public read site_values" ON public.site_values
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage site_values" ON public.site_values;
CREATE POLICY "Admin manage site_values" ON public.site_values
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- bank_accounts (solo cuentas visibles en web para anon, o todas para admin)
DROP POLICY IF EXISTS "Public read visible bank_accounts" ON public.bank_accounts;
CREATE POLICY "Public read visible bank_accounts" ON public.bank_accounts
  FOR SELECT TO anon, authenticated
  USING ((is_active = true AND show_on_web = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage bank_accounts" ON public.bank_accounts;
CREATE POLICY "Admin manage bank_accounts" ON public.bank_accounts
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- faqs
DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage faqs" ON public.faqs;
CREATE POLICY "Admin manage faqs" ON public.faqs
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- testimonials
DROP POLICY IF EXISTS "Public read testimonials" ON public.testimonials;
CREATE POLICY "Public read testimonials" ON public.testimonials
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage testimonials" ON public.testimonials;
CREATE POLICY "Admin manage testimonials" ON public.testimonials
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 11. STORAGE BUCKET PARA IMÁGENES WEB (site-media)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-media', 'site-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read site-media" ON storage.objects;
CREATE POLICY "Public read site-media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'site-media');

DROP POLICY IF EXISTS "Admin upload site-media" ON storage.objects;
CREATE POLICY "Admin upload site-media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update site-media" ON storage.objects;
CREATE POLICY "Admin update site-media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'site-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'site-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete site-media" ON storage.objects;
CREATE POLICY "Admin delete site-media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'site-media' AND public.is_admin());

-- ============================================================================
-- 12. DATOS INICIALES (SEED)
-- ============================================================================

-- Configuración general (fila única id = 1)
INSERT INTO public.site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Valores de "Sobre Nosotros"
INSERT INTO public.site_values (title, description, color, display_order)
SELECT v.title, v.description, v.color, v.display_order
FROM (VALUES
  ('Responsabilidad y Transparencia', 'Somos una empresa responsable y transparente, tanto con nuestros clientes como con nuestros trabajadores.', '#17689d', 1),
  ('Calidad', 'Garantizamos resultados impecables con los mejores productos y técnicas.', '#17689d', 2),
  ('Rapidez y Eficiencia', 'Nos diferenciamos en la rapidez, acompañada de una formación continua de nuestros trabajadores, provocando que nuestro cliente pague menos horas de servicio, obteniendo una limpieza impecable e incluso mejor que la de la competencia.', '#17689d', 3),
  ('Cuidado de Trabajadores', 'Creemos y defendemos la ideología de cuidar a nuestros trabajadores, sus derechos y la igualdad. Según la investigación de Oxford, los trabajadores alegres son un 13% más productivos.', '#17689d', 4)
) AS v(title, description, color, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.site_values);

-- Preguntas frecuentes iniciales
INSERT INTO public.faqs (question, answer, display_order)
SELECT f.question, f.answer, f.display_order
FROM (VALUES
  ('¿Qué servicios de limpieza ofrecen?', 'Star Limpiezas ofrece servicios de limpieza profesional en toda la provincia de Girona y sus alrededores: limpieza de hogares y casas particulares, limpieza de propiedades Airbnb y turísticas, limpieza de comunidades de vecinos, limpieza de oficinas y locales comerciales, limpieza de restaurantes y establecimientos de hostelería, limpieza profesional de cristales, limpieza de garajes comunitarios y privados, y servicios de mantenimiento forestal.', 1),
  ('¿En qué zonas de Girona trabajan?', 'Prestamos servicios en toda la provincia de Girona y sus alrededores. Nuestra sede está en Mont-ras, Baix Empordà, y cubrimos las comarcas del Gironès, Baix Empordà, Alt Empordà, Selva, Pla de l''Estany, La Garrotxa y toda la Costa Brava.', 2),
  ('¿Cuánto cuesta un servicio de limpieza?', 'Los precios varían según el tipo de servicio, metros cuadrados, estado del espacio y frecuencia. Ofrecemos presupuestos personalizados sin compromiso. Aceptamos efectivo y transferencia bancaria.', 3),
  ('¿Ofrecen limpieza de propiedades Airbnb?', 'Sí, somos especialistas en limpieza de Airbnb y propiedades turísticas en toda Girona. Nuestro servicio incluye limpieza completa entre huéspedes, reposición de amenities, lavandería profesional, entrega de llaves y check-in.', 4),
  ('¿Realizan poda de árboles y mantenimiento forestal?', 'Sí, ofrecemos servicios forestales profesionales en toda la provincia de Girona: mantenimiento de terrenos con técnicas sostenibles, poda técnica de árboles y prevención de incendios forestales.', 5),
  ('¿Hacen limpieza de restaurantes y hostelería?', 'Sí, ofrecemos limpieza completa para restaurantes y establecimientos de hostelería: cocinas profesionales, desengrase de campanas extractoras, salones y cumplimiento de normativas sanitarias.', 6),
  ('¿Prestan servicios de limpieza de comunidades?', 'Sí, prestamos servicios de limpieza para comunidades de vecinos: zonas comunes (escaleras, pasillos, ascensores), mantenimiento de instalaciones, garajes comunitarios y supervisión de calidad.', 7),
  ('¿Cómo puedo solicitar un presupuesto?', 'Puedes solicitar tu presupuesto llamándonos, escribiéndonos por WhatsApp, solicitando presupuesto online en nuestra web o enviándonos un email. Te responderemos en menos de 24 horas.', 8)
) AS f(question, answer, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs);

-- Testimonios iniciales
INSERT INTO public.testimonials (author_name, text, rating, review_date, display_order)
SELECT t.author_name, t.text, t.rating, t.review_date::date, t.display_order
FROM (VALUES
  ('Carmen Fraile', 'Star limpiezas es una empresa seria. Los empleados nos dejan siempre un apartamento impecable; tanto es así, que la valoración de nuestros huéspedes es siempre un 10/ excelente.', 5, '2025-08-15', 1),
  ('Serena Washburn', 'David y su equipo nos hizo una limpieza general de la casa, de los sofás y el garaje - un 10 todo! Eficiencia, nivel de limpieza y amabilidad, todo genial! Muy recomendados!', 5, '2025-07-20', 2),
  ('Jade.S', 'Excelente servicio! Tengo perros y gatos y el sofá me quedó como nuevo. Muy profesionales en su trabajo, todo hecho impecable.', 5, '2025-02-15', 3),
  ('Lisse Ramírez', 'Grandes profesionales! Un servicio de 5 estrellas, los contratamos para limpiar nuestra casa y también nos ayudaron con otras dudas muy amablemente!', 5, '2023-01-10', 4),
  ('fincas turismopals', 'Hemos contratado sus servicios en varias ocasiones, siempre han sido puntuales, profesionales y con un trato muy personal, siempre pendientes de todos los detalles.', 5, '2024-02-15', 5),
  ('Esteve Sandoval Alavedra', 'Perfecto trato y mejor atención, una limpieza en mi piso y terraza perfecta en todos los aspectos.', 5, '2025-01-15', 6)
) AS t(author_name, text, rating, review_date, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.testimonials);

-- Servicios por defecto (solo si service_available está vacía)
INSERT INTO public.service_available (name, description, tag, color, gradient, price_unit, display_order, is_active, show_on_web)
SELECT s.name, s.description, s.tag, s.color, s.gradient, s.price_unit, s.display_order, true, true
FROM (VALUES
  ('Limpieza de casas', 'Ofrecemos servicios integrales de limpieza para hogares, incluyendo limpieza a fondo, general y de mantenimiento. Utilizamos tecnología avanzada y productos eco-friendly para garantizar un ambiente saludable y brillante.', 'Hogar', '#64748b', 'linear-gradient(135deg, #64748b 0%, #475569 100%)', '€/hora', 1),
  ('Turismo & Airbnb', 'Especializados en limpieza entre huéspedes para propiedades de turismo y Airbnb. Incluye entrega de llaves, cambios turísticos, servicio de lavandería profesional y compras a domicilio.', 'Turismo', '#8b5cf6', 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', '€/servicio', 2),
  ('Servicios Forestales', 'Servicios forestales que incluyen mantenimiento ecológico, poda de árboles y prevención de incendios. Utilizamos equipo especializado para preservar el medio ambiente.', 'Ecológico', '#059669', 'linear-gradient(135deg, #059669 0%, #047857 100%)', 'A consultar', 3),
  ('Limpiezas de Cristales', 'Limpieza profesional de cristales utilizando técnicas nanotecnológicas avanzadas para eliminar manchas y residuos de manera efectiva. Garantizamos resultados impecables y duraderos.', 'Profesional', '#0284c7', 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', '€/hora', 4),
  ('Limpiezas de Garajes', 'Siempre disponibles para una limpieza impecable de garajes comunitarios y privados. Incluye eliminación profunda de polvo, grasa y residuos para mantener tu garaje en perfectas condiciones.', 'Comunidad', '#dc2626', 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', 'A consultar', 5),
  ('Limpieza de Restaurantes', 'El brillo no solo está en el plato. Ofrecemos limpieza especializada para restaurantes, incluyendo cocinas, salones, equipos de ventilación y desengrase de campanas.', 'Hostelería', '#ea580c', 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)', '€/hora', 6),
  ('Comunidades', 'No limpie, solo llámenos. Servicios de limpieza para comunidades de vecinos, incluyendo zonas comunes, mantenimiento de instalaciones y supervisión de calidad.', 'Residencial', '#7c2d12', 'linear-gradient(135deg, #92400e 0%, #78350f 100%)', '€/mes', 7)
) AS s(name, description, tag, color, gradient, price_unit, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.service_available);

-- ============================================================================
-- 13. CORRECCIÓN FUNCIÓN RPC get_service_discount (bigint vs text)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_service_discount(
    p_user_id uuid,
    p_service_type text
)
RETURNS decimal(5,2)
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v_service_id bigint;
    completed_services integer;
    applicable_discount decimal(5,2) := 0;
BEGIN
    IF p_service_type ~ '^\d+$' THEN
        v_service_id := p_service_type::bigint;
    ELSE
        SELECT id INTO v_service_id
        FROM public.service_available
        WHERE name = p_service_type
        LIMIT 1;
    END IF;

    IF v_service_id IS NULL THEN
        RETURN 0;
    END IF;

    SELECT COUNT(*) INTO completed_services
    FROM public.user_services
    WHERE user_id = p_user_id
      AND service_name = v_service_id
      AND status = 'completed';

    SELECT COALESCE(MAX(discount_percentage), 0) INTO applicable_discount
    FROM public.service_discount_config
    WHERE service_type = v_service_id
      AND COALESCE(active, true) = true
      AND services_required <= completed_services;

    RETURN applicable_discount;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_service_discount(uuid, text) TO authenticated;


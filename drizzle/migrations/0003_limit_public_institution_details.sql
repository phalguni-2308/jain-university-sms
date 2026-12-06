CREATE VIEW public.institution_public WITH (security_invoker = false) AS
SELECT id, name, address, email, website, about, logo_path
FROM public.institution_settings
WHERE id = 1;

GRANT SELECT ON public.institution_public TO anon, authenticated;
GRANT SELECT ON public.institution_public TO service_role;

REVOKE SELECT ON TABLE public.institution_settings FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.institution_settings TO authenticated;
GRANT ALL ON TABLE public.institution_settings TO service_role;

DROP POLICY "Institution information is public" ON public.institution_settings;
CREATE POLICY "Admins can view institution information" ON public.institution_settings
  FOR SELECT TO authenticated
  USING ((SELECT public.current_user_is_admin()));
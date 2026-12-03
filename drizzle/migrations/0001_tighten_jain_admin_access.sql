CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = (SELECT auth.uid())
      AND role = 'admin'::public.app_role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.current_user_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.assign_admin_from_allowlist() FROM PUBLIC, anon, authenticated, service_role;

CREATE POLICY "Service role manages admin invitations" ON public.admin_email_allowlist
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY "Admins can update institution information" ON public.institution_settings;
DROP POLICY "Admins can create institution information" ON public.institution_settings;
DROP POLICY "Admins can delete institution information" ON public.institution_settings;
CREATE POLICY "Admins can update institution information" ON public.institution_settings
  FOR UPDATE TO authenticated
  USING ((select public.current_user_is_admin()))
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can create institution information" ON public.institution_settings
  FOR INSERT TO authenticated
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can delete institution information" ON public.institution_settings
  FOR DELETE TO authenticated
  USING ((select public.current_user_is_admin()));

DROP POLICY "Admins can view students" ON public.students;
DROP POLICY "Admins can add students" ON public.students;
DROP POLICY "Admins can edit students" ON public.students;
DROP POLICY "Admins can delete students" ON public.students;
CREATE POLICY "Admins can view students" ON public.students
  FOR SELECT TO authenticated
  USING ((select public.current_user_is_admin()));
CREATE POLICY "Admins can add students" ON public.students
  FOR INSERT TO authenticated
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can edit students" ON public.students
  FOR UPDATE TO authenticated
  USING ((select public.current_user_is_admin()))
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can delete students" ON public.students
  FOR DELETE TO authenticated
  USING ((select public.current_user_is_admin()));

DROP POLICY "Admins can view student documents" ON public.student_documents;
DROP POLICY "Admins can add student documents" ON public.student_documents;
DROP POLICY "Admins can edit student documents" ON public.student_documents;
DROP POLICY "Admins can delete student documents" ON public.student_documents;
CREATE POLICY "Admins can view student documents" ON public.student_documents
  FOR SELECT TO authenticated
  USING ((select public.current_user_is_admin()));
CREATE POLICY "Admins can add student documents" ON public.student_documents
  FOR INSERT TO authenticated
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can edit student documents" ON public.student_documents
  FOR UPDATE TO authenticated
  USING ((select public.current_user_is_admin()))
  WITH CHECK ((select public.current_user_is_admin()));
CREATE POLICY "Admins can delete student documents" ON public.student_documents
  FOR DELETE TO authenticated
  USING ((select public.current_user_is_admin()));

DROP POLICY "Admins manage student record files" ON storage.objects;
CREATE POLICY "Admins manage student record files" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'student-records'
    AND (select public.current_user_is_admin())
  )
  WITH CHECK (
    bucket_id = 'student-records'
    AND (select public.current_user_is_admin())
  );
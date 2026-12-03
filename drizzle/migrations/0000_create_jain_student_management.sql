CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own role" ON public.user_roles
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.admin_email_allowlist (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_email_allowlist_lower_email CHECK (email = lower(email) AND length(email) <= 255)
);
REVOKE ALL ON TABLE public.admin_email_allowlist FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.admin_email_allowlist TO service_role;
ALTER TABLE public.admin_email_allowlist ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.assign_admin_from_allowlist()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  invited_email text;
BEGIN
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;

  DELETE FROM public.admin_email_allowlist
  WHERE email = lower(NEW.email)
  RETURNING email INTO invited_email;

  IF invited_email IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER assign_admin_from_allowlist_after_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.assign_admin_from_allowlist();

CREATE TABLE public.institution_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 160),
  address text NOT NULL CHECK (length(btrim(address)) BETWEEN 1 AND 300),
  phone text NOT NULL CHECK (length(btrim(phone)) BETWEEN 3 AND 40),
  email text NOT NULL CHECK (length(btrim(email)) BETWEEN 3 AND 255),
  website text NOT NULL CHECK (length(btrim(website)) BETWEEN 8 AND 255),
  about text NOT NULL CHECK (length(btrim(about)) BETWEEN 1 AND 2000),
  logo_path text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.institution_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.institution_settings TO authenticated;
GRANT ALL ON public.institution_settings TO service_role;
ALTER TABLE public.institution_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Institution information is public" ON public.institution_settings
  FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "Admins can update institution information" ON public.institution_settings
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can create institution information" ON public.institution_settings
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can delete institution information" ON public.institution_settings
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

INSERT INTO public.institution_settings (id, name, address, phone, email, website, about, logo_path)
VALUES (
  1,
  'JAIN (Deemed-to-be University)',
  '#44/4, District Fund Road, Jayanagar 9th Block, Bengaluru, Karnataka 560069',
  '+91 80 6927 9444',
  'admissions@jainuniversity.ac.in',
  'https://www.jainuniversity.ac.in/',
  'JAIN (Deemed-to-be University) brings together learning, research, enterprise and creative thought in Bengaluru.',
  NULL
);

CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id smallint NOT NULL DEFAULT 1 REFERENCES public.institution_settings(id) ON DELETE RESTRICT,
  student_id text NOT NULL UNIQUE CHECK (student_id ~ '^[A-Za-z0-9][A-Za-z0-9/-]{0,31}$'),
  full_name text NOT NULL CHECK (length(btrim(full_name)) BETWEEN 1 AND 150),
  course text NOT NULL CHECK (length(btrim(course)) BETWEEN 1 AND 160),
  semester text NOT NULL CHECK (length(btrim(semester)) BETWEEN 1 AND 40),
  batch text NOT NULL CHECK (length(btrim(batch)) BETWEEN 1 AND 40),
  admission_date date NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'graduated')),
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view students" ON public.students
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can add students" ON public.students
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can edit students" ON public.students
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can delete students" ON public.students
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE INDEX students_institution_id_idx ON public.students (institution_id);
CREATE INDEX students_created_at_idx ON public.students (created_at DESC);

CREATE TABLE public.student_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  object_path text NOT NULL UNIQUE,
  file_name text NOT NULL CHECK (length(btrim(file_name)) BETWEEN 1 AND 255),
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_documents TO authenticated;
GRANT ALL ON public.student_documents TO service_role;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view student documents" ON public.student_documents
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can add student documents" ON public.student_documents
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can edit student documents" ON public.student_documents
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can delete student documents" ON public.student_documents
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE INDEX student_documents_student_id_idx ON public.student_documents (student_id);

CREATE POLICY "Admins manage student record files" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'student-records'
    AND (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  )
  WITH CHECK (
    bucket_id = 'student-records'
    AND (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );
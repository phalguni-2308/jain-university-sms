CREATE OR REPLACE FUNCTION public.search_students(
  p_query text DEFAULT '',
  p_page integer DEFAULT 0,
  p_page_size integer DEFAULT 20
)
RETURNS TABLE (
  id uuid,
  student_id text,
  full_name text,
  course text,
  semester text,
  batch text,
  admission_date date,
  status text,
  photo_path text,
  created_at timestamptz,
  total_count bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    s.id,
    s.student_id,
    s.full_name,
    s.course,
    s.semester,
    s.batch,
    s.admission_date,
    s.status,
    s.photo_path,
    s.created_at,
    count(*) OVER () AS total_count
  FROM public.students AS s
  WHERE length(coalesce(p_query, '')) <= 80
    AND (
      nullif(btrim(coalesce(p_query, '')), '') IS NULL
      OR s.student_id ILIKE '%' || replace(replace(replace(btrim(p_query), E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%' ESCAPE E'\\'
      OR s.full_name ILIKE '%' || replace(replace(replace(btrim(p_query), E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%' ESCAPE E'\\'
    )
  ORDER BY s.created_at DESC
  LIMIT least(greatest(coalesce(p_page_size, 20), 1), 50)
  OFFSET least(greatest(coalesce(p_page, 0), 0), 1000) * least(greatest(coalesce(p_page_size, 20), 1), 50);
$$;
REVOKE ALL ON FUNCTION public.search_students(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_students(text, integer, integer) TO authenticated, service_role;
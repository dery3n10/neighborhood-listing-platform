BEGIN;

GRANT SELECT (id, name, website_url, is_active)
ON TABLE public.sponsors TO anon, authenticated;

CREATE POLICY "Visitors can read active sponsors"
ON public.sponsors
FOR SELECT
TO anon, authenticated
USING (is_active = true);

COMMIT;
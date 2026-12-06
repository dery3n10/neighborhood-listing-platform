BEGIN;

GRANT SELECT (
  id, title, address_line, city, state, zip_code,
  price, bedrooms, bathrooms, square_feet, amenities,
  approval_status, created_at
)
ON TABLE public.properties TO anon, authenticated;

CREATE POLICY "Visitors can read approved properties"
ON public.properties
FOR SELECT
TO anon, authenticated
USING (approval_status = 'approved');

COMMIT;

BEGIN;

GRANT UPDATE (
  title, address_line, city, state, zip_code,
  price, bedrooms, bathrooms, square_feet, amenities
)
ON TABLE public.properties TO authenticated;

CREATE POLICY "Owners can read their own properties"
ON public.properties
FOR SELECT
TO authenticated
USING (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can edit their own unapproved properties"
ON public.properties
FOR UPDATE
TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  AND approval_status IN ('pending', 'rejected')
)
WITH CHECK (
  owner_id = (SELECT auth.uid())
  AND approval_status IN ('pending', 'rejected')
);

COMMIT;
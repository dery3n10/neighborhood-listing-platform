BEGIN;

REVOKE ALL ON TABLE public.profiles, public.properties, public.sponsors,
  public.property_sponsors, public.inquiries FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.properties, public.sponsors, public.property_sponsors
  TO anon, authenticated;
GRANT SELECT (id, role) ON public.profiles TO authenticated;
GRANT SELECT ON public.inquiries TO authenticated;

GRANT INSERT (address, price, bedrooms, bathrooms, square_feet, owner_id)
  ON public.properties TO authenticated;
GRANT UPDATE (address, price, bedrooms, bathrooms, square_feet)
  ON public.properties TO authenticated;
GRANT DELETE ON public.properties TO authenticated;

GRANT INSERT (property_id, inquirer_email, message)
  ON public.inquiries TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.profiles, public.properties, public.sponsors,
     public.property_sponsors, public.inquiries TO service_role;

CREATE POLICY profiles_read_self ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY properties_read_approved ON public.properties
  FOR SELECT TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY properties_read_own ON public.properties
  FOR SELECT TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY properties_insert_own_draft ON public.properties
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND status = 'draft'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY properties_update_own_unapproved ON public.properties
  FOR UPDATE TO authenticated
  USING (
    owner_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  )
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')
  );

CREATE POLICY properties_delete_own ON public.properties
  FOR DELETE TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY sponsors_read_active ON public.sponsors
  FOR SELECT TO anon, authenticated
  USING (active_status);

CREATE POLICY property_sponsors_read_public ON public.property_sponsors
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_sponsors.property_id AND p.status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.sponsors s
      WHERE s.id = property_sponsors.sponsor_id AND s.active_status
    )
  );

CREATE POLICY inquiries_insert_for_approved_property ON public.inquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.status = 'approved'
    )
  );

CREATE POLICY inquiries_read_by_property_owner ON public.inquiries
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.owner_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

COMMIT;

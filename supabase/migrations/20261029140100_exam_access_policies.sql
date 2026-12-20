BEGIN;

GRANT USAGE ON SCHEMA midterm_exam TO anon, authenticated, service_role;

REVOKE ALL ON TABLE midterm_exam.profiles, midterm_exam.properties, midterm_exam.sponsors,
  midterm_exam.property_sponsors, midterm_exam.inquiries FROM PUBLIC, anon, authenticated;

GRANT SELECT ON midterm_exam.properties, midterm_exam.sponsors, midterm_exam.property_sponsors
  TO anon, authenticated;
GRANT SELECT (id, role) ON midterm_exam.profiles TO authenticated;
GRANT SELECT ON midterm_exam.inquiries TO authenticated;

GRANT INSERT (address, price, bedrooms, bathrooms, square_feet, owner_id)
  ON midterm_exam.properties TO authenticated;
GRANT UPDATE (address, price, bedrooms, bathrooms, square_feet)
  ON midterm_exam.properties TO authenticated;
GRANT DELETE ON midterm_exam.properties TO authenticated;

GRANT INSERT (property_id, inquirer_email, message)
  ON midterm_exam.inquiries TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON midterm_exam.profiles, midterm_exam.properties, midterm_exam.sponsors,
     midterm_exam.property_sponsors, midterm_exam.inquiries TO service_role;

CREATE POLICY profiles_read_self ON midterm_exam.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY properties_read_approved ON midterm_exam.properties
  FOR SELECT TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY properties_read_own ON midterm_exam.properties
  FOR SELECT TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM midterm_exam.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY properties_insert_own_draft ON midterm_exam.properties
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND status = 'draft'
    AND EXISTS (
      SELECT 1 FROM midterm_exam.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY properties_update_own_unapproved ON midterm_exam.properties
  FOR UPDATE TO authenticated
  USING (
    owner_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')
    AND EXISTS (
      SELECT 1 FROM midterm_exam.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  )
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')
  );

CREATE POLICY properties_delete_own ON midterm_exam.properties
  FOR DELETE TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM midterm_exam.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

CREATE POLICY sponsors_read_active ON midterm_exam.sponsors
  FOR SELECT TO anon, authenticated
  USING (active_status);

CREATE POLICY property_sponsors_read_public ON midterm_exam.property_sponsors
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM midterm_exam.properties p
      WHERE p.id = property_sponsors.property_id AND p.status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM midterm_exam.sponsors s
      WHERE s.id = property_sponsors.sponsor_id AND s.active_status
    )
  );

CREATE POLICY inquiries_insert_for_approved_property ON midterm_exam.inquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM midterm_exam.properties p
      WHERE p.id = inquiries.property_id AND p.status = 'approved'
    )
  );

CREATE POLICY inquiries_read_by_property_owner ON midterm_exam.inquiries
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM midterm_exam.properties p
      WHERE p.id = inquiries.property_id AND p.owner_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM midterm_exam.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'property_owner'
    )
  );

COMMIT;

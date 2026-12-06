DO $$
DECLARE
  test_owner_id uuid;
BEGIN
  SELECT id INTO test_owner_id
  FROM auth.users
  WHERE email = 'owner-a@example.com';

  IF test_owner_id IS NULL THEN
    RAISE EXCEPTION 'Create owner-a@example.com in Supabase Auth before running this seed.';
  END IF;

  INSERT INTO public.profiles (id, display_name)
  VALUES (test_owner_id, 'Lab 5 Test Owner')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.properties (
    id, owner_id, title, address_line, city, state, zip_code,
    price, bedrooms, bathrooms, square_feet, amenities, approval_status
  )
  VALUES
    ('10000000-0000-4000-8000-000000000001', test_owner_id,
     'Demo Garden Cottage', '100 Example Lane', 'San Diego', 'CA', '92109',
     850000, 3, 2, 1500, ARRAY['AIR_CONDITIONING'], 'approved'),
    ('10000000-0000-4000-8000-000000000002', test_owner_id,
     'Demo Pending Listing', '200 Example Lane', 'San Diego', 'CA', '92109',
     750000, 2, 1, 1100, ARRAY['CENTRAL_HEATING'], 'pending')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.sponsors (id, name, website_url, is_active)
  VALUES ('20000000-0000-4000-8000-000000000001',
          'Demo Neighborhood Sponsor', 'https://example.com', true)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.sponsors (id, name, website_url, is_active)
  VALUES ('20000000-0000-4000-8000-000000000002',
          'Demo Inactive Sponsor', 'https://example.com', false)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.property_sponsors (property_id, sponsor_id)
  VALUES ('10000000-0000-4000-8000-000000000001',
          '20000000-0000-4000-8000-000000000001')
  ON CONFLICT (property_id, sponsor_id) DO NOTHING;

  INSERT INTO public.inquiries (id, property_id, sender_name, sender_email, message)
  VALUES ('30000000-0000-4000-8000-000000000001',
          '10000000-0000-4000-8000-000000000001',
          'Demo Visitor', 'visitor@example.com',
          'Is this sample listing available for a demo tour?')
  ON CONFLICT (id) DO NOTHING;
END;
$$;

BEGIN;

-- Requires the Lab 5 seed. Property addresses and distances are test fixtures.
INSERT INTO public.properties (
  id, owner_id, title, address_line, city, state, zip_code,
  price, bedrooms, bathrooms, square_feet, approval_status
)
SELECT
  ('61000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  (SELECT owner_id FROM public.properties
   WHERE id = '10000000-0000-4000-8000-000000000001'),
  title, n || ' Example Way', 'Demo City', 'CA', zip,
  500000, 2, 1, 1000, 'approved'
FROM (VALUES
  (1, 'Demo Audit Property', '90032'),
  (2, 'Demo Exact ZIP Property', '90031'),
  (3, 'Demo Fallback Property', '94103')
) AS demo(n, title, zip)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sponsors (id, name, website_url, is_active)
SELECT
  ('62000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  name, 'https://example.com', active
FROM (VALUES
  (1, 'Sponsor A', true),
  (2, 'Sponsor B', true),
  (3, 'Sponsor C', true),
  (4, 'Sponsor D', true),
  (5, 'Demo Inactive Sponsor E', false),
  (6, 'Demo Expired Sponsor F', true)
) AS demo(n, name, active)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sponsor_campaigns (
  id, sponsor_id, status, tier, placement, service_zip,
  start_date, end_date, impressions_count
)
SELECT
  ('63000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  ('62000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  status, tier, 'property_detail', zip,
  CURRENT_DATE - 30,
  CASE WHEN n = 6 THEN CURRENT_DATE - 1 ELSE CURRENT_DATE + 30 END,
  impressions
FROM (VALUES
  (1, 'APPROVED', 'Silver',   '90031', 120),
  (2, 'APPROVED', 'Gold',     '90033', 45),
  (3, 'APPROVED', 'Gold',     '90030', 90),
  (4, 'PENDING',  'Platinum', '90034', 10),
  (5, 'APPROVED', 'Platinum', '90032', 0),
  (6, 'APPROVED', 'Platinum', '90032', 0)
) AS demo(n, status, tier, zip, impressions)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sponsor_campaign_zip_coverage (
  campaign_id, zip_code, distance_miles
)
SELECT
  ('63000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  '90032', distance
FROM (VALUES (1, 0.4), (2, 1.2), (3, 0.8), (4, 0.2)) AS demo(n, distance)
ON CONFLICT (campaign_id, zip_code) DO NOTHING;

COMMIT;
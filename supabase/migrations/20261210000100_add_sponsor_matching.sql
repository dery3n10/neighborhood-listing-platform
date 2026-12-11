BEGIN;

CREATE TABLE public.sponsor_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  tier text NOT NULL CHECK (tier IN ('Silver', 'Gold', 'Platinum')),
  placement text NOT NULL CHECK (btrim(placement) <> ''),
  service_zip text NOT NULL CHECK (service_zip ~ '^[0-9]{5}$'),
  start_date date NOT NULL,
  end_date date NOT NULL,
  impressions_count integer NOT NULL DEFAULT 0 CHECK (impressions_count >= 0),
  CHECK (start_date <= end_date)
);

CREATE TABLE public.sponsor_campaign_zip_coverage (
  campaign_id uuid NOT NULL
    REFERENCES public.sponsor_campaigns(id) ON DELETE CASCADE,
  zip_code text NOT NULL CHECK (zip_code ~ '^[0-9]{5}$'),
  distance_miles numeric(6, 3) NOT NULL
    CHECK (distance_miles > 0 AND distance_miles < 1000),
  PRIMARY KEY (campaign_id, zip_code)
);

ALTER TABLE public.sponsor_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsor_campaign_zip_coverage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.sponsor_campaigns,
  public.sponsor_campaign_zip_coverage
FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.get_eligible_sponsors(
  p_property_id uuid,
  p_placement text
)
RETURNS TABLE (
  campaign_id uuid,
  sponsor_id uuid,
  sponsor_name text,
  tier text,
  distance_miles numeric,
  impressions_count integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    c.id,
    s.id,
    s.name,
    c.tier,
    CASE WHEN p.zip_code = c.service_zip THEN 0::numeric
         ELSE z.distance_miles END,
    c.impressions_count
  FROM public.properties AS p
  JOIN public.sponsor_campaigns AS c ON c.placement = p_placement
  JOIN public.sponsors AS s ON s.id = c.sponsor_id
  LEFT JOIN public.sponsor_campaign_zip_coverage AS z
    ON z.campaign_id = c.id AND z.zip_code = p.zip_code
  WHERE p.id = p_property_id
    AND p.approval_status = 'approved'
    -- Administrative eligibility
    AND c.status = 'APPROVED'
    AND s.is_active = true
    -- Both campaign dates are inclusive
    AND CURRENT_DATE BETWEEN c.start_date AND c.end_date
    -- Exact ZIP or documented coverage within 10 miles
    AND (p.zip_code = c.service_zip OR z.distance_miles <= 10);
$$;

REVOKE ALL ON FUNCTION public.get_eligible_sponsors(uuid, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_eligible_sponsors(uuid, text)
TO anon, authenticated;

COMMIT;

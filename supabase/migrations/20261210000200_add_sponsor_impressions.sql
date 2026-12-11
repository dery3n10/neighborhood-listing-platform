BEGIN;

CREATE TABLE public.sponsor_impressions (
  event_id uuid PRIMARY KEY,
  campaign_id uuid NOT NULL
    REFERENCES public.sponsor_campaigns(id) ON DELETE CASCADE,
  sponsor_id uuid NOT NULL
    REFERENCES public.sponsors(id) ON DELETE CASCADE,
  placement text NOT NULL CHECK (placement = 'property_detail'),
  property_zip_prefix text NOT NULL CHECK (property_zip_prefix ~ '^[0-9]{3}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sponsor_impressions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.sponsor_impressions
FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.record_sponsor_impression(
  p_event_id uuid,
  p_property_id uuid,
  p_campaign_id uuid
)
RETURNS boolean
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH recorded AS (
    INSERT INTO public.sponsor_impressions (
      event_id, campaign_id, sponsor_id, placement, property_zip_prefix
    )
    SELECT
      p_event_id, eligible.campaign_id, eligible.sponsor_id,
      'property_detail', left(p.zip_code, 3)
    FROM public.get_eligible_sponsors(p_property_id, 'property_detail') AS eligible
    JOIN public.properties AS p ON p.id = p_property_id
    WHERE eligible.campaign_id = p_campaign_id
      AND p_event_id IS NOT NULL
    ON CONFLICT (event_id) DO NOTHING
    RETURNING campaign_id
  ),
  counted AS (
    UPDATE public.sponsor_campaigns AS c
    SET impressions_count = c.impressions_count + 1
    FROM recorded AS r
    WHERE c.id = r.campaign_id
    RETURNING c.id
  )
  SELECT EXISTS (SELECT 1 FROM counted);
$$;

REVOKE ALL ON FUNCTION public.record_sponsor_impression(uuid, uuid, uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.record_sponsor_impression(uuid, uuid, uuid)
TO anon, authenticated;

COMMIT;

const TIER_RANK = {
  Platinum: 3,
  Gold: 2,
  Silver: 1,
} as const;

export const SPONSOR_RADIUS_MILES = 10;

export type SponsorCandidate = {
  campaign_id: string;
  sponsor_id: string;
  sponsor_name: string;
  tier: keyof typeof TIER_RANK;
  distance_miles: number;
  impressions_count: number;
};

type SponsorContext = {
  maxDistanceMiles: number;
};

function compareId(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function selectSponsor(
  context: SponsorContext,
  candidates: readonly SponsorCandidate[],
): SponsorCandidate | null {
  const withinRadius = candidates.filter(
    ({ distance_miles }) =>
      Number.isFinite(distance_miles) &&
      distance_miles >= 0 &&
      distance_miles <= context.maxDistanceMiles,
  );

  withinRadius.sort(
    (a, b) =>
      TIER_RANK[b.tier] - TIER_RANK[a.tier] ||
      a.distance_miles - b.distance_miles ||
      a.impressions_count - b.impressions_count ||
      compareId(a.sponsor_id, b.sponsor_id) ||
      compareId(a.campaign_id, b.campaign_id),
  );

  return withinRadius[0] ?? null;
}

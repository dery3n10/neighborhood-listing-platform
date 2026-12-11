import { describe, expect, it } from "vitest";
import {
  selectSponsor,
  SPONSOR_RADIUS_MILES,
  type SponsorCandidate,
} from "../src/lib/select-sponsor";

const context = { maxDistanceMiles: SPONSOR_RADIUS_MILES };

function candidate(
  id: string,
  tier: SponsorCandidate["tier"],
  distance: number,
  impressions: number,
): SponsorCandidate {
  return {
    campaign_id: `campaign-${id}`,
    sponsor_id: id,
    sponsor_name: `Sponsor ${id}`,
    tier,
    distance_miles: distance,
    impressions_count: impressions,
  };
}

describe("sponsor selection", () => {
  it("selects Sponsor C from the eligible ZIP 90032 audit candidates", () => {
    const a = candidate("A", "Silver", 0.4, 120);
    const b = candidate("B", "Gold", 1.2, 45);
    const c = candidate("C", "Gold", 0.8, 90);

    expect(selectSponsor(context, [a, b, c])).toEqual(c);
  });

  it("prefers an exact ZIP over a nearby match at the same tier", () => {
    const exact = candidate("A", "Gold", 0, 100);
    const nearby = candidate("B", "Gold", 1, 10);

    expect(selectSponsor(context, [nearby, exact])).toEqual(exact);
  });

  it("accepts a nearby candidate exactly 10 miles away", () => {
    const nearby = candidate("A", "Gold", 10, 0);

    expect(selectSponsor(context, [nearby])).toEqual(nearby);
  });

  it("prefers fewer impressions when tier and distance tie", () => {
    const a = candidate("A", "Gold", 1, 90);
    const b = candidate("B", "Gold", 1, 45);

    expect(selectSponsor(context, [a, b])).toEqual(b);
  });

  it("breaks remaining ties by sponsor ID regardless of input order", () => {
    const a = candidate("A", "Gold", 1, 45);
    const b = candidate("B", "Gold", 1, 45);

    expect(selectSponsor(context, [a, b])).toEqual(a);
    expect(selectSponsor(context, [b, a])).toEqual(a);
  });

  it("returns null when all candidates are outside the radius", () => {
    expect(selectSponsor(context, [candidate("A", "Gold", 10.01, 0)]))
      .toBeNull();
  });

  it("returns null when there are no eligible candidates", () => {
    expect(selectSponsor(context, [])).toBeNull();
  });
});
it("breaks a tie between campaigns for the same sponsor by campaign ID", () => {
  const sponsor = candidate("A", "Gold", 0, 100);
  const earlier = { ...sponsor, campaign_id: "campaign-108" };
  const later = { ...sponsor, campaign_id: "campaign-205" };

  expect(selectSponsor(context, [later, earlier])).toEqual(earlier);
  expect(selectSponsor(context, [earlier, later])).toEqual(earlier);
});
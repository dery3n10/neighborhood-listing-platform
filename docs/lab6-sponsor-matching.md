# Lab 6 — Sponsor matching

The exact SQL query is `public.get_eligible_sponsors` in
`supabase/migrations/20261210000100_add_sponsor_matching.sql`. It checks
campaign approval, sponsor activity, placement, inclusive campaign dates,
and an exact ZIP or coverage within 10 miles. It uses the property's ZIP,
not visitor identity.

## Database verification

I ran the query as `anon` in the replay project using fictional fixtures
from `supabase/seed_lab6.sql`.

| Scenario | Eligible candidates |
| --- | --- |
| ZIP 90031 | Sponsor A (exact ZIP, 0 miles) |
| ZIP 90032 | Sponsor A (0.4 mi), Sponsor B (1.2 mi), Sponsor C (0.8 mi) |
| ZIP 94103 | None |
| Wrong placement | None |

## ZIP 90032 selection trace

1. Filter before ranking. Sponsor D was Pending, so it was not returned,
   even though it was Platinum. The inactive and expired demo sponsors
   were also excluded.
2. Rank by tier: Gold sponsors B and C outrank Silver sponsor A.
3. Rank by distance: C wins because 0.8 miles is closer than 1.2 miles.
   B's lower impression count does not change the result because distance
   comes first.
4. If tier and distance tie, prefer fewer impressions, then sort by sponsor
   ID and finally campaign ID for a consistent result.

`npm test -- tests/select-sponsor.test.ts` passed all 7 tests. The selector
returns `null` when no candidate qualifies; the fallback UI is not built yet.

## Session 2 — UI, redirects, and impressions

I verified three property pages in the replay project: ZIP 90032 showed
Sponsor C, ZIP 90031 showed Sponsor A, and ZIP 94103 showed Neighborhood
resources with no sponsor card.

The JSX is in `src/components/PropertySponsorCard.tsx`. The card displays
“Sponsored Partner” beside the sponsor name. The link uses `aria-labelledby`
to put that disclosure before the link text in its accessible name.

On the local app, Sponsor C's redirect returned `302` with
`Location: https://example.com/`. Pending Sponsor D returned `404` with
`{"error":"Sponsor is not eligible."}` and no redirect.

The URL unit tests accepted `https://example.com/sponsors` and rejected
`http://example.com`, a raw IP address, and a malformed URL. The validator
returns this error object, which the route sends as the `422` response body
for an invalid stored destination:

```json
{"code":"INVALID_SPONSOR_URL","message":"Sponsor destination must be a valid HTTPS website."}
```

The replay database showed two Sponsor C impressions with placement
`property_detail` and ZIP prefix `900`. The impression table stores the
sponsor, placement, timestamp, and ZIP prefix, not the visitor's IP address
or account identity.

`npm run lint` passed, and `npm test` passed all 17 tests.
## Query performance

For the fictional ZIP 90032 property, `EXPLAIN (ANALYZE, BUFFERS)`
reported 1.270 ms planning time and 4.093 ms execution time. The plan
used existing primary-key indexes for the property, sponsor, and ZIP
coverage lookups, and scanned the six campaign rows. I did not add an
index based on this small dataset.

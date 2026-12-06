# Lab 5 — Database access tests

**Date:** December 5, 2026

**Method:** Supabase SQL Editor using the **Run as** selector. All records and accounts used in these tests were fictional.

| Role or test account | Test | Observed result |
| --- | --- | --- |
| `anon` (signed-out visitor) | Read property listings | Returned Demo Garden Cottage (`approved`). Demo Pending Listing did not appear. |
| `anon` (signed-out visitor) | Read sponsors | Returned Demo Neighborhood Sponsor (`true`). Demo Inactive Sponsor did not appear. |
| Owner A (`authenticated`) | Read their own listings | Returned both their approved and pending listings. |
| Owner A (`authenticated`) | Update their pending listing | Returned 1 row. The test set the title to its existing value. |
| Owner A (`authenticated`) | Update their approved listing | Returned 0 rows. |
| Owner B (`authenticated`, non-owner) | Update Owner A’s pending listing | Confirmed the selected account was Owner B and returned `rows_updated = 0`. |
| `postgres` (dashboard administrator) | Verify that the test records existed | Returned both listings and both sponsors, including the pending listing and inactive sponsor. |

The administrator checks confirmed that the hidden records existed. The signed-out results showed that those records were filtered out, not missing from the database.

The table above records the initial SQL Editor tests. The sections below document the local HTTP API tests and the separate SQL check for `service_role`.

## Local API authorization checks

The homepage displayed Demo Garden Cottage from Supabase. An anonymous `GET /api/properties` returned that approved listing and did not return Demo Pending Listing.

| Request | Authentication | Observed result |
| --- | --- | --- |
| PATCH pending listing (`…0002`) | No access token | `401` — Sign in to edit a property. |
| PATCH Owner A’s pending listing (`…0002`) | Signed in as Owner B | `403` — This property cannot be edited by this account. |
| PATCH Owner A’s pending listing (`…0002`) | Signed in as Owner A | `200` — Returned the pending listing. |
| PATCH Owner A’s approved listing (`…0001`) | Signed in as Owner A | `403` — This property cannot be edited by this account. |

Each PATCH sent the listing’s existing title so the demo title would not change. Authenticated requests used a Supabase user access token in the `Authorization` header. No passwords or tokens were recorded.

A successful list request can return an empty array (`[]`) when no rows are visible. For PATCH, the route returns `403` when a signed-in user cannot update the requested row. A request with no sign-in token gets `401` before the route tries to update anything.

## Service role check

The permission query reported that `service_role` can use the `public` schema and bypasses row-level security (RLS), but lacks `SELECT` and `UPDATE` privileges on `public.properties.title`.

To verify the read denial, I ran `SET LOCAL ROLE service_role` in a read-only SQL Editor transaction and then ran `SELECT title FROM public.properties LIMIT 1;`. PostgreSQL returned `42501: permission denied for table properties`. The read was denied because the role lacked the required privilege, not because of an RLS policy.

This was a database-role test, not an HTTP test. No service key was used, no update was attempted, and no permissions were changed.

## Database authorization matrix

| Role or test account | Allowed | Denied or restricted | Evidence |
| --- | --- | --- | --- |
| Anonymous visitor (`anon`) | Read approved properties and active sponsors. | Cannot see pending properties or inactive sponsors; cannot edit listings. | SQL Editor showed the approved property and active sponsor only. Unauthenticated PATCH returned `401`. |
| Owner A (`authenticated`) | Read their own listings, including pending listings. Edit their own pending or rejected listings. | Cannot edit their own approved listing through the API. | SQL Editor showed their pending listing. PATCH on their pending listing returned `200`; PATCH on their approved listing returned `403`. The rejected case was not tested. |
| Owner B (`authenticated`, not the owner) | Read public approved properties and active sponsors under the same public policies. | Cannot edit Owner A’s pending listing. | Signed in as Owner B and sent PATCH for Owner A’s pending listing. The API returned `403`. |
| `service_role` | Can use the `public` schema and is not subject to RLS filters. | Has no `SELECT` or `UPDATE` privilege on `properties.title` in this project. | The permission query showed both privileges were absent. A direct SQL read as `service_role` returned `42501`. No write or HTTP test was run. |

### Policy definitions

- `properties`, public read: `SELECT` for `anon` and `authenticated` with `USING (approval_status = 'approved')`.
- `properties`, owner read: `SELECT` for `authenticated` with `USING (owner_id = (SELECT auth.uid()))`.
- `properties`, owner update: `UPDATE` for `authenticated`. The migration uses `owner_id = (SELECT auth.uid()) AND approval_status IN ('pending', 'rejected')` in both `USING` and `WITH CHECK`. The live policy lookup confirmed that the update policy exists.
- `sponsors`, public read: `SELECT` for `anon` and `authenticated` with `USING (is_active = true)`.

## Reproducing the two HTTP denials

Both requests targeted Owner A’s pending listing on the local app and sent
its existing title, `Demo Pending Listing`.

### Signed-out visitor: 401

Run without an `Authorization` header:

```bash
curl -i -X PATCH 'http://localhost:3000/api/properties/10000000-0000-4000-8000-000000000002' -H 'Content-Type: application/json' -d '{"title":"Demo Pending Listing"}'
```

Observed: `401 Unauthorized` — `{"error":"Sign in to edit a property."}`

### Owner B, signed in but not the owner: 403

The local test signed in as `owner-b@example.com` and used the access token
from that Supabase session. This is the request portion of the test;
`data.session.access_token` refers to the token in memory, not a saved value.

```js
const response = await fetch(
  "http://localhost:3000/api/properties/10000000-0000-4000-8000-000000000002",
  {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title: "Demo Pending Listing" }),
  },
);
```

Observed: `403 Forbidden` — `{"error":"This property cannot be edited by this account."}`

## Database column permission check

I checked the live `UPDATE` privileges on `public.properties` for the
`authenticated` role. `has_column_privilege` returned `true` for `title`
and `price`, and `false` for `approval_status` and `owner_id`. The database
therefore blocks signed-in users from changing the approval status or
owner through direct table updates. This check did not modify any data.

## Clean migration replay

I used a separate Supabase project and confirmed that it had zero Lab 5
tables before starting. I ran the four saved migrations in filename order
through the SQL Editor, created the fictional `owner-a@example.com` Auth
user, and ran the saved `supabase/seed.sql`.

The replay created all five tables with RLS enabled. The seed produced
1 profile, 2 properties, 2 sponsors, 1 property-sponsor link, and
1 inquiry.

A read test as `anon` returned only Demo Garden Cottage and Demo
Neighborhood Sponsor. The pending listing and inactive sponsor did not
appear. The original Supabase project and the app’s database settings
were left unchanged during the replay.
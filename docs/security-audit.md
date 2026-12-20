# Midterm Row-Level Security Audit

**Execution status:** Both migrations ran successfully in the isolated
`midterm_exam` schema in the Supabase replay project. The database catalog
showed RLS enabled on all five exam tables.

| Role | Operation | Expected result | Actual result |
| --- | --- | --- | --- |
| Anonymous | Read an approved listing | Allowed | PASS — Approved listing returned. |
| Anonymous | Read a draft listing | No draft row returned | PASS — No draft row returned. |
| Owner A | Update their own draft listing | One row updated | PASS — 1 row updated. |
| Owner A | Update Owner B's listing | Zero rows updated | PASS — 0 rows updated. |
| Owner A | Update their own approved listing | Zero rows updated | PASS — 0 rows updated. |
| Inquirer | Submit a valid inquiry | Allowed | PASS — 1 inquiry inserted as anon. |
| Inquirer | Read existing inquiries | Denied | PASS — 0 inquiries visible to the signed-in non-owner. |
| Property owner | Read inquiries for their own listing | Allowed | PASS — 1 inquiry visible to the owner. |
| Administrator | Read and write across all five tables using elevated server execution | Allowed | PASS — service_role wrote and read back 1 row in each table in the SQL audit. |

## Local API checks

| Request to POST /api/properties | Verified result |
| --- | --- |
| Valid listing fields plus an extra status field | HTTP 400. Structured validation details identified status as an unrecognized key. |
| Malformed JSON body | HTTP 400. The response reported Invalid JSON and included structured details. |
| Valid listing payload without a session | HTTP 401. The response asked the caller to sign in. |

The six existing Lab 3 data-contract tests also passed with npm test.
Database-backed GET returned the approved test listing and omitted the draft.
An authenticated POST returned HTTP 201, saved the listing as a draft, and
returned an owner ID matching the signed-in user. Role-specific database
results are recorded in the matrix above.

## Sponsor and inquiry verification

- An anonymous database query for the approved test listing returned the active
  gold sponsor and omitted the inactive bronze sponsor.
- Local POST /api/inquiries returned HTTP 201 with {"submitted":true}.
- The local /exam-listings page showed the approved listing, the active sponsor,
  and the inquiry form. Submitting the form cleared the fields and showed
  "Your inquiry was sent."
- The hosted GET /api/properties returned the approved exam listing and omitted
  the drafts after the exam branch was connected to Supabase.

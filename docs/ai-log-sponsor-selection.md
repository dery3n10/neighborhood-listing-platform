# Lab 6 — AI review log

## Gemini

I asked Gemini to review the sponsor-matching rules and suggest three
missing tests, focusing on the campaign end date, ties between campaigns
for the same sponsor, and other boundary cases.

I used its same-sponsor tie suggestion. I added a test that reverses the
two candidates and still selects the lower campaign ID. All 8 selector
tests passed. I did not switch the query to timestamp comparisons:
the existing query uses `CURRENT_DATE` with inclusive date bounds.
The 10-mile boundary was already covered in the selector tests;
the exact campaign end date was not separately tested.

## ChatGPT Edu

I used ChatGPT to review the URL validation evidence against the audit
requirements. It pointed out that an otherwise eligible sponsor can
have a missing `website_url`.

I added a `null` input test and checked that it returned the same
`INVALID_SPONSOR_URL` error as other invalid inputs. All 5 URL tests
passed. I kept this as a unit test and did not change a stored website
just to exercise the case.

The full suite passed 19 tests. The two added cases are in
`tests/select-sponsor.test.ts` and `tests/sponsor-destination.test.ts`.

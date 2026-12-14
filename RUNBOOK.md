# Neighborhood Listing Platform — Operations Runbook

This runbook adapts the assignment guide to my existing Next.js app on
Vercel with Supabase. It documents the release and recovery process for
this project without requiring Docker or a separate cloud server.

## 1. Where to find the app

- GitHub repository: https://github.com/dery3n10/neighborhood-listing-platform
- Staging: Open the Vercel deployment attached to the release-readiness PR.
  The instructor’s share link is provided separately in Canvas.
- Listings endpoint: Open `/api/properties` on the same preview domain.
  A working app should return a successful response with approved listings.
- Database: Use the Supabase dashboard for the project configured for that
  Vercel environment. Do not commit credentials or protected preview links.

## 2. Verify and release an update

1. Open a GitHub PR and wait for Release Readiness CI to pass. It runs lint,
   the existing unit tests, the production build, and the Playwright
   accessibility and keyboard tests.
2. Open the Vercel preview and confirm the homepage loads, a property card
   appears, and the Favorite button works.
3. If a check fails, fix it on the branch and verify the new run before merging.
4. For a real release, get approval, merge into the branch configured for
   Vercel production, then verify the production app. For this assignment,
   the preview was used and no production release was performed.

## 3. Recover from a bad deployment

1. Check Vercel logs and Supabase project status. Identify whether the problem
   is in the app deployment or the database.
2. If an app release caused the problem, identify the previous working
   production deployment in Vercel. An authorized maintainer can use
   Instant Rollback if that deployment is eligible for rollback.
3. Verify that the homepage and `/api/properties` work again. Record which
   deployment was restored and open a PR to fix the problem.
4. If Supabase is paused, restore the project from its dashboard and
   recheck the listings. An app rollback does not restore database data.

## 4. Database backups and verification scope

Check the Supabase project’s backup options before making database changes.
Keep any exports private, outside the GitHub repo. For a data recovery
incident, verify the backup in a separate test project before considering
a production restore.

The CI and preview checks were performed for this assignment. Production
rollback and backup restoration were documented, not performed. See
[EVIDENCE.md](EVIDENCE.md) for the separate localhost outage and retry drill.

References: [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
and [Supabase backups](https://supabase.com/docs/guides/platform/backups).
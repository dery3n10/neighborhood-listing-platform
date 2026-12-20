# Midterm Requirements and Traceability

**Feature:** Sponsor-Backed Property Listing & Inquiry Subsystem

## Story 1 — Property owner submits a draft

**Estimate:** Medium

As a registered property owner, I want to submit listing drafts so that
prospective buyers can review them once administrative staff approve them.

- **Given** an authenticated property owner with a valid listing payload
- **When** the owner submits it to `POST /api/properties`
- **Then** the API returns `201 Created` and saves a listing with `status = 'draft'`
  and `owner_id` equal to the authenticated user's `auth.uid()`.

## Story 2 — Public visitor views listings and submits an inquiry

**Estimate:** Large

As a prospective neighborhood resident, I want to view approved properties
and their active sponsors by tier and submit an inquiry so that I can ask
about a property without seeing other people's inquiries.

- **Given** approved and draft listings exist and sponsor associations include
  active and inactive sponsors
- **When** an anonymous visitor browses listings
- **Then** the visitor sees only approved listings, with only active sponsors
  shown alongside them and those sponsors identified by tier.

- **Given** an anonymous visitor has a valid email and inquiry message for an
  approved property
- **When** the visitor submits the inquiry and attempts to read past inquiries
- **Then** the new inquiry is saved and no prior inquiry records are returned.

## Story 3 — Platform administrator audits records

**Estimate:** Large

As a platform administrator, I want to read and correct records across the
subsystem so that I can conduct compliance audits.

- **Given** elevated execution in a trusted server context
- **When** an administrator audits records or applies a valid correction
- **Then** the administrator can read and write across the five subsystem
  tables, including listings and inquiries outside any one owner's scope.

- **Given** a regular property owner is signed in
- **When** they attempt an administrative change to another owner's listing
- **Then** the change is denied and the listing remains unchanged.

## Traceability

| Story | Database migration | Planned server path and verification |
| --- | --- | --- |
| Story 1 | [Exam migration](../supabase/migrations/20261029140000_exam_schema_persistence.sql) | [Properties route](../src/app/api/properties/route.ts), `POST`. Verify draft status and authenticated ownership. |
| Story 2 | [Exam migration](../supabase/migrations/20261029140000_exam_schema_persistence.sql) | [Properties route](../src/app/api/properties/route.ts), `GET`, for approved listings. [Inquiries route](../src/app/api/inquiries/route.ts), `POST`, for inquiry submission. Verify active sponsor visibility and denied inquiry reads. |
| Story 3 | [Exam migration](../supabase/migrations/20261029140000_exam_schema_persistence.sql) | [Server client](../src/lib/supabaseServer.ts) for elevated execution. Verify administrator access and non-admin denial in the [security audit](security-audit.md). |

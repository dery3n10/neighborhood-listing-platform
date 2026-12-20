# Midterm Row-Level Security Audit

**Execution status:** Pending. The exam migration has been committed and
still needs to be applied to an isolated Supabase database.

| Role | Operation | Expected result | Actual result |
| --- | --- | --- | --- |
| Anonymous | Read an approved listing | Allowed | Pending |
| Anonymous | Read a draft listing | No draft row returned | Pending |
| Owner A | Update their own draft listing | One row updated | Pending |
| Owner A | Update Owner B's listing | Zero rows updated | Pending |
| Owner A | Update their own approved listing | Zero rows updated | Pending |
| Inquirer | Submit a valid inquiry | Allowed | Pending |
| Inquirer | Read existing inquiries | Denied | Pending |
| Property owner | Read inquiries for their own listing | Allowed | Pending |
| Administrator | Read and write across all five tables using elevated server execution | Allowed | Pending |

## Local API checks

| Request to POST /api/properties | Verified result |
| --- | --- |
| Valid listing fields plus an extra status field | HTTP 400. Structured validation details identified status as an unrecognized key. |
| Malformed JSON body | HTTP 400. The response reported Invalid JSON and included structured details. |
| Valid listing payload without a session | HTTP 401. The response asked the caller to sign in. |

The six existing Lab 3 data-contract tests also passed with npm test.
Database-backed reads, authenticated draft creation, and row-level security
tests are still pending.

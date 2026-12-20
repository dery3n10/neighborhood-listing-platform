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

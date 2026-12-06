# Lab 5 — Database design

| Table | Primary key | Relationships |
| --- | --- | --- |
| `profiles` | `id` | `id` references `auth.users.id`. An Auth user can have at most one profile. |
| `properties` | `id` | `owner_id` references `profiles.id`. Every property has one owner; an owner can have multiple properties. |
| `sponsors` | `id` | Stores each sponsor once. A sponsor can be linked to multiple properties. |
| `property_sponsors` | `property_id`, `sponsor_id` | Links properties and sponsors in a many-to-many relationship. The combined primary key prevents duplicate links. |
| `inquiries` | `id` | `property_id` references `properties.id`. Every inquiry belongs to one property. `sender_profile_id` optionally references `profiles.id`, so an inquiry can be stored without a sender account. |

The schema and access rules are in `supabase/migrations/`. The fictional
demo records are in `supabase/seed.sql`. See `docs/security-audit.md`
for the authorization tests and clean replay results.
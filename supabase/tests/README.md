# Database security tests

Runs the real migration against a plain local Postgres with a tiny stand-in for
Supabase's `auth` schema, then checks Row Level Security from three viewpoints:
the owner, another signed-in user, and an anonymous visitor.

```bash
psql -f supabase/tests/00_local_stub.sql            # creates database "cad"
psql -d cad -f supabase/migrations/0001_init.sql
psql -d cad -f supabase/tests/01_rls_test.sql
```

Expected: user B sees 0 of user A's rows and its update/delete affect 0 rows,
anon gets "permission denied", stale saves return -1, and deleting an account
cascades to its data.

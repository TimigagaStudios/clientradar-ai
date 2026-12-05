# Disposable local owner-desk test fixture

Never run this fixture against production, Supabase, a real or restored customer database. The commands assume PostgreSQL 17, PostgREST 16, Node and npm dependencies, and an unprivileged local account. They create test roles with BYPASSRLS and a fake service-role connection, so use a **fresh disposable cluster only**.

1. Initialize a new empty local cluster, bind PostgreSQL to loopback port 55438, then create roles `anon`, `authenticated`, `service_role BYPASSRLS`, `web_anon BYPASSRLS` and grant `service_role` to `web_anon`. These are test-only roles.
2. Apply `supabase/migrations/011_owner_workspace_desk.sql` to that empty local cluster. Set PostgREST `db-schemas = "public"`, `db-anon-role = "web_anon"` and bind port 55433 to `127.0.0.1` only.
3. Run `DESK_TEST_POSTGREST_URL=http://127.0.0.1:55433 node tests/owner-desk-postgrest.test.mjs` once on the fresh fixture. Then run `psql ... -v ON_ERROR_STOP=1 -f tests/owner-desk-db-security.sql` and `psql ... -v ON_ERROR_STOP=1 -f tests/owner-desk-atomicity.sql` using the same local cluster. Substitute only your local socket/port; never use a real server URL.
4. Stop both processes and remove the disposable cluster. These tests use mocked identity and do not verify a real Supabase project or client isolation.

`node tests/workspace-desk-browser-check.mjs` optionally uses `playwright` and Chromium installed separately. It mocks all data and does not run a production build.

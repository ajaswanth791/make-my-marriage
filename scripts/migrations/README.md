# Database migrations

Add reviewed, versioned migrations here as schema changes are introduced. Record each
migration ID, checksum, and application time in the global `schema_migrations` collection.
Use expand/contract changes, verify backups and test rollback or forward recovery on
an isolated database. Run migrations explicitly and never during API startup.

`001-manager-auth-indexes` adds the unique manager and email indexes, session
and refresh token indexes, and expiry indexes for auth records and login
counters. Run `pnpm --filter @mmm/api auth:migrate` before creating the manager.
The command records the index definition checksum and can be rerun.

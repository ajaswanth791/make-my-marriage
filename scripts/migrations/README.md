# Database migrations

Add reviewed, versioned migrations here as schema changes are introduced. Record each
migration ID, checksum, and application time in the global `schema_migrations` collection.
Use expand/contract changes, verify backups and test rollback or forward recovery on
an isolated database. Run migrations explicitly and never during API startup.

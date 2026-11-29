# `Backend/prisma/`

Prisma schema and migration history for the B.H.U.M.I. PostgreSQL database.

## Files

| Path | Purpose |
|---|---|
| `schema.prisma` | Single source of truth for all tables/enums |
| `migrations/` | Generated SQL migration history (created on first migration) |

## Migration ownership — READ BEFORE RUNNING ANYTHING

Per `project_docs/Rules.md` §6.3, **only the Database Lead (Bhoomi)** or the Team Lead
runs migrations. Everyone else runs `prisma generate` only.

```bash
# ✅ SAFE for every developer, every time
npx prisma generate
npx prisma validate
npx prisma format

# ⛔ DATABASE LEAD ONLY
npx prisma migrate dev --name <phase_name>

# ☠️ NEVER — destroys the shared Neon database (Rules.md §6.1)
npx prisma migrate reset
npx prisma db push --force-reset
npm install prisma@latest
```

## Migration names by phase

| Phase | Migration name |
|---|---|
| 0 | `phase0_core_boilerplate` |
| 1 | `phase1_auth_rbac` |
| 2 | `phase2_documents_crypto` |
| 3 | `phase3_citizen_appointments` |
| 4 | `phase4_registrar_verification` |
| 5 | `phase5_royalty_payments` |
| 6 | `phase6_blockchain_anchoring` |

Phase 7 requires no migration.

## Prisma version pin

`prisma` and `@prisma/client` are pinned to **6.19.3** (`package.json`).
`prisma@latest` currently resolves to an 8.x release candidate — installing it would violate
`Rules.md` §4 and §6.1. Do not upgrade without explicit approval.

## Additive-only rule

Each phase may only **add** models, enums, or optional (`?`) fields. Never rename, retype, or drop
a column that an earlier phase created. If a change appears to require a destructive migration,
that is a mandatory stop condition (`Rules.md` §11).

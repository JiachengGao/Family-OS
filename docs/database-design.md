# Family OS Database Design

This document defines the database direction only. No business tables are implemented in the initial foundation.

## Tenant boundary

Households are the primary tenant boundary. Household-owned records must carry `household_id` or reference an object that deterministically resolves to one. Membership must be established separately with server-enforced authorization.

No table containing household data should be readable or writable without RLS allowing the requesting authenticated user to prove household membership.

## Core entities planned

Future migrations may define:

- `households`
- `household_members`
- `profiles`
- `calendar_events`
- `tasks`
- `transactions`
- `bills`
- `assets`
- `maintenance_records`
- `documents`
- `document_metadata`
- `ai_conversations`
- `ai_messages`

Exact schemas, indexes, and constraints will be reviewed and implemented only in a later approved database phase.

## Required common fields

Household-owned tables should use explicit, auditable fields where appropriate:

- `id`
- `household_id`
- `created_at`
- `updated_at`
- `created_by`
- `updated_by`

Soft deletion or retention fields may be introduced only when required by module behavior.

## Relationships and integrity

- Foreign keys should protect entity relationships.
- Deletes should use explicit policies such as restricted, cascade, or archival behavior after review.
- Household identifiers must remain consistent across parent and child records.
- Unique constraints should avoid accidental duplicate memberships and household-scoped records.

## Indexing

Indexes should follow actual query plans and common filters, including `household_id` and household-scoped status/date lookups. RLS policy conditions should be supported by appropriate indexes.

## Migrations

Database changes require versioned SQL migrations, local review, and an explicit rollback or forward-recovery strategy. Production secrets and data are never committed.

## Out of scope for first task

The initial work does not create business tables, seed production data, or establish fake household records.

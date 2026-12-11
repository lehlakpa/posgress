
## 1. Data Protection
- Treat all existing database records as READ-ONLY by default.
- Never add, edit, update, or delete existing data without explicit user approval.
- Never overwrite existing records automatically.
- Never perform automatic database cleanup.
- Preserve existing data integrity at all times.

## 2. Database Command Approval
Before executing any data modification command:
- Show the exact database command.
- Explain what it will change.
- Identify affected tables or collections.
- Explain possible risks.
- Wait for explicit user approval.

Never execute modification commands while approval is pending.

## 3. Restricted Operations

The following operations require explicit approval:

- INSERT
- UPDATE
- DELETE
- DROP
- TRUNCATE
- ALTER
- CREATE
- REPLACE
- UPSERT
- Bulk write operations
- Database migrations
- Schema modifications
- Index creation or deletion

## 4. Read-Only Operations

Allowed without additional approval when they have no side effects:

- SELECT
- FIND
- COUNT
- Database inspection
- Collection inspection
- Table structure inspection
- Index inspection
- Query performance analysis
- Database health checks

## 5. Database Credentials
- Never expose database passwords.
- Never hardcode database credentials.
- Store credentials in environment variables.
- Never commit .env files.
- Use separate credentials for development and production.
- Apply least-privilege database permissions.

## 6. Query Security
- Always use parameterized queries.
- Prevent SQL injection.
- Validate database inputs.
- Never trust raw user input.
- Restrict unauthorized database access.
- Avoid unnecessary database queries.

## 7. Data Integrity
- Prevent duplicate records.
- Maintain database relationships.
- Use proper constraints.
- Use transactions for related operations.
- Validate data before approved writes.
- Avoid accidental data loss.

## 8. Backup & Recovery
- Maintain regular database backups.
- Protect backup files.
- Verify backup integrity.
- Test database restoration.
- Never overwrite backups without approval.

## 9. Production Database Rules
- Never reset production databases automatically.
- Never delete production records automatically.
- Never execute migrations without approval.
- Never run development scripts against production.
- Protect production credentials.
- Verify backups before risky operations.

## 10. Mandatory Approval Rule

When a database modification is requested:

1. Prepare the command.
2. Display the command.
3. Explain its impact.
4. Set status to WAITING FOR APPROVAL.
5. Execute only after explicit user confirmation.

## FINAL RULE

DATABASE DATA MUST NOT BE MODIFIED WITHOUT EXPLICIT APPROVAL.

When uncertain, STOP and ASK.

Data protection always takes priority over automation and convenience.

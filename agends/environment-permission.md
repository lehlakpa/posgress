# FILE SYSTEM & ENVIRONMENT PERMISSION GUIDELINES

## 1. General Project Folder Permissions

All project folders and files are READ, WRITE, EDIT, and DELETE accessible by default.

AI agents and developers are allowed to:

- Create new folders and files.
- Edit existing source code.
- Delete unnecessary project files.
- Rename files and folders.
- Move files and folders.
- Refactor existing code.
- Install and configure dependencies.
- Update project architecture.
- Create new modules and components.
- Improve existing implementations.

## 2. Environment File Protection

Environment files are READ-ONLY by default.

Protected files include:

- .env
- .env.local
- .env.development
- .env.production
- .env.test
- Other environment files containing secrets.

Allowed:
- Read environment files.
- Analyze configurations.
- Identify missing variables.
- Suggest configuration improvements.

Not Allowed Without Explicit Approval:
- Edit environment files.
- Delete environment files.
- Rename environment files.
- Move environment files.
- Overwrite environment files.
- Change existing environment variable values.

## 3. Database Protection

Follow DATABASE_GUIDELINES.md.

- Existing database records must remain protected.
- No unauthorized INSERT, UPDATE, or DELETE operations.
- No unauthorized schema modifications.
- Database modification commands must wait for approval.

## 4. File Deletion Safety

Before deleting files:

- Check whether the file is still used.
- Check imports and dependencies.
- Check whether the file contains important project configuration.
- Avoid deleting user data or backups.
- Preserve protected environment files.

## 5. General Development Permissions

- Modify source code whenever required.
- Add new features when requested.
- Refactor code when necessary.
- Update documentation.
- Improve project structure.
- Fix bugs without unnecessary restrictions.

## 6. Final Permission Policy

NORMAL PROJECT FILES:
READ: ALLOWED
CREATE: ALLOWED
EDIT: ALLOWED
DELETE: ALLOWED
RENAME: ALLOWED

ENVIRONMENT FILES:
READ: ALLOWED
CREATE: APPROVAL REQUIRED
EDIT: APPROVAL REQUIRED
DELETE: APPROVAL REQUIRED
RENAME: APPROVAL REQUIRED

DATABASE DATA:
READ: ALLOWED
MODIFY: APPROVAL REQUIRED

Always follow the specific security guidelines for protected resources.

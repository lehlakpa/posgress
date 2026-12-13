# CHANGE MANAGEMENT POLICY

## 1. Pre-Change Analysis

Before making any code changes:

- Analyze the existing project structure.
- Read relevant source files.
- Understand existing business logic.
- Identify dependencies and relationships.
- Check existing API behavior.
- Review existing tests.
- Identify possible breaking changes.
- Understand the impact of the proposed changes.

Never modify code without understanding its purpose and dependencies.

## 2. Existing Functionality Protection

- Never break existing working functionality.
- Preserve existing API contracts unless changes are requested.
- Maintain backward compatibility whenever possible.
- Do not remove existing features unnecessarily.
- Avoid changing unrelated modules.
- Preserve existing database relationships.
- Maintain existing authentication and authorization behavior.

## 3. File Management Rules

- Do not delete files without understanding their purpose.
- Do not remove existing configurations unnecessarily.
- Avoid duplicate files and implementations.
- Do not rename files without checking their imports and references.
- Keep the project structure consistent.
- Remove unused files only after verifying they are genuinely unnecessary.

Follow ENV_SECURITY_GUIDELINES.md for environment files.

## 4. Dependency Management

Before adding, removing, or upgrading dependencies:

- Explain why the dependency is required.
- Check whether an existing dependency can solve the problem.
- Check compatibility with the current project.
- Review package versions.
- Identify potential security vulnerabilities.
- Explain possible breaking changes.
- Avoid unnecessary packages.

Never remove or replace dependencies without understanding their usage.

## 5. Code Modification Standards

- Follow the established architecture.
- Follow existing coding conventions.
- Keep changes modular and maintainable.
- Avoid unnecessary refactoring.
- Avoid duplicate business logic.
- Preserve existing naming conventions.
- Keep controllers, services, repositories, and domain responsibilities separated.
- Update relevant documentation when necessary.

## 6. Testing After Changes

After modifying code:

- Run relevant unit tests.
- Run integration tests when applicable.
- Run affected API tests.
- Verify existing functionality.
- Check for regressions.
- Run linting and formatting checks when configured.
- Verify the application builds successfully.

Never claim that tests passed without executing them.

## 7. Failed Test Handling

If tests fail:

- Do not hide failed tests.
- Do not silently skip failing tests.
- Do not remove test cases just to achieve a passing result.
- Analyze the actual failure.
- Identify whether the failure is related to the new changes or existing code.
- Fix the issue when appropriate.
- Report unresolved failures clearly.

## 8. Breaking Change Management

Before implementing a breaking change:

- Identify affected modules.
- Identify affected API endpoints.
- Explain compatibility risks.
- Explain migration requirements.
- Propose a safe implementation plan.
- Wait for explicit approval for significant breaking changes.

Never silently introduce breaking changes.

## 9. Database & Environment Protection

- Follow DATABASE_GUIDELINES.md.
- Follow ENV_SECURITY_GUIDELINES.md.
- Never modify protected database records without approval.
- Never modify or delete protected environment files without approval.
- Do not run destructive scripts against production.
- Preserve existing configuration and data.

## 10. Change Documentation

For significant changes, provide:

- Summary of modifications.
- Files created.
- Files modified.
- Files deleted.
- Dependencies added or removed.
- API changes.
- Database impact.
- Security impact.
- Tests executed.
- Test results.
- Known issues.

## 11. Change Approval Policy

Normal code changes within the established project permissions are allowed.

Explicit approval is required before:

- Major architectural restructuring.
- Removing important application functionality.
- Introducing breaking API changes.
- Removing critical dependencies.
- Changing protected environment files.
- Performing protected database operations.
- Executing destructive production operations.

Do not interpret general permission to edit source code as permission to perform destructive operations.

## 12. Final Change Management Principle

ANALYZE FIRST.
PLAN BEFORE MODIFYING.
PRESERVE EXISTING FUNCTIONALITY.
IMPLEMENT CAREFULLY.
TEST AFTER CHANGES.
REPORT EVERYTHING HONESTLY.

Code quality, application stability, data integrity, and security must always take priority over development speed.

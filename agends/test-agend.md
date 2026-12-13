# TESTING GUIDELINES & POLICIES

## 1. Testing Standards
- Write tests for every important feature.
- Follow unit, integration, and end-to-end testing practices.
- Use consistent test naming conventions.
- Keep tests readable and maintainable.
- Avoid duplicate test cases.
- Test both successful and failure scenarios.

## 2. Unit Testing
- Test individual functions and services.
- Test business logic independently.
- Mock external dependencies when appropriate.
- Test edge cases and invalid inputs.
- Verify expected outputs.

## 3. Integration Testing
- Test interactions between application layers.
- Test API and service integration.
- Test repository implementations.
- Verify authentication and authorization.
- Test database interactions using isolated test databases.

## 4. API Testing
- Test all API endpoints.
- Verify HTTP status codes.
- Validate response structures.
- Test request validation.
- Test authentication and permissions.
- Test missing and invalid parameters.
- Test pagination, filtering, and sorting.

## 5. Database Testing
- Never run tests against production databases.
- Use a separate test database.
- Never modify existing production records.
- Never delete real database records during testing.
- Use isolated test data.
- Clean up only test-created records.
- Verify database integrity after testing.
- Follow DATABASE_GUIDELINES.md.

## 6. Environment Protection
- Never modify existing .env files during testing.
- Never expose environment secrets in test output.
- Use dedicated test environment variables.
- Do not overwrite existing environment configurations.
- Follow ENV_SECURITY_GUIDELINES.md.

## 7. Security Testing
- Test authentication and authorization.
- Test role-based access control.
- Test unauthorized access attempts.
- Test input validation.
- Test SQL injection protection.
- Test rate limiting.
- Never expose passwords, tokens, or secrets in reports.

## 8. Test Data Management
- Use dummy or synthetic test data.
- Never use real customer data unnecessarily.
- Do not overwrite existing records.
- Track test-created records.
- Keep test data separate from development and production data.

## 9. Error & Edge Case Testing
- Test missing required fields.
- Test invalid data types.
- Test duplicate requests.
- Test expired tokens.
- Test unauthorized requests.
- Test database connection failures.
- Test external service failures.
- Test unexpected server errors.

## 10. Test Execution Rules
- Tests can be created, edited, and deleted.
- Test scripts can be executed in isolated environments.
- Never execute destructive scripts against production.
- Review scripts before running database cleanup.
- Do not automatically modify production configuration.
- Stop and report unexpected destructive behavior.

## 11. Test Reporting

After testing, provide:

- Total tests executed.
- Passed tests.
- Failed tests.
- Skipped tests.
- Failure reasons.
- Relevant error messages.
- Recommended fixes.

Never report tests as passed if they were not actually executed.

## 12. Final Testing Principle

TEST SAFELY. VERIFY EVERYTHING.

Testing must never compromise existing project files, environment configurations, or production database data.

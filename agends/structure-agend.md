# LAYER-BASED ARCHITECTURE GUIDELINES

## Architecture Standard
Use Clean Architecture with strict layer separation.

## Presentation Layer
- Handle HTTP requests and responses.
- Keep controllers thin.
- Validate all incoming requests.
- Never write database queries here.
- Never implement business logic here.

## Application Layer
- Implement application services and use cases.
- Coordinate business workflows.
- Depend on domain interfaces.
- Never directly access database connections.

## Domain Layer
- Store core business rules.
- Define entities and value objects.
- Define repository interfaces.
- Avoid framework-specific dependencies.
- Keep domain logic independent.

## Infrastructure Layer
- Implement database repositories.
- Manage database connections.
- Integrate external services.
- Implement caching and storage adapters.
- Follow database security guidelines.

## Shared Layer
- Store reusable utilities.
- Centralize error handling.
- Manage logging and shared configuration.

## Dependency Rules
- Follow Dependency Inversion Principle.
- Inner layers must not depend on outer layers.
- Avoid circular dependencies.
- Do not bypass layers.
- Do not duplicate business logic.

## Code Organization
- Use meaningful file and folder names.
- Keep modules independent.
- Prefer reusable components.
- Separate responsibilities clearly.
- Avoid unnecessary abstractions.

## Final Rule
Every new feature must follow the established layer architecture.
Do not move business logic or database operations into unrelated layers.

# DOCKER GUIDELINES & SECURITY POLICY

## 1. Docker Configuration Standards

- Use official and trusted base images.
- Prefer lightweight images when appropriate.
- Use specific image versions instead of latest.
- Keep Dockerfile clean and optimized.
- Follow multi-stage build practices.
- Avoid unnecessary packages and dependencies.
- Use .dockerignore to exclude unnecessary files.

## 2. Container Security

- Never run containers as root unless absolutely necessary.
- Create and use a non-root application user.
- Do not expose unnecessary ports.
- Avoid privileged containers.
- Drop unnecessary Linux capabilities.
- Use read-only root filesystems where practical.
- Never store secrets inside Docker images.
- Keep base images updated.

## 3. Environment File Protection

- Never copy .env files into Docker images.
- Never hardcode credentials in Dockerfile.
- Use environment variables or approved secret management.
- Do not print secrets during Docker builds.
- Do not expose database passwords in container logs.
- Follow ENV_SECURITY_GUIDELINES.md.

## 4. Docker Compose Rules

- Define services clearly.
- Use separate services for application, database, and cache.
- Configure service health checks.
- Use internal Docker networks where possible.
- Avoid unnecessary public port exposure.
- Use named volumes for persistent data.
- Configure restart policies appropriately.
- Avoid hardcoding credentials in compose files.

## 5. Database Container Protection

- Never delete database volumes automatically.
- Never run docker compose down -v without explicit approval.
- Never use docker volume prune without approval.
- Never use docker system prune -a without approval.
- Never reset database containers automatically.
- Preserve persistent database volumes.
- Take backups before risky database operations.
- Keep production and development databases separate.

## 6. Docker File Management

- Dockerfile can be created and edited when required.
- docker-compose.yml can be modified when required.
- .dockerignore can be updated when required.
- Never overwrite existing Docker configurations without reviewing them.
- Preserve existing volume and network configurations.
- Explain significant configuration changes.

## 7. Resource Management

- Set reasonable CPU and memory limits where supported.
- Monitor container resource usage.
- Avoid unnecessary running containers.
- Configure health checks.
- Investigate repeated container restarts.
- Use appropriate logging drivers and log rotation.

## 8. Docker Networking

- Use dedicated networks.
- Avoid exposing internal services publicly.
- Use service names for internal communication.
- Restrict access to database ports.
- Do not expose Docker daemon access over an unsecured network.

## 9. Build & Deployment

- Verify Docker builds before deployment.
- Use reproducible builds.
- Avoid including development dependencies in production images when unnecessary.
- Scan images for known vulnerabilities.
- Test containers before production deployment.
- Never deploy unverified images automatically.
- Maintain a rollback strategy.

## 10. Docker Command Approval Policy

Generally safe inspection commands are allowed:

- docker ps
- docker images
- docker inspect
- docker logs
- docker stats
- docker network ls
- docker volume ls

Review before execution:

- docker build
- docker compose up
- docker restart
- docker stop
- docker rm
- docker rmi

Explicit approval required for destructive operations:

- docker compose down -v
- docker volume rm
- docker volume prune
- docker system prune
- docker system prune -a
- docker rm -f
- docker rmi -f

Never execute destructive commands without approval.

## 11. Production Docker Rules

- Use production-specific configurations.
- Never expose internal database services unnecessarily.
- Use persistent storage.
- Configure health checks.
- Protect container secrets.
- Monitor container health.
- Maintain image versioning.
- Verify backups and recovery procedures.
- Avoid unnecessary downtime during deployments.

## 12. Final Docker Principle

CONTAINERS MUST BE SECURE, REPRODUCIBLE, AND PREDICTABLE.

Never sacrifice database integrity, environment security, or production stability for convenience.

Always inspect before changing Docker configurations.

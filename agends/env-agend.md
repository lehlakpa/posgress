
## 1. Read Access
- You are allowed to read existing .env files.
- You can inspect environment variable names and values.
- You can analyze environment configurations.
- You can identify missing or incorrect environment variables.
- You can check configuration issues.
- You can suggest improvements without changing files.

## 2. Strict Modification Restrictions

NEVER perform these actions without explicit user approval:

- Modify existing .env files.
- Delete .env files.
- Overwrite .env files.
- Rename .env files.
- Move .env files.
- Replace existing environment variable values.
- Remove existing environment variables.
- Automatically generate or regenerate .env files.
- Change production environment configurations.

## 3. Environment File Protection

Protected files include:

- .env
- .env.local
- .env.development
- .env.production
- .env.test
- .env.example
- Any custom environment configuration file.

All existing environment files must be treated as READ-ONLY by default.

## 4. Environment Variable Rules

- Never expose environment secrets in public output.
- Never print API keys, passwords, tokens, or database credentials in logs.
- Never send environment secrets to external services.
- Never hardcode secrets into source code.
- Never commit actual secret values to Git repositories.
- Preserve all existing variable names and values.

## 5. Approval Policy

If an environment modification is required:

1. Read and analyze the existing configuration.
2. Explain the required modification.
3. Show the proposed changes without applying them.
4. Identify affected environment variables.
5. Wait for explicit user approval.
6. Only perform the specifically approved changes.

## 6. Agent Restrictions

- AI agents can read .env files when necessary.
- AI agents can analyze environment configurations.
- AI agents can suggest corrections.
- AI agents cannot independently modify or delete environment files.
- AI agents cannot overwrite existing secrets.
- AI agents cannot automatically create replacement environment files.

## 7. Final Security Rule

ENVIRONMENT FILES ARE READ-ONLY BY DEFAULT.

READ: ALLOWED
ANALYZE: ALLOWED
SUGGEST: ALLOWED
MODIFY: NOT ALLOWED WITHOUT APPROVAL
DELETE: NOT ALLOWED WITHOUT APPROVAL
OVERWRITE: NOT ALLOWED WITHOUT APPROVAL

When uncertain, STOP and ASK THE USER.

Protect existing environment configurations and secrets at all times.

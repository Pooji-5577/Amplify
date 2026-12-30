# Amplify skill install record

Installed December 14, 2026, about 10:31 PM IST, into Claude Code.

```
$ aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code --region us-east-1 --no-sign-request
  Installed aws-amplify (v3) to Claude Code — ~/.claude/skills.

$ ls -lR ~/.claude/skills/aws-amplify   (listing taken when this record was written)
total 24
-rw-r--r--@   1 poojithagobburu  staff  11652 Dec 14 22:31 SKILL.md
drwxr-xr-x@ 100 poojithagobburu  staff   3200 Dec 14 22:31 references

aws-amplify/references:
total 1896
-rw-r--r--@ 1 poojithagobburu  staff  20173 Dec 14 22:31 access-control.md
-rw-r--r--@ 1 poojithagobburu  staff  13970 Dec 14 22:31 agent-workflows.md
-rw-r--r--@ 1 poojithagobburu  staff   5432 Dec 14 22:31 backend-add.md
-rw-r--r--@ 1 poojithagobburu  staff   7995 Dec 14 22:31 backend-auth-config.md
-rw-r--r--@ 1 poojithagobburu  staff   6198 Dec 14 22:31 backend-auth-data-api.md
-rw-r--r--@ 1 poojithagobburu  staff   7973 Dec 14 22:31 backend-auth-email-templates.md
-rw-r--r--@ 1 poojithagobburu  staff   6396 Dec 14 22:31 backend-auth-grants-rls.md
-rw-r--r--@ 1 poojithagobburu  staff   7509 Dec 14 22:31 backend-auth-keys.md
-rw-r--r--@ 1 poojithagobburu  staff   7986 Dec 14 22:31 backend-auth-policies.md
-rw-r--r--@ 1 poojithagobburu  staff   7789 Dec 14 22:31 backend-auth-signin.md
-rw-r--r--@ 1 poojithagobburu  staff   7767 Dec 14 22:31 backend-auth-signup-email.md
-rw-r--r--@ 1 poojithagobburu  staff   6776 Dec 14 22:31 backend-auth-users.md
-rw-r--r--@ 1 poojithagobburu  staff   7763 Dec 14 22:31 backend-available.md
-rw-r--r--@ 1 poojithagobburu  staff   7950 Dec 14 22:31 backend-database-cloud.md
-rw-r--r--@ 1 poojithagobburu  staff   6153 Dec 14 22:31 backend-database-connect.md
-rw-r--r--@ 1 poojithagobburu  staff   6986 Dec 14 22:31 backend-database-local.md
-rw-r--r--@ 1 poojithagobburu  staff   4812 Dec 14 22:31 backend-database-orm.md
-rw-r--r--@ 1 poojithagobburu  staff   7928 Dec 14 22:31 backend-deploy.md
-rw-r--r--@ 1 poojithagobburu  staff   6713 Dec 14 22:31 backend-endpoint.md
-rw-r--r--@ 1 poojithagobburu  staff   7871 Dec 14 22:31 backend-environments.md
-rw-r--r--@ 1 poojithagobburu  staff   7944 Dec 14 22:31 backend-local-commands.md
-rw-r--r--@ 1 poojithagobburu  staff   5665 Dec 14 22:31 backend-local-dev-server.md
-rw-r--r--@ 1 poojithagobburu  staff   7653 Dec 14 22:31 backend-local-run.md
-rw-r--r--@ 1 poojithagobburu  staff   7864 Dec 14 22:31 backend-local-setup.md
-rw-r--r--@ 1 poojithagobburu  staff   4076 Dec 14 22:31 backend-migrations-applied.md
-rw-r--r--@ 1 poojithagobburu  staff   7623 Dec 14 22:31 backend-migrations-create.md
-rw-r--r--@ 1 poojithagobburu  staff   5474 Dec 14 22:31 backend-migrations-seed-types.md
-rw-r--r--@ 1 poojithagobburu  staff   6146 Dec 14 22:31 backend-overview.md
-rw-r--r--@ 1 poojithagobburu  staff  15971 Dec 14 22:31 backend-page-with-login.md
-rw-r--r--@ 1 poojithagobburu  staff   7287 Dec 14 22:31 backend-postgres-best-practices.md
-rw-r--r--@ 1 poojithagobburu  staff   4428 Dec 14 22:31 backend-remove.md
-rw-r--r--@ 1 poojithagobburu  staff   6034 Dec 14 22:31 backend-sdk-admin.md
-rw-r--r--@ 1 poojithagobburu  staff   7672 Dec 14 22:31 backend-sdk-auth.md
-rw-r--r--@ 1 poojithagobburu  staff   6966 Dec 14 22:31 backend-sdk-client.md
-rw-r--r--@ 1 poojithagobburu  staff   5531 Dec 14 22:31 backend-sdk-server.md
-rw-r--r--@ 1 poojithagobburu  staff   7705 Dec 14 22:31 backend-start.md
-rw-r--r--@ 1 poojithagobburu  staff   7971 Dec 14 22:31 backend-troubleshooting-auth.md
-rw-r--r--@ 1 poojithagobburu  staff   6596 Dec 14 22:31 backend-troubleshooting-commands.md
-rw-r--r--@ 1 poojithagobburu  staff   4364 Dec 14 22:31 backend-troubleshooting-data.md
-rw-r--r--@ 1 poojithagobburu  staff   7799 Dec 14 22:31 backend-troubleshooting-deploy-failures.md
-rw-r--r--@ 1 poojithagobburu  staff   7677 Dec 14 22:31 backend-troubleshooting-deployed.md
-rw-r--r--@ 1 poojithagobburu  staff   7589 Dec 14 22:31 backend-troubleshooting-stack.md
-rw-r--r--@ 1 poojithagobburu  staff  15933 Dec 14 22:31 cli-json-output.md
-rw-r--r--@ 1 poojithagobburu  staff  18756 Dec 14 22:31 command-output.md
-rw-r--r--@ 1 poojithagobburu  staff   7882 Dec 14 22:31 core-app.md
-rw-r--r--@ 1 poojithagobburu  staff   7897 Dec 14 22:31 core-env.md
-rw-r--r--@ 1 poojithagobburu  staff   7612 Dec 14 22:31 core-git.md
-rw-r--r--@ 1 poojithagobburu  staff   5484 Dec 14 22:31 core-routes.md
-rw-r--r--@ 1 poojithagobburu  staff   6008 Dec 14 22:31 core-var.md
-rw-r--r--@ 1 poojithagobburu  staff   7945 Dec 14 22:31 debugging-access-log.md
-rw-r--r--@ 1 poojithagobburu  staff   3545 Dec 14 22:31 debugging-build-runtime.md
-rw-r--r--@ 1 poojithagobburu  staff   4457 Dec 14 22:31 debugging-database-log.md
-rw-r--r--@ 1 poojithagobburu  staff   5434 Dec 14 22:31 debugging-firewall-log.md
-rw-r--r--@ 1 poojithagobburu  staff  14010 Dec 14 22:31 debugging.md
-rw-r--r--@ 1 poojithagobburu  staff   7948 Dec 14 22:31 deployment-ci-cd.md
-rw-r--r--@ 1 poojithagobburu  staff   7996 Dec 14 22:31 deployment-deploy.md
-rw-r--r--@ 1 poojithagobburu  staff   7275 Dec 14 22:31 deployment-rollback.md
-rw-r--r--@ 1 poojithagobburu  staff   7638 Dec 14 22:31 domains.md
-rw-r--r--@ 1 poojithagobburu  staff  35942 Dec 14 22:31 firewall.md
-rw-r--r--@ 1 poojithagobburu  staff   5250 Dec 14 22:31 gen2-ai.md
-rw-r--r--@ 1 poojithagobburu  staff   5467 Dec 14 22:31 gen2-auth-backend.md
-rw-r--r--@ 1 poojithagobburu  staff   4723 Dec 14 22:31 gen2-auth-mobile.md
-rw-r--r--@ 1 poojithagobburu  staff   2444 Dec 14 22:31 gen2-auth-social.md
-rw-r--r--@ 1 poojithagobburu  staff   4788 Dec 14 22:31 gen2-auth-web.md
-rw-r--r--@ 1 poojithagobburu  staff   7255 Dec 14 22:31 gen2-cdk-geo-pubsub.md
-rw-r--r--@ 1 poojithagobburu  staff   5066 Dec 14 22:31 gen2-data-client.md
-rw-r--r--@ 1 poojithagobburu  staff   3697 Dec 14 22:31 gen2-data-relationships.md
-rw-r--r--@ 1 poojithagobburu  staff   5319 Dec 14 22:31 gen2-data-schema.md
-rw-r--r--@ 1 poojithagobburu  staff   2127 Dec 14 22:31 gen2-frontend-config-mobile.md
-rw-r--r--@ 1 poojithagobburu  staff   4093 Dec 14 22:31 gen2-frontend-config.md
-rw-r--r--@ 1 poojithagobburu  staff   6159 Dec 14 22:31 gen2-functions-apis.md
-rw-r--r--@ 1 poojithagobburu  staff   4031 Dec 14 22:31 gen2-functions.md
-rw-r--r--@ 1 poojithagobburu  staff   5284 Dec 14 22:31 gen2-hosting.md
-rw-r--r--@ 1 poojithagobburu  staff   3481 Dec 14 22:31 gen2-sandbox-secrets.md
-rw-r--r--@ 1 poojithagobburu  staff   5373 Dec 14 22:31 gen2-scaffolding.md
-rw-r--r--@ 1 poojithagobburu  staff   4344 Dec 14 22:31 gen2-storage-client.md
-rw-r--r--@ 1 poojithagobburu  staff   4022 Dec 14 22:31 gen2-storage.md
-rw-r--r--@ 1 poojithagobburu  staff   5516 Dec 14 22:31 gen2.md
-rw-r--r--@ 1 poojithagobburu  staff  15743 Dec 14 22:31 getting-started.md
-rw-r--r--@ 1 poojithagobburu  staff  10448 Dec 14 22:31 gradual-deployment.md
-rw-r--r--@ 1 poojithagobburu  staff  11197 Dec 14 22:31 identity-provider.md
-rw-r--r--@ 1 poojithagobburu  staff  30297 Dec 14 22:31 integration-aws.md
-rw-r--r--@ 1 poojithagobburu  staff  15898 Dec 14 22:31 integration-custom.md
-rw-r--r--@ 1 poojithagobburu  staff  13651 Dec 14 22:31 integration-overview.md
-rw-r--r--@ 1 poojithagobburu  staff   6654 Dec 14 22:31 isr-cache.md
-rw-r--r--@ 1 poojithagobburu  staff  12334 Dec 14 22:31 logs-config.md
-rw-r--r--@ 1 poojithagobburu  staff  33308 Dec 14 22:31 logs.md
-rw-r--r--@ 1 poojithagobburu  staff  13045 Dec 14 22:31 metrics.md
-rw-r--r--@ 1 poojithagobburu  staff   5399 Dec 14 22:31 networking-vpc.md
-rw-r--r--@ 1 poojithagobburu  staff   2296 Dec 14 22:31 non-technical-users.md
-rw-r--r--@ 1 poojithagobburu  staff  19160 Dec 14 22:31 pull-request-deployments.md
-rw-r--r--@ 1 poojithagobburu  staff   7799 Dec 14 22:31 troubleshooting-build.md
-rw-r--r--@ 1 poojithagobburu  staff   5935 Dec 14 22:31 troubleshooting-deploy-state.md
-rw-r--r--@ 1 poojithagobburu  staff   9010 Dec 14 22:31 troubleshooting-errors.md
-rw-r--r--@ 1 poojithagobburu  staff   6973 Dec 14 22:31 troubleshooting-git.md
-rw-r--r--@ 1 poojithagobburu  staff   7953 Dec 14 22:31 troubleshooting-runtime.md
-rw-r--r--@ 1 poojithagobburu  staff   9454 Dec 14 22:31 troubleshooting.md
-rw-r--r--@ 1 poojithagobburu  staff   5141 Dec 14 22:31 what-not-to-do.md
```

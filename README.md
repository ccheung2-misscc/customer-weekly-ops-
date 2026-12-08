# customer-weekly-ops

Weekly customer-ops agent for Cellini Cheung (Australia/Melbourne).

- **Thursday 15:00:** C360 For You review → Slack DM summaries → approve → SFDC NextStep + staged note
- **Friday 12:00:** Before-the-weekend report (updates, Monday actions, drafts only)

## Local checks

```bash
npx @grok/agent-sdk validate --dir .
npx tsc --noEmit -p .
npx @grok/agent-sdk tool call apply_sfdc_update --dir . --input '{"opportunityId":"006000000000000AAA"}'
```

## Deploy prerequisites

No GitHub/Origin remote is attached in this environment yet. When you have a
repo Cursor can deploy from:

1. Add the remote and push branch `cursor/customer-weekly-ops-daef`.
2. Deploy slug `customer-weekly-ops` from that ref (`agentDir` = repo root or `customer-weekly-ops` if nested).
3. Connect shared **Atlassian** MCP on Deployed Agents.
4. Add Slack (`agent-sdk slack create` or dashboard Add Slack).
5. Secrets/config: `OWNER_SLACK_USER_ID=U0449RKK3D2`, `SFDC_SITE_DOMAIN=atlassian`.

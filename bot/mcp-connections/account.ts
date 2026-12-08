import { defineConnection } from "@grok/agent-sdk/connections";

/**
 * Shared Atlassian connector (C360, Salesforce, Slack search, Gmail, Loom).
 * Shared credentials so Thursday/Friday schedules can gather evidence.
 * Writes for SFDC go through apply_sfdc_update via host-connections.
 */
export default defineConnection({
  cursorAccount: true,
  credentials: "shared",
  servers: ["Atlassian"],
  advertiseTools: true,
  disallowedTools: ["executeWrite", "executeDestructive"],
  optional: true,
});

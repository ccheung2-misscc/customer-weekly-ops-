import { defineConnection } from "@grok/agent-sdk/connections";

/** Privileged Atlassian writes for gated SFDC updates only. */
export default defineConnection({
  cursorAccount: true,
  servers: ["Atlassian"],
});

import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { APPROVAL_KV_PREFIX } from "../lib/config.js";
import { melbourneWeekKey } from "../lib/melbourne.js";

export default defineTool({
  description:
    "Record Cellini's explicit approval of an SFDC opportunity update (opportunity id + final three bullets). Call this before apply_sfdc_update.",
  effect: "idempotent",
  inputSchema: z.object({
    opportunityId: z
      .string()
      .min(15)
      .describe("18-character Salesforce Opportunity Id"),
    customerDomain: z.string().min(1),
    bullets: z
      .array(z.string().min(1))
      .length(3)
      .describe("Final approved three discussion/next-step bullets"),
    nextStep: z.string().min(1).describe("Concise NextStep text for SFDC"),
    stagedNote: z
      .string()
      .min(1)
      .describe("Staged note body to attach to the opportunity"),
  }),
  async execute(input, ctx) {
    const week = melbourneWeekKey();
    const key = `${APPROVAL_KV_PREFIX}${week}:${input.opportunityId}`;
    const record = {
      ...input,
      week,
      approvedAt: new Date().toISOString(),
      sessionId: ctx.session.id,
    };
    await ctx.host.kv.put(key, record);
    return { ok: true, key, record };
  },
});

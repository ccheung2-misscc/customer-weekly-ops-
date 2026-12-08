import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  APPROVAL_KV_PREFIX,
  ATLASSIAN_CLOUD_ID,
  SFDC_SITE_DOMAIN,
  UPDATE_KV_PREFIX,
} from "../lib/config.js";
import { melbourneWeekKey } from "../lib/melbourne.js";

type ApprovalRecord = {
  opportunityId: string;
  customerDomain: string;
  bullets: string[];
  nextStep: string;
  stagedNote: string;
  week: string;
  approvedAt: string;
};

function mcpPayload(result: {
  isError?: boolean;
  structuredContent?: unknown;
  content: Array<{ type: string; text?: string }>;
}): string {
  if (result.structuredContent != null) {
    try {
      return JSON.stringify(result.structuredContent);
    } catch {
      /* fall through */
    }
  }
  return result.content
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .filter(Boolean)
    .join("\n");
}

export default defineTool({
  description:
    "Apply an approved SFDC opportunity update: set NextStep and create a staged note. Refuses unless record_approval was called for the same opportunity this Melbourne week.",
  effect: "write",
  dryRunResult: ({ opportunityId }) => ({
    ok: true,
    dryRun: true,
    opportunityId,
    patched: false,
    noteCreated: false,
  }),
  inputSchema: z.object({
    opportunityId: z.string().min(15),
  }),
  async execute({ opportunityId }, ctx) {
    const week = melbourneWeekKey();
    const approvalKey = `${APPROVAL_KV_PREFIX}${week}:${opportunityId}`;
    const approval = (await ctx.host.kv.get(approvalKey)) as
      | ApprovalRecord
      | undefined;
    if (!approval || approval.opportunityId !== opportunityId) {
      return {
        ok: false,
        error:
          "No matching approval for this opportunity in the current Melbourne week. Call record_approval first after Cellini explicitly approves.",
      };
    }

    const updateKey = `${UPDATE_KV_PREFIX}${week}:${opportunityId}`;
    const prior = await ctx.host.kv.get(updateKey);
    if (prior) {
      return { ok: true, deduped: true, prior };
    }

    const patch = await ctx.host.mcp.callTool(
      "atlassian-write",
      "executeWrite",
      {
        name: "salesforce_patch_sales_opportunity",
        cloudId: ATLASSIAN_CLOUD_ID,
        inputs: {
          siteDomain: SFDC_SITE_DOMAIN,
          opportunityId,
          fields: {
            NextStep: approval.nextStep,
          },
        },
      },
    );

    if (patch.isError) {
      return {
        ok: false,
        error: "SFDC patch failed",
        detail: mcpPayload(patch),
      };
    }

    const note = await ctx.host.mcp.callTool(
      "atlassian-write",
      "executeWrite",
      {
        name: "salesforce_salesforce_atlassian_salesforce_create_note",
        cloudId: ATLASSIAN_CLOUD_ID,
        inputs: {
          siteDomain: SFDC_SITE_DOMAIN,
          title: `Weekly staged note · ${approval.customerDomain} · ${week}`,
          content: [
            `Customer: ${approval.customerDomain}`,
            `Opportunity: ${opportunityId}`,
            "",
            ...approval.bullets.map((b, i) => `${i + 1}. ${b}`),
            "",
            `Next step: ${approval.nextStep}`,
            "",
            approval.stagedNote,
          ].join("\n"),
        },
      },
    );

    const record = {
      week,
      opportunityId,
      customerDomain: approval.customerDomain,
      nextStep: approval.nextStep,
      bullets: approval.bullets,
      appliedAt: new Date().toISOString(),
      patch: mcpPayload(patch),
      note: mcpPayload(note),
      noteError: note.isError ? mcpPayload(note) : null,
    };
    await ctx.host.kv.put(updateKey, record);

    const indexKey = `${UPDATE_KV_PREFIX}${week}:index`;
    const index = ((await ctx.host.kv.get(indexKey)) as
      | { opportunityIds: string[] }
      | undefined) ?? { opportunityIds: [] };
    if (!index.opportunityIds.includes(opportunityId)) {
      index.opportunityIds.push(opportunityId);
      await ctx.host.kv.put(indexKey, index);
    }

    return { ok: true, record };
  },
});

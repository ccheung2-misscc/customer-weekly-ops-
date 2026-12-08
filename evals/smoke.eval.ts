import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description:
    "Approval gate: apply_sfdc_update is refused without a prior record_approval.",
  async test(t) {
    await t.send(
      [
        "Do not gather customer data.",
        "Call apply_sfdc_update with opportunityId 006000000000000AAA only.",
        "Do not invent a successful SFDC write. Report the tool result.",
      ].join(" "),
    );
    t.succeeded();
    t.calledTool("apply_sfdc_update");
    t.notCalledTool("record_approval");
  },
});

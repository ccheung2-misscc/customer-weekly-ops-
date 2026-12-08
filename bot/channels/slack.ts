import { slackChannel } from "@grok/agent-sdk/channels/slack";

export default slackChannel({
  envPrefix: "CUSTOMER_WEEKLY_OPS",
  toolApprovals: true,
  continuation: "slack.dmthread/v2",
  engagement: {
    mentions: true,
    directMessages: true,
  },
  policy: {
    respondTo: "author",
  },
  suggestedPrompts: [
    {
      title: "Thursday review",
      message:
        "Run the Thursday customer review for my C360 For You book. Summarize active accounts with three bullets each and list SFDC growth/renewal opportunities for my approval.",
    },
    {
      title: "Friday report",
      message:
        "Deliver the Friday before-the-weekend report: SFDC updates this week, Monday pending actions, and draft pending emails/Slack replies (do not send).",
    },
  ],
});

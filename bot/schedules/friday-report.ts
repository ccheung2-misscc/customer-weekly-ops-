import { defineSchedule } from "@grok/agent-sdk/schedules";
import { SCHEDULE_DEDUPE_PREFIX, UPDATE_KV_PREFIX } from "../lib/config.js";
import {
  melbourneLocalHour,
  melbourneWeekday,
  melbourneWeekKey,
} from "../lib/melbourne.js";
import { openOwnerDmKickoff } from "../lib/slack-kickoff.js";

export default defineSchedule({
  // Dual UTC slots cover AEDT (01:00) and AEST (02:00) for Fri 12:00 Melbourne.
  cron: "0 1,2 * * 5",
  async run({ receive, waitUntil, appAuth, host }) {
    if (melbourneWeekday() !== 5 || melbourneLocalHour() !== 12) {
      return;
    }
    const week = melbourneWeekKey();
    const dedupeKey = `${SCHEDULE_DEDUPE_PREFIX}friday:${week}`;
    if (await host.kv.get(dedupeKey)) {
      return;
    }
    await host.kv.put(dedupeKey, { firedAt: new Date().toISOString() });

    const client = await host.slack.getClient();
    const target = await openOwnerDmKickoff(
      client,
      "Friday before-the-weekend report — compiling updates and pending drafts.",
    );

    const prompt = `Friday before-the-weekend report (Australia/Melbourne), week ${week}.

1. Summarize SFDC updates applied this week. Start from kv key ${UPDATE_KV_PREFIX}${week}:index (opportunityIds), then read each ${UPDATE_KV_PREFIX}${week}:<opportunityId>.
2. For each opportunity, include a four-field brief: Problem Statement, Current State, Ideal State, MVP. Prefill from SFDC/C360/threads; tag each field Suggested or Manual update (still give a best-effort suggestion when Manual).
3. List pending Monday actions from this week's reviews and open customer threads.
4. Draft pending work only — do not send:
   - Slack: slackmcp_slack_send_message_draft when useful
   - Gmail: put draft subject/body text in this DM (no Gmail create-draft op); you may list existing drafts via gmail_list_drafts
5. Keep the report concise and actionable.`;

    waitUntil(
      receive("slack", {
        message: prompt,
        auth: appAuth,
        target,
      }),
    );
  },
});

import { defineSchedule } from "@grok/agent-sdk/schedules";
import { SCHEDULE_DEDUPE_PREFIX } from "../lib/config.js";
import {
  melbourneLocalHour,
  melbourneWeekday,
  melbourneWeekKey,
} from "../lib/melbourne.js";
import { openOwnerDmKickoff } from "../lib/slack-kickoff.js";

const PROMPT = `Thursday customer review (Australia/Melbourne).

1. Load my C360 For You book via Atlassian MCP (c360 assigned customers). Page all domains.
2. For the last 7 days only, find customers with Slack, Gmail, or meeting-note activity (Slack search, gmail_search_threads, Loom meeting recordings). Cap deep-dives to accounts with hits.
3. For each active customer, pull open growth/renewal SFDC opportunities (siteDomain atlassian).
4. Write the DM with the review-note skill: a short admin note, exactly three bullets per active customer, plus candidate opportunity ids/names.
5. For each candidate opportunity, add Problem Statement, Current State, Ideal State, and MVP. Prefill from SFDC/C360/last-7-day activity; tag each field Suggested or Manual update (still give a best-effort suggestion when Manual).
6. Ask me to select an opportunity (or skip), optionally edit bullets/brief fields, then explicitly approve.
7. After my approval: call record_approval, then apply_sfdc_update. Never write SFDC without that gate.
8. Do not send emails or Slack messages to customers; drafts only if I ask.`;

export default defineSchedule({
  // Dual UTC slots cover AEDT (04:00) and AEST (05:00) for Thu 15:00 Melbourne.
  cron: "0 4,5 * * 4",
  async run({ receive, waitUntil, appAuth, host }) {
    if (melbourneWeekday() !== 4 || melbourneLocalHour() !== 15) {
      return;
    }
    const week = melbourneWeekKey();
    const dedupeKey = `${SCHEDULE_DEDUPE_PREFIX}thursday:${week}`;
    if (await host.kv.get(dedupeKey)) {
      return;
    }
    await host.kv.put(dedupeKey, { firedAt: new Date().toISOString() });

    const client = await host.slack.getClient();
    const target = await openOwnerDmKickoff(
      client,
      "Thursday customer review — gathering C360 / Slack / Gmail / SFDC signals now.",
    );

    waitUntil(
      receive("slack", {
        message: PROMPT,
        auth: appAuth,
        target,
      }),
    );
  },
});

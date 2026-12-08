import type { WebClient } from "@slack/web-api";
import { OWNER_SLACK_USER_ID } from "./config.js";

export type KickoffTarget = {
  channelId: string;
  threadTs: string;
};

/** Open (or reuse) a DM with the owner and post the kickoff message. */
export async function openOwnerDmKickoff(
  client: WebClient,
  text: string,
): Promise<KickoffTarget> {
  const opened = await client.conversations.open({
    users: OWNER_SLACK_USER_ID,
  });
  const channelId = opened.channel?.id;
  if (!channelId) {
    throw new Error("conversations.open did not return a DM channel id");
  }
  const posted = await client.chat.postMessage({
    channel: channelId,
    text,
  });
  const threadTs = posted.ts;
  if (!threadTs) {
    throw new Error("chat.postMessage did not return a message ts");
  }
  return { channelId, threadTs };
}

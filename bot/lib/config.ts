/** Runtime config for customer-weekly-ops. */

export const ATLASSIAN_CLOUD_ID =
  process.env.ATLASSIAN_CLOUD_ID ?? "a436116f-02ce-4520-8fbb-7301462a1674";

export const SFDC_SITE_DOMAIN = process.env.SFDC_SITE_DOMAIN ?? "atlassian";

/** Slack member ID for Cellini Cheung (confirmed). */
export const OWNER_SLACK_USER_ID =
  process.env.OWNER_SLACK_USER_ID ?? "U0449RKK3D2";

export const TIMEZONE = "Australia/Melbourne";

export const APPROVAL_KV_PREFIX = "approval:";
export const UPDATE_KV_PREFIX = "sfdc-update:";
export const SCHEDULE_DEDUPE_PREFIX = "schedule-dedupe:";

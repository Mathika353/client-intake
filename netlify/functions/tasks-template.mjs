// The real 26-step onboarding sequence, shared by both functions.
// stage groups match the Onboarding Status formula's thresholds on the
// Client Ops Dashboard: counts of 0, 7, 13, 14, and 16 completed tasks
// mark the boundaries between stages.

export const ONBOARDING_TASKS = [
  { order: 1, task: "Update Client Identification Sheet", trigger: "On sign up", stage: "Signed" },
  { order: 2, task: "IM Manager - Save Client Email/Phone on Zendesk", trigger: "On sign up", stage: "Signed" },
  { order: 3, task: "Email Karen - Set Up Agenda Generators", trigger: "On sign up", stage: "Signed" },
  { order: 4, task: "Create PC WS & Update Link", trigger: "On sign up", stage: "Signed" },
  { order: 5, task: "Update DISC Info", trigger: "On sign up", stage: "Signed" },
  { order: 6, task: "Update Client Goal Info", trigger: "On sign up", stage: "Signed" },
  { order: 7, task: "Welcome Email", trigger: "On Sign Date", stage: "Onboarding In Progress" },
  { order: 8, task: "Text Follow-Up", trigger: "Same day as Welcome Email", stage: "Onboarding In Progress" },
  { order: 9, task: "Welcome Call", trigger: "1 day after Welcome Email", stage: "Onboarding In Progress" },
  { order: 10, task: "General Info Email", trigger: "2 days after Welcome Email", stage: "Onboarding In Progress" },
  { order: 11, task: "Team Intro Resource", trigger: "1 day after General Info Email", stage: "Onboarding In Progress" },
  { order: 12, task: "Pre-Coaching WS Follow-Up Email", trigger: "5 days after General Info Email", stage: "Onboarding In Progress" },
  { order: 13, task: "LogMeIn Email", trigger: "1 week after Pre-Coaching WS Follow-Up Email", stage: "LogMeIn Step" },
  { order: 14, task: "PMS Access Confirmed", trigger: "After LogMeIn access granted", stage: "PMS Access" },
  { order: 15, task: "Orientation Email", trigger: "On Start Date", stage: "Initial Meetings Scheduled" },
  { order: 16, task: "Set Up FIRST Meetings", trigger: "1 week after LogMeIn Email", stage: "Initial Meetings Scheduled" },
  { order: 17, task: "Follow Up on FIRST Meetings Email", trigger: "5 days after Set Up First Meetings", stage: "Initial Meetings Scheduled" },
  { order: 18, task: "Send DISC More Info Email", trigger: "1 day after First Meetings set", stage: "Initial Meetings Scheduled" },
  { order: 19, task: "Follow Up on DISC Email", trigger: "5 days after DISC info email", stage: "Initial Meetings Scheduled" },
  { order: 20, task: "FIRST 1-1 Meeting", trigger: "Once scheduled", stage: "Initial Meetings Scheduled" },
  { order: 21, task: "Complete Blueprint Plan (First BP Meeting)", trigger: "1 week after first 1-1", stage: "Initial Meetings Scheduled" },
  { order: 22, task: "Send BP Intro Email", trigger: "1 day after BP meeting", stage: "Initial Meetings Scheduled" },
  { order: 23, task: "First TEAM Meeting", trigger: "Once scheduled", stage: "Initial Meetings Scheduled" },
  { order: 24, task: "Equipment/Zoom Test Check", trigger: "Before first meetings", stage: "Initial Meetings Scheduled" },
  { order: 25, task: "First DISC Meeting", trigger: "Once scheduled", stage: "Initial Meetings Scheduled" },
  { order: 26, task: "Next Steps Email", trigger: "1 day after FIRST 1-1", stage: "Initial Meetings Scheduled" },
];

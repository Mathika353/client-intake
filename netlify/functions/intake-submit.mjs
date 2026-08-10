import { ONBOARDING_TASKS } from "./tasks-template.mjs";

// Handles both intake modes:
//   action: "create" - new client signs -> creates the Ops Dashboard row
//                        and all 26 real Onboarding Tasks in one go
//   action: "update" - existing client -> toggle individual task Done
//                        status, update dashboard links, or mark Fully
//                        Signed Up
//
// Required environment variables:
//   NOTION_API_KEY                  - same integration token used by the other TD Coaching tools
//   NOTION_OPS_DASHBOARD_DB_ID       - 7e107e2403d44fcc989bda7a3e9dbabf
//   NOTION_ONBOARDING_TASKS_DB_ID    - 44fdea6cb896406a9b4e29f1484674bc

const NOTION_VERSION = "2022-06-28";

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "Content-Type": "application/json" }
  });
}

async function notionRequest(apiKey, path, method, body) {
  const resp = await fetch("https://api.notion.com/v1" + path, {
    method,
    headers: {
      Authorization: "Bearer " + apiKey,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await resp.json();
  if (!resp.ok) {
    const err = new Error(data.message || "Notion API error");
    err.detail = data;
    throw err;
  }
  return data;
}

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Use POST" }, 405);
  }

  const NOTION_API_KEY = process.env.NOTION_API_KEY;
  const OPS_DB = process.env.NOTION_OPS_DASHBOARD_DB_ID;
  const TASKS_DB = process.env.NOTION_ONBOARDING_TASKS_DB_ID;

  if (!NOTION_API_KEY || !OPS_DB || !TASKS_DB) {
    return json({ error: "Client Intake isn't connected yet — missing Notion configuration." }, 500);
  }

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return json({ error: "Request body was not valid JSON" }, 400);
  }

  try {
    if (body.action === "create") {
      const name = (body.name || "").trim();
      if (!name) return json({ error: "Client name is required." }, 400);

      const properties = {
        Client: { title: [{ text: { content: name.slice(0, 2000) } }] },
        "CSA Owner": { rich_text: [{ text: { content: (body.csaOwner || "").slice(0, 2000) } }] }
      };
      if (body.signDate) {
        properties["Notes"] = {
          rich_text: [{ text: { content: "Signed " + body.signDate + (body.website ? " — " + body.website : "") } }]
        };
      }

      const clientPage = await notionRequest(NOTION_API_KEY, "/pages", "POST", {
        parent: { database_id: OPS_DB },
        properties
      });

      // Create all 26 real onboarding tasks, linked to the new client.
      const results = [];
      for (const t of ONBOARDING_TASKS) {
        const taskPage = await notionRequest(NOTION_API_KEY, "/pages", "POST", {
          parent: { database_id: TASKS_DB },
          properties: {
            Task: { title: [{ text: { content: t.task } }] },
            Client: { relation: [{ id: clientPage.id }] },
            "Sequence Order": { number: t.order },
            "Trigger Rule": { rich_text: [{ text: { content: t.trigger } }] },
            Done: { checkbox: false }
          }
        });
        results.push(taskPage.id);
      }

      return json({ success: true, clientId: clientPage.id, tasksCreated: results.length });
    }

    if (body.action === "toggleTask") {
      if (!body.taskId) return json({ error: "taskId is required" }, 400);
      await notionRequest(NOTION_API_KEY, "/pages/" + body.taskId, "PATCH", {
        properties: { Done: { checkbox: !!body.done } }
      });
      return json({ success: true });
    }

    if (body.action === "updateClient") {
      if (!body.clientId) return json({ error: "clientId is required" }, 400);

      const properties = {};
      const textFields = {
        kpiDashboards: "KPI Dashboards",
        preCoachingWorkbook: "Pre-Coaching Workbook",
        hygieneCalendar: "Hygiene Calendar",
        callReviewReports: "Call Review Reports"
      };
      for (const [key, propName] of Object.entries(textFields)) {
        if (typeof body[key] === "string") {
          properties[propName] = { rich_text: [{ text: { content: body[key].slice(0, 2000) } }] };
        }
      }
      if (typeof body.mondayDashboard === "string" && body.mondayDashboard.trim()) {
        properties["Monday Dashboard"] = { url: body.mondayDashboard.trim() };
      }
      if (typeof body.fullySignedUp === "boolean") {
        properties["Fully Signed Up"] = { checkbox: body.fullySignedUp };
      }

      if (Object.keys(properties).length === 0) {
        return json({ error: "Nothing to update" }, 400);
      }

      await notionRequest(NOTION_API_KEY, "/pages/" + body.clientId, "PATCH", { properties });
      return json({ success: true });
    }

    return json({ error: "action must be 'create', 'toggleTask', or 'updateClient'" }, 400);
  } catch (err) {
    console.error(err);
    return json({ error: err.message }, 500);
  }
};

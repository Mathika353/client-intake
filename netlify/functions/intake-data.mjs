// Serves live data from Notion — the current client list, and (given a
// client id) that client's real Onboarding Tasks with their Done status.
// This is what lets the intake tool avoid a hardcoded client array: the
// dropdown always reflects whoever's actually in Notion right now.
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

function plainTitle(prop) {
  if (!prop || !prop.title) return "";
  return prop.title.map((t) => t.plain_text).join("");
}

export default async (req) => {
  const NOTION_API_KEY = process.env.NOTION_API_KEY;
  const OPS_DB = process.env.NOTION_OPS_DASHBOARD_DB_ID;
  const TASKS_DB = process.env.NOTION_ONBOARDING_TASKS_DB_ID;

  if (!NOTION_API_KEY || !OPS_DB || !TASKS_DB) {
    return json({ configured: false, error: "Missing Notion configuration" }, 200);
  }

  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  try {
    if (action === "clients") {
      // Paginate through every client in the Ops Dashboard.
      let clients = [];
      let cursor = undefined;
      let hasMore = true;
      let pages = 0;

      while (hasMore && pages < 10) {
        const data = await notionRequest(NOTION_API_KEY, "/databases/" + OPS_DB + "/query", "POST", {
          page_size: 100,
          start_cursor: cursor,
          sorts: [{ property: "Client", direction: "ascending" }]
        });
        for (const page of data.results) {
          const name = plainTitle(page.properties["Client"]);
          if (name) clients.push({ id: page.id, name });
        }
        hasMore = data.has_more;
        cursor = data.next_cursor;
        pages += 1;
      }

      return json({ configured: true, clients });
    }

    if (action === "tasks") {
      const clientId = url.searchParams.get("clientId");
      if (!clientId) return json({ error: "clientId is required" }, 400);

      const data = await notionRequest(NOTION_API_KEY, "/databases/" + TASKS_DB + "/query", "POST", {
        page_size: 100,
        filter: { property: "Client", relation: { contains: clientId } },
        sorts: [{ property: "Sequence Order", direction: "ascending" }]
      });

      const tasks = data.results.map((page) => ({
        id: page.id,
        task: plainTitle(page.properties["Task"]),
        order: page.properties["Sequence Order"]?.number ?? null,
        trigger: page.properties["Trigger Rule"]?.rich_text?.map((t) => t.plain_text).join("") || "",
        done: !!page.properties["Done"]?.checkbox
      }));

      return json({ configured: true, tasks });
    }

    return json({ error: "action must be 'clients' or 'tasks'" }, 400);
  } catch (err) {
    console.error(err);
    return json({ error: err.message }, 500);
  }
};

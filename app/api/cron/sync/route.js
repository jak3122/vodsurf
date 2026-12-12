// Triggered by the Vercel schedule defined in vercel.json. It only kicks off the
// GitHub Actions workflow (workflow_dispatch) and returns immediately; the sync
// itself runs in Actions, which uploads the database release and redeploys.
//
// The workflow deliberately has no `schedule:` trigger: in a public repository,
// scheduled workflows are disabled after 60 days without repository activity.

export const revalidate = 0;

const GH_OWNER = "jak3122";
const GH_REPO = "vodsurf";
const GH_WORKFLOW = "daily-sync.yml";
const GH_REF = "main";

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET is not set; refusing to trigger the sync.");
    return Response.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
  }

  // Vercel automatically sends `Authorization: Bearer $CRON_SECRET` on cron requests.
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) {
    console.error("GH_DISPATCH_TOKEN is not set; cannot dispatch the sync workflow.");
    return Response.json({ error: "GH_DISPATCH_TOKEN is not configured" }, { status: 500 });
  }

  const url = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/actions/workflows/${GH_WORKFLOW}/dispatches`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "vodsurf-cron",
    },
    body: JSON.stringify({ ref: GH_REF }),
    cache: "no-store",
  });

  // GitHub answers 204 No Content on a successful dispatch.
  if (!response.ok) {
    const detail = await response.text();
    console.error(`workflow_dispatch failed (${response.status}): ${detail}`);
    return Response.json(
      { error: "Failed to dispatch workflow", status: response.status, detail },
      { status: 502 }
    );
  }

  console.log(`Dispatched ${GH_WORKFLOW} on ${GH_REF}.`);

  return Response.json(
    { dispatched: true, workflow: GH_WORKFLOW, ref: GH_REF, at: new Date().toISOString() },
    { status: 202 }
  );
}

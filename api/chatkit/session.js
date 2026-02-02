export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    const workflowId = process.env.OPENAI_WORKFLOW_ID;

    if (!apiKey) return res.status(500).json({ error: "Missing OPENAI_API_KEY env var" });
    if (!workflowId) return res.status(500).json({ error: "Missing OPENAI_WORKFLOW_ID env var" });

    // Vercel may give req.body already parsed; handle both cases safely:
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const deviceId = body.deviceId;

    if (!deviceId) {
      return res.status(400).json({ error: "Missing deviceId" });
    }

    // Create a ChatKit session (Beta) with your workflow ID
    const r = await fetch("https://yourdomain.com/wp-json/sprfc-assistant/v1/chatkit-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "OpenAI-Beta": "chatkit_beta=v1",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        user: deviceId,
        workflow: { id: workflowId },
      }),
    });

    const json = await r.json();

    if (!r.ok) {
      return res.status(r.status).json(json);
    }

    // Return only what the client needs
    return res.status(200).json({ client_secret: json.client_secret });
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}

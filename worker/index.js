export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS: يسمح للصفحة تكلم الـ Worker
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (url.pathname === "/api/notes" && request.method === "GET") {
      const { results } = await env.DB
        .prepare("SELECT id, text, created_at FROM notes ORDER BY id DESC")
        .all();
      return Response.json(results, { headers: cors });
    }

    if (url.pathname === "/api/notes" && request.method === "POST") {
      const body = await request.json();
      const text = (body.text || "").trim();
      if (!text) {
        return Response.json({ error: "empty" }, { status: 400, headers: cors });
      }
      await env.DB
        .prepare("INSERT INTO notes (text) VALUES (?)")
        .bind(text)
        .run();
      return Response.json({ ok: true }, { status: 201, headers: cors });
    }

    return Response.json({ error: "not found" }, { status: 404, headers: cors });
  },
};

// AI site builder — streams HTML from Lovable AI Gateway.
// Modes: "chat" (text -> HTML) and "vision" (image+text -> HTML).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are an expert front-end engineer. Generate a SINGLE complete HTML document (with <!doctype html>, <html>, <head>, <body>) using ONLY:
- Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
- Inline <style> for any extras
- Lucide icons via https://unpkg.com/lucide@latest if needed
The page must be modern, beautiful, mobile-responsive, accessible, with semantic HTML, a clear hero, and at least 3 sections. Use realistic placeholder content matching the user's request. Return ONLY the HTML — no prose, no markdown fences.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, prompt, imageBase64, lang } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");

    const langInstruction = lang === "th"
      ? "Write all on-page copy in Thai (ภาษาไทย)."
      : "Write all on-page copy in English.";

    type Msg = { role: string; content: unknown };
    const messages: Msg[] = [
      { role: "system", content: `${SYSTEM_PROMPT}\n${langInstruction}` },
    ];

    if (mode === "vision" && imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: `Analyze this screenshot and recreate the layout as a modern Tailwind page. Extra notes: ${prompt || "(none)"}` },
          { type: "image_url", image_url: { url: imageBase64 } },
        ],
      });
    } else {
      messages.push({ role: "user", content: `Build this site: ${prompt}` });
    }

    const model = mode === "vision" ? "google/gemini-2.5-flash" : "google/gemini-3-flash-preview";

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model, messages, stream: true }),
    });

    if (upstream.status === 429 || upstream.status === 402) {
      return new Response(JSON.stringify({ error: upstream.status === 429 ? "Rate limited" : "Credits exhausted" }), {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!upstream.ok || !upstream.body) {
      const t = await upstream.text();
      console.error("AI gateway error", upstream.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(upstream.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("build-site error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

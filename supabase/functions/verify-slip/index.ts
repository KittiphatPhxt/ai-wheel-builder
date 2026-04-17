// AI Slip pre-check via Gemini Vision through Lovable AI Gateway.
// Returns: { detected_amount, detected_receiver, detected_date, confidence, notes }
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { imageBase64, expectedAmount, expectedReceiver } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");
    if (!imageBase64) throw new Error("imageBase64 required");

    const tools = [{
      type: "function",
      function: {
        name: "report_slip",
        description: "Report what was detected on the Thai PromptPay payment slip image.",
        parameters: {
          type: "object",
          properties: {
            detected_amount: { type: "number", description: "Numeric amount in THB visible on the slip." },
            detected_receiver: { type: "string", description: "Receiver/recipient name shown on the slip." },
            detected_date: { type: "string", description: "Transaction date/time as visible on the slip." },
            confidence: { type: "number", description: "0..1 confidence the slip matches expected amount AND receiver." },
            notes: { type: "string", description: "Short reasoning or warnings (mismatch, blurry, etc.)." },
          },
          required: ["detected_amount", "detected_receiver", "detected_date", "confidence", "notes"],
          additionalProperties: false,
        },
      },
    }];

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You verify Thai PromptPay payment slips. Expected amount: ${expectedAmount} THB. Expected receiver: ${expectedReceiver}. Read the slip carefully (Thai or English text). Confidence should be HIGH (>=0.85) ONLY if the visible amount equals the expected amount AND the receiver name matches the expected receiver. If either mismatches or is unreadable, lower the confidence and explain in notes.`,
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this slip and call report_slip." },
              { type: "image_url", image_url: { url: imageBase64 } },
            ],
          },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "report_slip" } },
      }),
    });

    if (upstream.status === 429 || upstream.status === 402) {
      return new Response(JSON.stringify({ error: upstream.status === 429 ? "Rate limited" : "Credits exhausted" }), {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!upstream.ok) {
      const t = await upstream.text();
      console.error("verify-slip upstream error", upstream.status, t);
      return new Response(JSON.stringify({ error: "AI verify failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await upstream.json();
    const call = data?.choices?.[0]?.message?.tool_calls?.[0];
    if (!call?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI returned no structured result" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const parsed = JSON.parse(call.function.arguments);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("verify-slip error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

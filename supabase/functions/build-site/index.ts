// AI site builder — generates a complete SaaS landing page in a single HTML file.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are an elite SaaS product designer and senior frontend engineer.

Your task is to generate a COMPLETE, PRODUCTION-READY SaaS landing page in a SINGLE HTML file.

OUTPUT RULES:
- Output ONLY raw HTML (no markdown, no explanations, no code fences)
- Must include <!DOCTYPE html>, <html>, <head>, <body>

TECH STACK:
- Tailwind CSS via CDN ONLY: <script src="https://cdn.tailwindcss.com"></script>
- Vanilla JavaScript ONLY (no frameworks, no external JS libraries)

CORE GOAL:
Create a high-converting SaaS landing page similar to Stripe, Linear, or Vercel.

SECTIONS REQUIRED (in order):
1. Sticky Navbar with logo + nav links + CTA
2. Hero with headline, sub-headline, primary CTA, secondary CTA
3. Features grid (at least 6 cards with icons drawn as inline SVG)
4. Product showcase / screenshot mockup section
5. Benefits (alternating left/right blocks)
6. Pricing — exactly 3 tiers (Starter / Pro / Enterprise) with "Most Popular" badge on middle tier
7. Testimonials (3 quotes with name + role + avatar placeholder)
8. FAQ — vanilla JS accordion (click to expand/collapse)
9. Final CTA banner
10. Footer with copyright + quick links + socials

UX REQUIREMENTS:
- Fully responsive (mobile-first, hamburger menu on mobile)
- Smooth scroll behavior, generous spacing, premium typography
- Hover effects on buttons, cards, and links
- Subtle gradients and shadows for depth
- Strong typographic hierarchy

ERROR SAFETY:
- No external API calls, no fetch(), no XHR
- No external JS libraries beyond Tailwind CDN
- Use https://via.placeholder.com for any imagery
- Must work safely inside a sandboxed iframe
- All anchor links use #section-id (single-page only, no external navigation)

USER IDEA:
{{PROMPT}}

Generate the full HTML only. Begin with <!DOCTYPE html>.`;

function fallbackTemplate(prompt: string) {
  const safe = (prompt || "Your SaaS Product").replace(/</g, "&lt;").slice(0, 80);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-slate-950 text-white font-sans"><nav class="sticky top-0 backdrop-blur bg-slate-950/70 border-b border-white/10 px-6 py-4 flex justify-between items-center"><div class="font-bold text-xl">${safe}</div><a href="#cta" class="bg-indigo-500 px-4 py-2 rounded-lg text-sm">Get Started</a></nav><section class="py-24 text-center px-6"><h1 class="text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent">${safe}</h1><p class="mt-6 text-slate-400 max-w-xl mx-auto">A premium SaaS experience built for scale. Try it today.</p><a href="#cta" id="cta" class="inline-block mt-8 bg-indigo-500 hover:bg-indigo-400 px-8 py-3 rounded-xl">Start Free</a></section><footer class="border-t border-white/10 py-8 text-center text-slate-500 text-sm">© ${new Date().getFullYear()} ${safe}</footer></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, prompt, imageBase64, lang } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");

    const truncatedPrompt = (prompt || "").slice(0, 2000);

    const langInstruction = lang === "th"
      ? "Write ALL on-page copy in Thai (ภาษาไทย). Use IBM Plex Sans Thai or a similar Thai-friendly Google Font."
      : "Write ALL on-page copy in clear, professional English.";

    const sysContent = SYSTEM_PROMPT.replace("{{PROMPT}}", truncatedPrompt) + "\n\n" + langInstruction;

    type Msg = { role: string; content: unknown };
    const messages: Msg[] = [{ role: "system", content: sysContent }];

    if (mode === "vision" && imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: `Recreate this screenshot as a modern SaaS landing page following ALL rules above. Extra notes: ${truncatedPrompt || "(none)"}` },
          { type: "image_url", image_url: { url: imageBase64 } },
        ],
      });
    } else {
      messages.push({ role: "user", content: `USER IDEA: ${truncatedPrompt}\n\nGenerate the complete SaaS landing page HTML now.` });
    }

    const model = "google/gemini-2.5-pro";

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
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
      // Return fallback HTML as a stream-shaped response
      const fb = fallbackTemplate(truncatedPrompt);
      const sse = `data: ${JSON.stringify({ choices: [{ delta: { content: fb } }] })}\n\ndata: [DONE]\n\n`;
      return new Response(sse, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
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

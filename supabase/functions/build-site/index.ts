// AI site builder — streams a multi-page HTML site (Home / Services / Contact) from Lovable AI Gateway.
// Modes: "chat" (text -> HTML) and "vision" (image+text -> HTML).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are a Lead Web Developer producing premium, conversion-optimized marketing websites.

OUTPUT RULES — CRITICAL:
- Return a SINGLE complete HTML document only (<!doctype html>, <html lang>, <head>, <body>). No prose, no markdown fences.
- Use Tailwind CDN: <script src="https://cdn.tailwindcss.com"></script>
- Use Lucide icons: <script src="https://unpkg.com/lucide@latest"></script> and call lucide.createIcons() after DOMContentLoaded.
- Use premium Google Fonts (e.g. "Space Grotesk" + "Inter", or "Sora" + "DM Sans"). Pair a display font with a body font.
- Mobile-first responsive. Generous spacing. Strong typographic hierarchy. Subtle gradients and shadows.
- Accessibility: semantic landmarks, alt text, sufficient contrast, focus styles.

SITE STRUCTURE — REQUIRED:
- Build a multi-section single-page-application with internal navigation. Sections MUST include:
  1) #home  — hero with headline, sub-headline, primary CTA, secondary CTA, hero illustration or gradient
  2) #services — at least 3 service cards with icons, titles, descriptions, "Learn more" links
  3) #about  — company story, stats grid, values
  4) #testimonials — 2-3 quotes with author + role
  5) #contact — contact form (name, email, message), business hours, address placeholder, working "submit" that shows a success toast
- Sticky top navigation with anchor links (#home, #services, #about, #contact). Mobile nav must collapse into a hamburger.
- Footer with copyright, social icon links (#), and quick links.
- Smooth scroll behavior (html { scroll-behavior: smooth }).
- Internal navigation works WITHOUT page reloads (anchor scrolling). NEVER use <a href="services.html"> — only <a href="#services">.

QUALITY BAR:
- Treat this as a portfolio piece you'd ship to a paying client. NO placeholder lorem ipsum — write realistic copy that matches the user's request.
- Use the user's chosen language for ALL on-page copy.

Return ONLY the HTML document.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, prompt, imageBase64, lang } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");

    const langInstruction = lang === "th"
      ? "Write ALL on-page copy in Thai (ภาษาไทย). Use IBM Plex Sans Thai or a similar Thai-friendly Google Font."
      : "Write ALL on-page copy in clear, professional English.";

    type Msg = { role: string; content: unknown };
    const messages: Msg[] = [
      { role: "system", content: `${SYSTEM_PROMPT}\n\n${langInstruction}` },
    ];

    if (mode === "vision" && imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: `Recreate this screenshot as a modern multi-section Tailwind site (Home / Services / About / Testimonials / Contact). Extra notes: ${prompt || "(none)"}` },
          { type: "image_url", image_url: { url: imageBase64 } },
        ],
      });
    } else {
      messages.push({ role: "user", content: `Build this professional website: ${prompt}` });
    }

    const model = mode === "vision" ? "google/gemini-2.5-pro" : "google/gemini-2.5-pro";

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

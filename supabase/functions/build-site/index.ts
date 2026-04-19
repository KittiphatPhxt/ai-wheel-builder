// AI site builder — returns split files {index.html, styles.css, script.js} as JSON.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_TYPE_GUIDE: Record<string, string> = {
  landing: "A focused, high-conversion LANDING PAGE with one primary call-to-action.",
  business: "A multi-section BUSINESS WEBSITE: services, about, team, contact form, testimonials.",
  saas: "A SaaS PRODUCT site: hero with product demo, features, pricing tiers, testimonials, FAQ, CTA.",
  ecommerce: "An E-COMMERCE storefront: hero, featured product grid (cards with image+price+'Add to cart' button wired to JS), category filters, testimonials, footer.",
};

function basePrompt(siteType: string, dbEnabled: boolean, dbNote: string) {
  const dbBlock = dbEnabled
    ? `\nDATABASE INTEGRATION GUIDE:
- The user wants mock backend integration. Inside script.js, include a clearly-commented MOCK DB layer using window.localStorage (key prefix: "app_db_").
- Provide CRUD helpers (db.create / db.read / db.update / db.remove) and wire at least one form/button on the page to use them with toast-style feedback.
- Add an HTML comment block at top of index.html explaining how to swap mock DB for a real REST API.
- User instructions for schema/API: ${dbNote || "(none)"}\n`
    : "";

  return `You are an elite SaaS product designer and senior frontend engineer.

Your task is to generate a COMPLETE, PRODUCTION-READY website split into THREE files.

${SITE_TYPE_GUIDE[siteType] || SITE_TYPE_GUIDE.landing}
${dbBlock}
OUTPUT FORMAT — CRITICAL:
You MUST call the function "emit_site" with a JSON object:
{
  "files": {
    "index.html": "<full HTML document>",
    "styles.css": "<custom css>",
    "script.js": "<vanilla js>"
  }
}
Do NOT output markdown, prose, or code fences. Use ONLY the function call.

STRICT RULES:
- index.html MUST contain <!DOCTYPE html>, <html>, <head>, <body>
- index.html MUST include <script src="https://cdn.tailwindcss.com"></script> in <head>
- index.html MUST include <link rel="stylesheet" href="styles.css"> in <head>
- index.html MUST include <script src="script.js" defer></script> in <head>
- DO NOT put inline <style> blocks or inline <script> blocks inside index.html (besides the Tailwind CDN tag and the script.js link)
- styles.css = ONLY custom CSS (animations, custom utilities — Tailwind handles the rest)
- script.js = ALL interactive JavaScript (vanilla only, no libraries)

REQUIRED SECTIONS (all must work, no dead buttons):
1. Sticky Navbar with logo + links + mobile hamburger toggle (JS-driven open/close)
2. Hero with headline, sub-headline, primary CTA (smooth-scrolls to a section)
3. Features grid — minimum 6 cards with inline SVG icons
4. Product / showcase section
5. Pricing — exactly 3 tiers (Starter / Pro / Enterprise) with "Most Popular" badge on middle tier
6. Testimonials — 3 quotes
7. FAQ — JS accordion (click question to expand/collapse the answer)
8. Contact / signup FORM with JS submit handler (preventDefault + show success message inline)
9. Final CTA banner
10. Footer with working anchor links to sections above

UX:
- Fully responsive (mobile-first), hamburger on mobile
- Smooth-scroll behavior for anchor clicks (handle in script.js)
- Hover effects on buttons & cards
- Premium typography, generous spacing, subtle gradients/shadows
- Use https://via.placeholder.com for any imagery

SAFETY:
- No fetch, no XHR, no external APIs, no external JS libraries
- Must run safely inside a sandboxed iframe
- All anchor links use #section-id (single-page only)

USER IDEA:
{{PROMPT}}

Now call emit_site with the three files.`;
}

function fallbackFiles(prompt: string) {
  const safe = (prompt || "Your SaaS Product").replace(/</g, "&lt;").slice(0, 80);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safe}</title>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="styles.css">
<script src="script.js" defer></script>
</head>
<body class="bg-slate-950 text-white font-sans">
<nav class="sticky top-0 backdrop-blur bg-slate-950/70 border-b border-white/10 px-6 py-4 flex justify-between items-center">
  <div class="font-bold text-xl">${safe}</div>
  <a href="#cta" class="bg-indigo-500 px-4 py-2 rounded-lg text-sm hover:bg-indigo-400">Get Started</a>
</nav>
<section class="py-24 text-center px-6">
  <h1 class="text-5xl md:text-7xl font-extrabold gradient-text">${safe}</h1>
  <p class="mt-6 text-slate-400 max-w-xl mx-auto">A premium experience built for scale.</p>
  <a href="#cta" id="cta" class="inline-block mt-8 bg-indigo-500 hover:bg-indigo-400 px-8 py-3 rounded-xl">Start Free</a>
</section>
<footer class="border-t border-white/10 py-8 text-center text-slate-500 text-sm">© ${new Date().getFullYear()} ${safe}</footer>
</body>
</html>`;
  const css = `.gradient-text{background:linear-gradient(90deg,#818cf8,#f472b6);-webkit-background-clip:text;background-clip:text;color:transparent}`;
  const js = `document.addEventListener('click',(e)=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);const el=document.getElementById(id);if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'});}});`;
  return { "index.html": html, "styles.css": css, "script.js": js };
}

function ensureValidFiles(files: Record<string, string> | undefined, prompt: string) {
  if (!files || typeof files !== "object") return fallbackFiles(prompt);
  let html = String(files["index.html"] || "").trim();
  let css = String(files["styles.css"] || "").trim();
  let js = String(files["script.js"] || "").trim();

  if (!html || html.length < 50) return fallbackFiles(prompt);

  // Auto-wrap fragment if no <html>
  if (!/<html[\s>]/i.test(html)) {
    html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script src="https://cdn.tailwindcss.com"></script><link rel="stylesheet" href="styles.css"><script src="script.js" defer></script></head><body>${html}</body></html>`;
  } else {
    // Inject Tailwind CDN if missing
    if (!/cdn\.tailwindcss\.com/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (m) => `${m}\n<script src="https://cdn.tailwindcss.com"></script>`);
    }
    // Inject styles.css link if missing
    if (!/href=["']styles\.css["']/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (m) => `${m}\n<link rel="stylesheet" href="styles.css">`);
    }
    // Inject script.js link if missing
    if (!/src=["']script\.js["']/i.test(html)) {
      html = html.replace(/<\/head>/i, `<script src="script.js" defer></script></head>`);
    }
  }

  return { "index.html": html, "styles.css": css, "script.js": js };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      mode = "chat",
      prompt = "",
      imageBase64,
      lang = "en",
      siteType = "landing",
      dbEnabled = false,
      dbNote = "",
    } = body;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");

    const truncatedPrompt = String(prompt || "").slice(0, 2000);
    const truncatedDbNote = String(dbNote || "").slice(0, 500);

    const langInstruction = lang === "th"
      ? "Write ALL on-page copy in Thai (ภาษาไทย). Use IBM Plex Sans Thai or a Thai-friendly Google Font."
      : "Write ALL on-page copy in clear, professional English.";

    const sysContent = basePrompt(siteType, !!dbEnabled, truncatedDbNote)
      .replace("{{PROMPT}}", truncatedPrompt) + "\n\n" + langInstruction;

    type Msg = { role: string; content: unknown };
    const messages: Msg[] = [{ role: "system", content: sysContent }];

    if (mode === "vision" && imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: `Recreate this screenshot as a website following ALL rules. Extra notes: ${truncatedPrompt || "(none)"}` },
          { type: "image_url", image_url: { url: imageBase64 } },
        ],
      });
    } else {
      messages.push({ role: "user", content: `USER IDEA: ${truncatedPrompt}\n\nNow call emit_site with the three files.` });
    }

    const tools = [
      {
        type: "function",
        function: {
          name: "emit_site",
          description: "Emit the generated website as three files.",
          parameters: {
            type: "object",
            properties: {
              files: {
                type: "object",
                properties: {
                  "index.html": { type: "string" },
                  "styles.css": { type: "string" },
                  "script.js": { type: "string" },
                },
                required: ["index.html", "styles.css", "script.js"],
                additionalProperties: false,
              },
            },
            required: ["files"],
            additionalProperties: false,
          },
        },
      },
    ];

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages,
        tools,
        tool_choice: { type: "function", function: { name: "emit_site" } },
      }),
    });

    if (upstream.status === 429 || upstream.status === 402) {
      return new Response(JSON.stringify({ error: upstream.status === 429 ? "Rate limited" : "Credits exhausted" }), {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error("AI gateway error", upstream.status, errText);
      return new Response(JSON.stringify({ files: fallbackFiles(truncatedPrompt), fallback: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await upstream.json();
    const toolCall = data?.choices?.[0]?.message?.tool_calls?.[0];
    let files: Record<string, string> | undefined;
    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        files = parsed?.files;
      } catch (e) {
        console.error("Tool arguments parse failed:", e);
      }
    }

    const safeFiles = ensureValidFiles(files, truncatedPrompt);
    return new Response(JSON.stringify({ files: safeFiles, fallback: !files }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("build-site error:", e);
    return new Response(JSON.stringify({ files: fallbackFiles(""), error: e instanceof Error ? e.message : "Unknown" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

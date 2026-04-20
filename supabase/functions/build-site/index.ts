// AI SITE BUILDER — PRODUCTION READY (FAST + PRO + RETRY + MULTI MODEL)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/** =========================
 * UTIL
 ========================= */

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

function fallbackFiles() {
  return {
    "index.html": "<html><body><h1>Fallback</h1></body></html>",
    "styles.css": "",
    "script.js": ""
  };
}

function ensureValidFiles(files: any) {
  if (!files || !files["index.html"]) return null;
  return files;
}

function getCategoryPrompt(siteType: string, dbEnabled: boolean) {
  const adminFeature = dbEnabled ? `\n  - ADMIN & AUTH: Include a "Login / Register" modal. Once logged in as admin, show an "Admin Dashboard" (e.g., viewing customer queues, managing products, checking revenue/expenses). Add a floating button to easily toggle between "User View" and "Admin View" for demo purposes.` : '';

  switch(siteType) {
    case 'ecommerce':
      return `[CATEGORY: E-Commerce Store]
- ARCHITECTURE: Storefront layout. Top navbar with search bar, user icon, and a cart icon with a badge counter.
- FEATURES: Promotional hero banner. Product categories. A grid of product cards (image, price, title, 'Add to Cart' button).${adminFeature}
- INTERACTIVITY: Clicking 'Add to Cart' MUST animate the cart icon and increase the number badge. Add a simulated cart modal that slides in when clicking the cart icon.`;
    case 'saas':
      return `[CATEGORY: SaaS Web Application / Dashboard]
- ARCHITECTURE: App interface. A fixed left sidebar navigation and a main content area.
- FEATURES: Dashboard layout. Top row of KPI stat cards (e.g., Total Revenue, Active Users). A section with simulated charts or progress bars. A data table showing recent activities or users.${adminFeature}
- INTERACTIVITY: Clicking sidebar links should highlight the active state and smoothly swap the main content area (simulate multi-page using JS hide/show).`;
    case 'business':
      return `[CATEGORY: Corporate Business Website]
- ARCHITECTURE: Multi-section professional corporate site.
- FEATURES: 
  1. Professional Hero with mission statement.
  2. "About Us" section detailing company history and values.
  3. "Services/Solutions" section.
  4. "Our Team" grid with profile cards.
  5. "Contact Us" section with a functional form and simulated map.${adminFeature}
- INTERACTIVITY: Smooth scrolling navbar. The Contact form must simulate submission with a success message. (This should feel like a comprehensive company profile, not just a landing page).`;
    case 'landing':
    default:
      return `[CATEGORY: High-Converting Landing Page]
- ARCHITECTURE: Single-page scroll designed to convert visitors.
- FEATURES: 
  1. Massive Hero section with a bold hook, subheadline, and primary CTA button.
  2. "Social Proof" (simulated logos of trusted companies).
  3. "Features/Benefits" grid highlighting value.
  4. "Pricing Tables" (3 tiers, highlighted middle tier).
  5. "FAQ" accordion.${adminFeature}
- INTERACTIVITY: FAQ items MUST expand/collapse on click. CTAs should trigger a modal (e.g., 'Get Started' form).`;
  }
}

/** =========================
 * PROMPT OPTIMIZER (เร็ว)
 ========================= */
function fastOptimizePrompt(prompt: string, siteType: string, dbEnabled: boolean, dbNote: string, lang: string, color: string = 'auto', theme: string = 'auto') {
  const categoryDetails = getCategoryPrompt(siteType, dbEnabled);

  let dbInstructions = '';
  if (dbEnabled) {
    dbInstructions = `\n[DATABASE & FULLSTACK REQUIREMENT]
- IMPORTANT: You MUST build a simulated fullstack application using \`localStorage\` as the mock database.
- AUTHENTICATION: You MUST write the Javascript code in script.js to make the Login/Register forms actually work. If the user clicks Login, it MUST save to localStorage and show a logged-in state in the UI.
- DEMO CREDENTIALS: You MUST display a "Demo Login" hint visibly on the UI near the login form (e.g., Email: admin@demo.com, Pass: admin123) AND in the Developer API Guide so the user knows exactly what to type.
- CRUD OPERATIONS: The core feature (e.g., booking queues, cart items, user data) MUST save, read, update, and delete from \`localStorage\` using Javascript.
- DEV GUIDE: Create a visually distinct "Developer API Guide" section at the bottom of the page. It MUST contain code snippets (wrapped in overflow-x-auto to prevent layout breaks) and instructions explaining how a developer can replace the \`localStorage\` logic with a real backend.
${dbNote ? `- Additional Database Schema/API Notes: ${dbNote}` : ''}`;
  }

  let langInstruction = lang === 'th' ? '- Create content in Thai language (ภาษาไทย)' : '- Create content in English language';
  let styleInstruction = '';
  if (color !== 'auto' || theme !== 'auto') {
    styleInstruction = `\n[DESIGN SPECIFICATIONS]
- Theme/Style: ${theme !== 'auto' ? theme : 'Modern and Clean'}
- Primary Color: ${color !== 'auto' ? color : 'AI choice'}
You MUST strictly follow these design specifications. Ensure the color palette heavily features the Primary Color and the overall UI strictly adheres to the Theme/Style.`;
  }

  return `
You are a WORLD-CLASS PRODUCT MANAGER and FRONTEND ENGINEER.

USER REQUEST:
${prompt}

CREATIVE DIRECTION (AUTO-FILL):
If the user's request is short or lacks detail (e.g., "coffee shop"), you MUST expand it. Invent a premium brand name, choose a modern color palette, write engaging marketing copy (DO NOT use Lorem Ipsum), and design a complete experience.

${categoryDetails}

CRITICAL REQUIREMENTS:
1. FUNCTIONALITY (MANDATORY JAVASCRIPT): It MUST NOT be a static demo. EVERY SINGLE BUTTON, link, and the hamburger menu MUST have an interactive behavior written in script.js. You MUST write Javascript to toggle the mobile menu visibility when the hamburger icon is clicked. IF YOU USE <form>, YOU MUST use e.preventDefault() in script.js to stop page reloads. DO NOT LEAVE ANY DEAD BUTTONS.
2. RESPONSIVENESS: Perfectly responsive on all devices. Use Tailwind mobile-first classes (sm:, md:, lg:). The mobile hamburger menu MUST be functional and correctly hidden/shown using Javascript. Modals/Popups MUST be perfectly centered using 'fixed inset-0 flex items-center justify-center z-50' with a dark overlay ('bg-black/50').
3. DESIGN: Add animations, gradients, glassmorphism. Use icons (lucide or svg). Make it visually stunning. DO NOT make buttons expand drastically on click. Ensure code blocks use overflow-x-auto.
4. PERFORMANCE: Write concise, efficient code. Avoid redundant comments and unnecessary whitespace to maximize generation speed.
${langInstruction}${dbInstructions}${styleInstruction}

OUTPUT JSON ONLY:
{
 "files": {
  "index.html": "...",
  "styles.css": "...",
  "script.js": "..."
 }
}
`;
}

/** =========================
 * PRO PROMPT (สวยจัด)
 ========================= */
function proPrompt(prompt: string, siteType: string, dbEnabled: boolean, dbNote: string, lang: string, color: string = 'auto', theme: string = 'auto') {
  const categoryDetails = getCategoryPrompt(siteType, dbEnabled);

  let dbInstructions = '';
  if (dbEnabled) {
    dbInstructions = `\n[DATABASE & FULLSTACK REQUIREMENT]
- IMPORTANT: You MUST build a simulated fullstack application using \`localStorage\` as the mock database.
- AUTHENTICATION: You MUST write the Javascript code in script.js to make the Login/Register forms actually work. If the user clicks Login, it MUST save to localStorage and show a logged-in state in the UI.
- DEMO CREDENTIALS: You MUST display a "Demo Login" hint visibly on the UI near the login form (e.g., Email: admin@demo.com, Pass: admin123) AND in the Developer API Guide so the user knows exactly what to type.
- CRUD OPERATIONS: The core feature (e.g., booking queues, cart items, user data) MUST save, read, update, and delete from \`localStorage\` using Javascript.
- DEV GUIDE: Create a visually distinct "Developer API Guide" section at the bottom of the page. It MUST contain code snippets (wrapped in overflow-x-auto to prevent layout breaks) and instructions explaining how a developer can replace the \`localStorage\` logic with a real backend.
${dbNote ? `- Additional Database Schema/API Notes: ${dbNote}` : ''}`;
  }

  let langInstruction = lang === 'th' ? '- The website content MUST be in Thai language (ภาษาไทย).' : '- The website content MUST be in English language.';
  let styleInstruction = '';
  if (color !== 'auto' || theme !== 'auto') {
    styleInstruction = `\n[DESIGN SPECIFICATIONS]
- Theme/Style: ${theme !== 'auto' ? theme : 'Modern and Clean'}
- Primary Color: ${color !== 'auto' ? color : 'AI choice'}
You MUST strictly follow these design specifications. Ensure the color palette heavily features the Primary Color and the overall UI strictly adheres to the Theme/Style.`;
  }

  return `
You are an ELITE FRONTEND ENGINEER and CREATIVE DIRECTOR.

USER REQUEST:
${prompt}

CREATIVE DIRECTION (AUTO-FILL):
If the user's request is short (e.g., "coffee shop"), you MUST act as a creative director. Expand the idea, invent a catchy premium brand name, select a cohesive modern color palette, write professional and engaging copy (NO Lorem Ipsum), and build a complete product.

${categoryDetails}

CRITICAL FUNCTIONALITY (NO FAKE DEMOS):
- MANDATORY JAVASCRIPT: EVERY SINGLE BUTTON, link, and the hamburger menu MUST have interactive behaviors (modals, alerts, state changes, smooth scroll, toggling mobile menu) implemented in script.js. Do not leave any dead buttons.
- HAMBURGER MENU: You MUST write the Javascript to toggle the visibility of the mobile menu when the hamburger icon is clicked.
- FORM HANDLING: If you use <form> tags, you MUST attach submit event listeners in script.js and call \`event.preventDefault()\` to stop page reloads, then update the UI (e.g. close modal, show success).
- DO NOT just make it look good; make it FEEL like a working application/site. YOU MUST WRITE THE JAVASCRIPT TO MAKE ALL BUTTONS WORK.

FLAWLESS RESPONSIVENESS & LAYOUT:
- Mobile-first approach using Tailwind. Ensure the site looks perfect on all screen sizes.
- Implement a fully functional mobile hamburger menu that opens and closes correctly on smaller screens.
- Flex/Grid layouts MUST stack gracefully on mobile.
- MODALS & POPUPS: MUST be perfectly centered on screen. You MUST wrap modals in a 'fixed inset-0 flex items-center justify-center z-[9999] bg-black/60 backdrop-blur-sm' container. The modal card inside MUST have 'relative w-full max-w-md mx-4 z-10'.

PREMIUM UX/UI:
- Glassmorphism + gradient background.
- Floating elements + blur + glow.
- Smooth animations (hover, scroll reveal).
- Icon system (SVG or Lucide via CDN).
- Fancy buttons (gradient + shadow + subtle hover effect). DO NOT make buttons expand drastically on click.
${langInstruction}${dbInstructions}${styleInstruction}

TECH:
- Tailwind CDN
- Custom CSS animations
- Vanilla JS interactions (Modular and clean)
- PERFORMANCE: Write concise, efficient code. Avoid redundant comments and unnecessary whitespace to maximize generation speed.

OUTPUT STRICT JSON:
{
 "files": {
  "index.html": "...",
  "styles.css": "...",
  "script.js": "..."
 }
}
`;
}

/** =========================
 * GEMINI
 ========================= */
async function gemini(apiKey: string, prompt: string, imageBase64?: string) {
  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64) {
    const match = imageBase64.match(/^data:(image\/[a-zA-Z]+);base64,(.*)$/);
    if (match) {
      parts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2]
        }
      });
    }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    }
  );

  const json = await res.json();
  if (json.error) console.error("Gemini Error:", json.error);
  return json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

/** =========================
 * MISTRAL (fallback)
 ========================= */
async function mistral(apiKey: string, prompt: string) {
  const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "mistral-small",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    })
  });

  const json = await res.json();
  if (json.error) console.error("Mistral Error:", json.error);
  return json?.choices?.[0]?.message?.content || "";
}

/** =========================
 * PARSER (กัน JSON พัง)
 ========================= */
function parseJSON(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {}
    }
  }
  return null;
}

/** =========================
 * RETRY SYSTEM
 ========================= */
async function generateWithRetry({
  prompt,
  geminiKey,
  mistralKey,
  mode,
  siteType,
  dbEnabled,
  dbNote,
  lang,
  imageBase64,
  color,
  theme
}: any) {

  const buildPrompt =
    mode === "chat" // if frontend sends mode="chat", it's fast
      ? fastOptimizePrompt(prompt, siteType, dbEnabled, dbNote, lang, color, theme)
      : proPrompt(prompt, siteType, dbEnabled, dbNote, lang, color, theme); // mode="vision" or others use proPrompt

  // 🔁 try 3 รอบ
  for (let i = 0; i < 3; i++) {
    try {
      const text = await gemini(geminiKey, buildPrompt, imageBase64);
      const parsed = parseJSON(text);

      if (parsed?.files) return parsed.files;

    } catch {}

    await sleep(1000);
  }

  // 🔁 fallback → mistral
  if (mistralKey) {
    try {
      // Mistral fallback doesn't support our base64 image passing in this simple setup
      const text = await mistral(mistralKey, buildPrompt);
      const parsed = parseJSON(text);
      if (parsed?.files) return parsed.files;
    } catch {}
  }

  return fallbackFiles();
}

/** =========================
 * SERVER
 ========================= */
Deno.serve(async (req) => {

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();

    const {
      prompt = "",
      mode = "chat", // chat | vision
      siteType = "landing",
      dbEnabled = false,
      dbNote = "",
      lang = "th",
      imageBase64,
      color = "auto",
      theme = "auto"
    } = body;

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    const mistralKey = Deno.env.get("MISTRAL_API_KEY");

    if (!geminiKey) throw new Error("Missing GEMINI_API_KEY");

    const files = await generateWithRetry({
      prompt,
      geminiKey,
      mistralKey,
      mode,
      siteType,
      dbEnabled,
      dbNote,
      lang,
      imageBase64,
      color,
      theme
    });

    return new Response(JSON.stringify({ files }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({
      error: String(err)
    }), {
      status: 500,
      headers: corsHeaders
    });
  }
});
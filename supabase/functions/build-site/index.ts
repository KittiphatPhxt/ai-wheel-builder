// AI SITE BUILDER — 4-AGENT SYSTEM (PRODUCTION READY)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/** =========================
 * UTILS
 * ========================= */
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

function parseJSON(text: string) {
  try { return JSON.parse(text); } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) { try { return JSON.parse(match[0]); } catch {} }
  }
  return null;
}

function fallbackFiles(errorMsg?: string) {
  return {
    "index.html": `<html><body><h1>Error Generation</h1><p>Please try again or contact support.</p><p style="color:red;font-size:12px;">${errorMsg || 'Unknown error'}</p></body></html>`,
    "styles.css": "body { font-family: sans-serif; padding: 2rem; text-align: center; }",
    "script.js": "console.log('Error loaded');"
  };
}

/** =========================
 * API CLIENTS
 * ========================= */

// 1. GROQ API (Agent 1: Visionary)
async function callGroq(apiKey: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: "You are an elite product manager and visionary. Expand short prompts into detailed business plans." },
        { role: "user", content: prompt }
      ]
    })
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errorText}`);
  }
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq returned empty response");
  return text;
}

// 2. HUGGING FACE API (Agent 2: Architect)
async function callHuggingFace(apiKey: string, prompt: string): Promise<string> {
  // Using Qwen or Llama via Inference API (may need formatting adjustments depending on model, using Mistral via text-generation)
  const res = await fetch("https://api-inference.huggingface.co/models/mistralai/Mixtral-8x7B-Instruct-v0.1", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 1500, return_full_text: false } })
  });
  if (!res.ok) throw new Error("HF failed: " + await res.text());
  const json = await res.json();
  let text = Array.isArray(json) ? json[0].generated_text : json.generated_text;
  return text;
}

// 3. GEMINI API (Agent 3: UI Engineer & Fallback)
// With retry logic for 503 errors
async function callGemini(apiKey: string, prompt: string, retries: number = 3, isJson: boolean = false): Promise<string> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: isJson ? "application/json" : "text/plain" }
        })
      });
      
      // Handle 503 with retry
      if (res.status === 503) {
        if (attempt < retries) {
          const waitTime = Math.pow(2, attempt - 1) * 2000; // 2s, 4s, 8s
          console.warn(`Gemini 503 (attempt ${attempt}/${retries}). Waiting ${waitTime}ms...`);
          await sleep(waitTime);
          continue;
        } else {
          throw new Error(`Gemini API error (503): Service unavailable after ${retries} retries`);
        }
      }
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${errorText}`);
      }
      
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) {
        console.error("Gemini response structure:", JSON.stringify(json).substring(0, 500));
        throw new Error("Gemini returned empty or malformed response");
      }
      
      return text;
    } catch (error) {
      if (attempt === retries) throw error;
      // Continue to next retry
    }
  }
  
  throw new Error("Gemini API: All retries exhausted");
}

// 4. MISTRAL API (Agent 4: Logic Coder)
async function callMistral(apiKey: string, prompt: string, isJson: boolean = false): Promise<string> {
  const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "mistral-small-latest",
      messages: [{ role: "user", content: prompt }],
      ...(isJson ? { response_format: { type: "json_object" } } : {})
    })
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Mistral API error (${res.status}): ${errorText}`);
  }
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Mistral returned empty response");
  return text;
}

/** =========================
 * 4-AGENT WORKFLOW
 * ========================= */
async function generate4AgentTeam({ prompt, keys, siteType, lang, color, theme }: any) {
  // Validate required inputs
  if (!prompt || prompt.trim() === "") {
    console.error("Empty prompt provided to generate4AgentTeam");
    throw new Error("Prompt cannot be empty");
  }

  if (!keys.gemini) {
    console.error("Missing GEMINI_API_KEY - required for all fallbacks");
    throw new Error("Missing GEMINI_API_KEY");
  }

  console.log("Starting 4-Agent Team. Prompt:", prompt.substring(0, 100), "...");
  
  // ==========================================
  // AGENT 1: THE VISIONARY (GROQ)
  // ==========================================
  const visionaryPrompt = `
User Request: "${prompt}"
Landing Page Type: ${siteType}
Language: ${lang}
Theme: ${theme !== 'auto' ? theme : 'Modern'}
Primary Color: ${color !== 'auto' ? color : 'AI Choice'}

Task: You are an elite Landing Page Conversion Expert. Create a highly detailed structure and copy for a single-page Landing Page, tailored SPECIFICALLY to the type: ${siteType}.
Focus on a high-conversion single-page flow. Do NOT plan a multi-page website. The user scrolls down through sections.
Common sections to include: Hero (with strong hook & CTA), Problem/Solution, Features/Benefits, Social Proof (Testimonials/Logos), Pricing/Offer, and a final CTA / Footer.

If the request is short, invent a premium brand name, a color palette (with hex codes), and an engaging concept.
You MUST define at least 4-5 distinct SECTIONS (e.g., hero, features, testimonials) that perfectly match the ${siteType} objective.
For each section, list the EXACT features, and REALISTIC marketing copy needed.
DO NOT use placeholder text like "Lorem Ipsum". Write actual compelling text, testimonials, features, and content.
Make the site feel "alive", highly professional, and optimized for conversion.
Output ONLY the detailed plan in plain text. Do not output JSON.`;

  console.log("Agent 1 (Visionary) running...");
  let businessPlan = "";
  try { 
    if (keys.groq) {
      businessPlan = await callGroq(keys.groq, visionaryPrompt);
      console.log("Agent 1 (Visionary) SUCCESS - Generated", businessPlan.length, "chars");
    } else {
      throw new Error("No Groq key");
    }
  } catch(e) { 
    console.warn("Agent 1 (Visionary) failed, using Gemini fallback:", e);
    businessPlan = await callGemini(keys.gemini, visionaryPrompt);
    console.log("Agent 1 Gemini fallback SUCCESS - Generated", businessPlan.length, "chars");
  }

  // ==========================================
  // AGENT 2: THE ARCHITECT (HF / MISTRAL)
  // ==========================================
  const architectPrompt = `
You are a Software Architect. Analyze this Landing Page Plan:
${businessPlan}

Task: Output a STRICT JSON object representing the HTML structure of this Landing Page.
Requirements: 
- We are building a single-page scrolling website where all sections are inside one HTML file using <section id="section-name">.
- The JSON must define the "navigation" links (which will scroll to sections) and the "sections" in order from top to bottom with their inner components.
Output ONLY valid JSON like this:
{ "navigation": ["hero", "features", "pricing", "contact"], "sections": { "hero": ["headline", "cta"], "features": ["list"], "pricing": ["cards"], "contact": ["form"] } }`;

  console.log("Agent 2 (Architect) running...");
  let structureJSON = "";
  try { 
    // Try Gemini first for speed
    structureJSON = await callGemini(keys.gemini, architectPrompt, 3, true);
    console.log("Agent 2 (Gemini) SUCCESS - Generated", structureJSON.length, "chars");
  } catch(e) { 
    console.warn("Agent 2 (Gemini) failed, using Mistral fallback:", e);
    if (keys.mistral) {
      structureJSON = await callMistral(keys.mistral, architectPrompt, true);
      console.log("Agent 2 (Mistral fallback) SUCCESS - Generated", structureJSON.length, "chars");
    } else {
      throw e;
    }
  }

  // AGENT 3: THE UI ENGINEER (GEMINI + MISTRAL fallback)
  // ==========================================
  const uiPrompt = `
You are an Elite Frontend UI Engineer & Web Designer.
Landing Page Plan:
${businessPlan}

Structure Plan:
${structureJSON}

Landing Page Type: ${siteType}

Task: Build the "index.html" and "styles.css" for this landing page.
Critical Requirements:
1. CONVERSION FOCUS: Since this is a ${siteType} landing page, you MUST design it for high conversion. Create prominent Call-To-Action (CTA) buttons, clear typography, and a layout that guides the user's eye down the page.
2. SCROLLING STRUCTURE: Generate all sections defined in the Structure Plan sequentially inside index.html. DO NOT hide any sections. This is a single scrolling page.
3. NAVIGATION & MOBILE BOTTOM BAR: Create a beautiful top sticky navbar for DESKTOP ONLY (hidden md:flex). For MOBILE (flex md:hidden), you MUST create a sleek, floating BOTTOM navigation bar (fixed bottom-4 left-4 right-4 z-50 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl flex justify-around items-center py-3 px-4). Use FontAwesome icons (<i class="fa-solid fa-home text-xl"></i>) for mobile links. Both desktop and mobile links MUST use href="#[section-id]". DO NOT create a hamburger menu.
4. PROFESSIONAL DESIGN & THEME: You MUST strictly follow the requested Theme: ${theme} and Primary Color: ${color}. Hardcode colors using Tailwind (e.g. bg-blue-600). The Hero section MUST be highly professional.
5. POPULATE CONTENT: Fill all sections with realistic content from the plan. No 'Lorem Ipsum'. Add rich content like pricing cards or testimonials.
6. FLAWLESS HTML: Ensure perfect HTML syntax with proper <!DOCTYPE html>, <html>, <head>, and <body> tags.
7. SPACING & LAYOUT: You MUST use generous padding (e.g., py-16 or py-24) for every section. For the Hero section, you MUST use a responsive 2-column layout (e.g. flex flex-col md:flex-row items-center gap-12) to prevent text and images from overlapping. Use Flexbox or CSS Grid with large gaps (gap-8, gap-12) to separate elements. Ensure text is readable with proper line-height (leading-relaxed) and margins (mb-6). For contact sections, footers, or feature lists, use responsive grids (grid-cols-1 md:grid-cols-3). Give images rounded corners and shadows (rounded-2xl shadow-lg w-full object-cover).
8. AI GENERATED IMAGES: You MUST use context-aware AI image generation for placeholders. Use the URL format 'https://image.pollinations.ai/prompt/[keyword]?width=800&height=600&nologo=true'. The [keyword] MUST BE highly descriptive, and STRICTLY use ONLY English alphanumeric characters and hyphens (no spaces, no commas, no Thai, no special characters). Example: 'delicious-caramel-banana-dessert'. DO NOT use the same keyword twice. Every image must have a unique, highly relevant descriptive prompt so the generated image matches the content perfectly.
9. STATIC ONLY: You are generating the UI structure only. You are strictly forbidden from writing any <script> tags or adding JavaScript.

Language: ${lang}

Output exactly two markdown code blocks:
\`\`\`html
<!DOCTYPE html><html><head>...</head><body>...</body></html>
\`\`\`
\`\`\`css
/* custom css here */
\`\`\`
`;
  console.log("Agent 3 (UI Engineer) running...");
  let uiCode = { "index.html": "", "styles.css": "" };
  try {
    // Try Gemini first for speed and large output capacity
    let rawUI = "";
    try {
      rawUI = await callGemini(keys.gemini, uiPrompt, 3, false); // Removed JSON mode
      console.log("Agent 3 (Gemini) received response, length:", rawUI.length);
    } catch(geminiError) {
      console.warn("Agent 3: Gemini failed, trying Mistral fallback:", geminiError);
      if (!keys.mistral) throw new Error("Missing Mistral API key");
      rawUI = await callMistral(keys.mistral, uiPrompt, false);
      console.log("Agent 3 (Mistral fallback) received response, length:", rawUI.length);
    }
    
    let htmlMatch = rawUI.match(/```html([\s\S]*?)```/i);
    let cssMatch = rawUI.match(/```css([\s\S]*?)```/i);
    
    let htmlStr = htmlMatch ? htmlMatch[1].trim() : "";
    let cssStr = cssMatch ? cssMatch[1].trim() : "";
    
    if (!htmlStr && rawUI.includes("<!DOCTYPE")) {
      let docStart = rawUI.indexOf("<!DOCTYPE");
      let docEnd = rawUI.lastIndexOf("</html>");
      if (docEnd !== -1) {
        htmlStr = rawUI.substring(docStart, docEnd + 7);
      } else {
        htmlStr = rawUI.substring(docStart);
      }
    }
    
    uiCode = { "index.html": htmlStr, "styles.css": cssStr };
    console.log("Agent 3 (UI Engineer) SUCCESS - Generated HTML:", uiCode["index.html"].length, "chars, CSS:", uiCode["styles.css"].length, "chars");
  } catch(e) { 
    console.error("Agent 3 (UI Engineer) FAILED:", e); 
    return fallbackFiles(String(e));
  }

  if (!uiCode["index.html"]) {
    console.error("Agent 3: uiCode.index.html is empty after parsing");
    return fallbackFiles("Agent 3: uiCode.index.html is empty after parsing");
  }

  // ==========================================
  // AGENT 4: THE LOGIC CODER (MISTRAL / GEMINI)
  // ==========================================
  const logicPrompt = `
You are an Elite JavaScript Engineer.
Landing Page Context: ${businessPlan.substring(0, 800)}...

Structure Plan:
${structureJSON}

Task: Write the "script.js" file to make this Landing Page fully interactive.
Critical Requirements:
1. SCROLL NAVIGATION: Write logic to listen for clicks on all navbar and footer anchor links (href="#something"). When clicked, smoothly scroll to the target <section> ID using JS, and close the mobile menu if it's open.
2. MOBILE BOTTOM BAR: Since the mobile navigation is now a fixed bottom bar with icons, you DO NOT need to toggle a hamburger menu. Just ensure that clicking any navigation link (desktop or mobile) smoothly scrolls to the target section. Optionally, write logic using IntersectionObserver to highlight the active link/icon in the bottom bar as the user scrolls.
3. BUTTONS & INTERACTIONS: Ensure navigation links work. For CTA buttons (like "Buy Now", "Submit", etc.), do NOT use annoying browser alerts. Instead, log to console or create a simple visual effect (like changing text to "Processing..." then "Success!"). If there's a form, prevent default submission and show a success state. NO DEAD CLICKS, but no intrusive popups either.
4. Output ONLY valid JavaScript code. Do not wrap in markdown \`\`\`javascript blocks. Just raw JS code. Ensure the code is robust and won't crash if an element is not found. Use try/catch where appropriate.
`;
  console.log("Agent 4 (Logic Coder) running...");
  let jsCode = "";
  try { 
    // Try Gemini first (better context window for full HTML)
    try {
      jsCode = await callGemini(keys.gemini, logicPrompt);
      console.log("Agent 4 (Gemini) received raw response, length:", jsCode.length);
    } catch(geminiError) {
      console.warn("Agent 4: Gemini failed, trying Mistral fallback:", geminiError);
      if (keys.mistral) {
        jsCode = await callMistral(keys.mistral, logicPrompt);
        console.log("Agent 4 (Mistral fallback) received raw response, length:", jsCode.length);
      } else {
        throw geminiError;
      }
    }
    
    jsCode = jsCode.replace(/\`\`\`(javascript|js)?/gi, "").replace(/\`\`\`/g, "").trim();
    console.log("Agent 4 (Logic Coder) SUCCESS - Generated", jsCode.length, "chars");
  } catch(e) { 
    console.error("Agent 4 (Logic Coder) FAILED:", e);
    jsCode = "";
  }

  // Post-processing cleanup to fix common HTML errors
  if (uiCode["index.html"]) {
    let htmlContent = uiCode["index.html"];
    
    // Sometimes LLMs wrap JSON strings in markdown inside the JSON value
    htmlContent = htmlContent.replace(/^\s*```html\n?/, '').replace(/\n?```\s*$/, '');
    
    // Ensure the document has a closing body and html tag to prevent script injection leaking into UI
    if (!/<\/body>\s*<\/html>\s*$/i.test(htmlContent)) {
      // If it has </body> but not </html>
      if (/<\/body>\s*$/i.test(htmlContent)) {
        htmlContent += "\n</html>";
      } 
      // If it doesn't have </body>
      else {
        htmlContent += "\n</body>\n</html>";
      }
    }
    
    // Inject Tailwind CSS and FontAwesome if they are missing
    if (!htmlContent.includes("cdn.tailwindcss.com")) {
      htmlContent = htmlContent.replace(/<\/head>/i, '  <script src="https://cdn.tailwindcss.com"></script>\n</head>');
    }
    if (!htmlContent.includes("font-awesome") && !htmlContent.includes("fontawesome")) {
      htmlContent = htmlContent.replace(/<\/head>/i, '  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">\n</head>');
    }

    // Strip inline javascript and local script.js, but keep external scripts like Tailwind
    htmlContent = htmlContent.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (match) => {
      if (match.includes("cdn.tailwindcss.com")) return match;
      return '';
    });

    uiCode["index.html"] = htmlContent;
  }
  
  // Clean jsCode from markdown and stray script tags
  if (jsCode) {
    jsCode = jsCode.replace(/```(javascript|js)?/gi, "").replace(/```/g, "");
    jsCode = jsCode.replace(/<script[^>]*>/gi, "").replace(/<\/script>/gi, "").trim();
  }

  const result = {
    "index.html": uiCode["index.html"],
    "styles.css": uiCode["styles.css"],
    "script.js": jsCode || "console.log('JS loaded');"
  };
  
  console.log("4-Agent Team complete. Generated files:", Object.keys(result).join(", "));
  return result;
}

/** =========================
 * SERVER
 * ========================= */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    
    const keys = {
      gemini: Deno.env.get("GEMINI_API_KEY"),
      mistral: Deno.env.get("MISTRAL_API_KEY"),
      groq: Deno.env.get("GROQ_API_KEY"),
      hf: Deno.env.get("HUGGINGFACE_API_KEY")
    };

    if (!keys.gemini) throw new Error("Missing GEMINI_API_KEY");

    const files = await generate4AgentTeam({
      prompt: body.prompt || "",
      keys: keys,
      siteType: body.siteType || "landing",
      lang: body.lang || "th",
      color: body.color || "auto",
      theme: body.theme || "auto"
    });

    return new Response(JSON.stringify({ files }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (err) {
    const errorMsg = String(err instanceof Error ? err.message : err);
    const errorStack = err instanceof Error ? err.stack : "";
    console.error("GENERATION FAILED:", errorMsg);
    console.error("Stack:", errorStack);
    
    return new Response(JSON.stringify({ 
      error: errorMsg,
      details: errorStack
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
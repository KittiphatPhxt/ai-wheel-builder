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
Category: ${siteType}
Language: ${lang}
Theme: ${theme !== 'auto' ? theme : 'Modern'}
Primary Color: ${color !== 'auto' ? color : 'AI Choice'}

Task: Create a highly detailed Business & Design Plan for a multi-page website.
If the request is short, invent a premium brand name, a color palette (with hex codes), and an engaging concept.
You MUST define at least 3 pages (e.g., Home, Detail/About, Privacy Policy).
For each page, list the exact sections, features, and marketing copy needed.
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
You are a Software Architect. Analyze this Business Plan:
${businessPlan}

Task: Output a STRICT JSON object representing the HTML Single Page Application (SPA) structure.
Requirements: 
- We are building a SPA where all pages are inside one HTML file using <section id="page-name">.
- The JSON must define the "navigation" links and the "sections" (pages) with their inner components.
Output ONLY valid JSON like this:
{ "navigation": ["home", "detail", "privacy"], "pages": { "home": ["hero", "features"], "detail": ["content"], "privacy": ["text"] } }`;

  console.log("Agent 2 (Architect) running...");
  let structureJSON = "";
  try { 
    if (keys.mistral) {
      structureJSON = await callMistral(keys.mistral, architectPrompt);
      console.log("Agent 2 (Architect) SUCCESS - Generated", structureJSON.length, "chars");
    } else {
      throw new Error("No Mistral key");
    }
  } catch(e) { 
    console.warn("Agent 2 (Architect) failed, using Gemini fallback:", e);
    structureJSON = await callGemini(keys.gemini, architectPrompt, 3, true);
    console.log("Agent 2 Gemini fallback SUCCESS - Generated", structureJSON.length, "chars");
  }

  // AGENT 3: THE UI ENGINEER (GEMINI + MISTRAL fallback)
  // ==========================================
const uiPrompt = `
You are an Elite Frontend UI Engineer & Web Designer.
Business Plan:
${businessPlan}

Structure Plan:
${structureJSON}

Task: Build the "index.html" and "styles.css" for this website.
Critical Requirements:
1. MULTI-PAGE SPA: Generate all pages defined in the Structure Plan as separate <section id="page-[name]"> elements inside index.html. 
2. HIDDEN PAGES: Only the main 'home' section should be visible by default. Add the 'hidden' class to all other page sections.
3. NAVIGATION: Create a beautiful top navbar (with a hamburger menu for mobile) and a footer. The links MUST have attributes like data-target="page-[name]" so the JS engineer can make them work. The hamburger button MUST have id="mobile-menu-btn" and the mobile menu container MUST have id="mobile-menu".
4. PROFESSIONAL HERO SECTION: The homepage MUST have an incredibly impressive, modern, and professional Hero section. Use dynamic Tailwind gradients, glassmorphism, beautiful typography, and high-quality placeholder images (use generic URLs like https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=1600&auto=format&fit=crop). DO NOT use basic solid colors or look like a cheap template.
5. FLAWLESS HTML: Ensure absolutely perfect HTML syntax. You MUST include proper <!DOCTYPE html>, <html>, <head>, and <body> tags. You MUST properly close all tags including </body> and </html> at the very end. DO NOT leave broken inline styles or unclosed quotes. DO NOT put any JavaScript in this HTML.
6. PREMIUM UI: Use Tailwind CSS classes heavily via CDN. Make it look stunning, premium, and fully responsive on all devices.
Language: ${lang}

Output STRICTLY as a JSON object:
{
  "index.html": "<!DOCTYPE html>...",
  "styles.css": "..."
}
`;
  console.log("Agent 3 (UI Engineer) running...");
  let uiCode = { "index.html": "", "styles.css": "" };
  try {
    // Try Mistral first (Requested by User)
    let rawUI = "";
    try {
      if (!keys.mistral) throw new Error("Missing Mistral API key");
      rawUI = await callMistral(keys.mistral, uiPrompt, true);
      console.log("Agent 3 (Mistral) received response, length:", rawUI.length);
    } catch(mistralError) {
      console.warn("Agent 3: Mistral failed, trying Gemini fallback:", mistralError);
      rawUI = await callGemini(keys.gemini, uiPrompt, 3, true);
      console.log("Agent 3 (Gemini fallback) received response, length:", rawUI.length);
    }
    
    const parsedUI = parseJSON(rawUI);
    if (!parsedUI) {
      console.error("Agent 3: Failed to parse JSON. Raw response preview:", rawUI.substring(0, 200));
      throw new Error("Agent 3: Invalid JSON response");
    }
    
    if (!parsedUI["index.html"]) {
      console.error("Agent 3: Missing index.html in parsed JSON. Keys:", Object.keys(parsedUI));
      throw new Error("Agent 3: Missing index.html in response");
    }
    
    uiCode = parsedUI;
    console.log("Agent 3 (UI Engineer) SUCCESS - Generated HTML:", uiCode["index.html"]?.length || 0, "chars, CSS:", uiCode["styles.css"]?.length || 0, "chars");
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
Business Plan Context: ${businessPlan.substring(0, 800)}...

Here is the HTML generated by the UI Engineer:
\`\`\`html
${uiCode["index.html"]}
\`\`\`

Task: Write the "script.js" file to make this Single Page Application (SPA) fully interactive.
Critical Requirements:
1. MULTI-PAGE ROUTING: Write logic to listen for clicks on all navbar and footer links that have a data-target attribute (e.g. data-target="page-about"). Hide all <section> pages (sections with IDs starting with "page-") and remove the 'hidden' class from the target section. Scroll to top.
2. HAMBURGER MENU: Write robust logic to toggle the mobile menu. Find the button (e.g., id="mobile-menu-btn") and toggle the visibility of the mobile menu container (e.g., id="mobile-menu"). Ensure it works flawlessly on mobile devices.
3. BUTTONS: Every <button> or <a> tag in the HTML MUST do something when clicked (e.g., show an alert("Coming soon!"), open a modal). NO DEAD CLICKS.
4. Output ONLY valid JavaScript code. Do not wrap in markdown \`\`\`javascript blocks. Just raw JS code.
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
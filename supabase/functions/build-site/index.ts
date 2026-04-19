// AI site builder — returns split files {index.html, styles.css, script.js} as JSON.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Max-Age": "86400",
};

const SITE_TYPE_GUIDE: Record<string, string> = {
  landing:
    "LANDING style: one page layout.",
  business:
    "BUSINESS style: multi-section company site.",
  saas:
    "SAAS style: product-focused layout (only if relevant).",
  ecommerce:
    "STORE style: product grid and actions.",
};

function basePrompt(siteType: string, dbEnabled: boolean, dbNote: string) {
  const dbBlock = dbEnabled
    ? `
MOCK DATABASE:
- Use window.localStorage (key: "app_db_")
- Implement CRUD in script.js
- Connect at least ONE real form or action
- Show success message in UI
- Add comment in HTML explaining how to replace with real backend
- Extra notes: ${dbNote || "(none)"}
`
    : "";

  return `You are an AI website generator.

Your role:
- Generate ANY type of website based ONLY on the user's request
- Do NOT assume business type
- Do NOT default to SaaS, coffee shop, or any template
- Adapt fully to the user's prompt

====================
USER REQUEST:
${"{{PROMPT}}"}
====================

SITE TYPE (hint only, not strict):
${SITE_TYPE_GUIDE[siteType] || SITE_TYPE_GUIDE.landing}

${dbBlock}

====================
STRICT OUTPUT RULE:
You MUST call function "emit_site"

Return ONLY:
{
  "files": {
    "index.html": "...",
    "styles.css": "...",
    "script.js": "..."
  }
}

DO NOT:
- explain anything
- add markdown
- return text
- skip function call

====================
TECH REQUIREMENTS:

index.html:
- Full HTML document
- Include Tailwind CDN
- Link styles.css
- Link script.js (defer)

styles.css:
- Only custom styles

script.js:
- All interactivity
- Vanilla JavaScript only

====================
UX REQUIREMENTS:

- Responsive navbar (with mobile toggle)
- Hero section (based on user request)
- Dynamic sections based on prompt
- At least 2 meaningful sections
- Form or interaction if relevant
- Smooth UX interactions
- Footer with anchors

====================
IMPORTANT:

- Follow USER REQUEST strictly
- Do NOT generate generic placeholder business
- Do NOT force SaaS or any layout
- Adapt content + UI to prompt

====================

Now CALL emit_site.`;
}

function fallbackFiles(prompt: string, lang: string) {
  const brand = "Generated Website";
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${brand}</title>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="styles.css">
<script src="script.js" defer></script>
</head>
<body class="bg-black text-white flex items-center justify-center h-screen">
<h1 class="text-3xl font-bold">Fallback Website</h1>
</body>
</html>`;
  return {
    "index.html": html,
    "styles.css": "",
    "script.js": ""
  };
}

function ensureValidFiles(files: Record<string, string> | undefined, prompt: string, lang: string) {
  if (!files || typeof files !== "object") return fallbackFiles(prompt, lang);
  let html = String(files["index.html"] || "").trim();
  let css = String(files["styles.css"] || "").trim();
  let js = String(files["script.js"] || "").trim();

  if (!html || html.length < 50) return fallbackFiles(prompt, lang);

  if (!/<html/i.test(html)) {
    html = `<!DOCTYPE html><html><head>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="styles.css">
<script src="script.js" defer></script>
</head><body>${html}</body></html>`;
  }

  return {
    "index.html": html,
    "styles.css": css,
    "script.js": js
  };
}

/** Primary → backup → backup 2. Override with OPENROUTER_MODELS=comma,separated,ids */
const DEFAULT_OPENROUTER_MODELS = [
  "google/gemini-2.0-flash-exp:free",
  "mistralai/mistral-7b-instruct:free",
  "meta-llama/llama-3-8b-instruct:free",
] as const;

function parseModelChain(): string[] {
  const raw = Deno.env.get("OPENROUTER_MODELS")?.trim();
  if (raw) {
    const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (list.length > 0) return list;
  }
  return [...DEFAULT_OPENROUTER_MODELS];
}

function tryParseToolArguments(raw: unknown): Record<string, string> | undefined {
  if (raw == null) return undefined;
  let parsed: unknown;
  if (typeof raw === "string") {
    const trimmed = raw
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "");
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return undefined;
    }
  } else if (typeof raw === "object") {
    parsed = raw;
  } else {
    return undefined;
  }
  return normalizeFilesFromParsedJson(parsed);
}

/** If the model writes JSON in assistant text instead of tool_calls. */
function extractFilesFromContent(content: unknown): Record<string, string> | undefined {
  if (content == null) return undefined;
  let text = "";
  if (typeof content === "string") {
    text = content;
  } else if (Array.isArray(content)) {
    text = content
      .map((part: { text?: string; type?: string }) =>
        typeof part === "string" ? part : (part?.text ?? ""),
      )
      .join("");
  } else {
    return undefined;
  }
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const norm = normalizeFilesFromParsedJson(parsed);
    if (norm) return norm;
  } catch {
    /* try substring starting at first { that mentions "files" */
  }
  const keyIdx = trimmed.search(/"files"\s*:/);
  if (keyIdx === -1) return undefined;
  const brace0 = trimmed.lastIndexOf("{", keyIdx);
  if (brace0 === -1) return undefined;
  let depth = 0;
  for (let i = brace0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const chunk = trimmed.slice(brace0, i + 1);
        try {
          const parsed = JSON.parse(chunk) as Record<string, unknown>;
          const norm = normalizeFilesFromParsedJson(parsed);
          if (norm?.["index.html"]) return norm;
        } catch {
          /* noop */
        }
        break;
      }
    }
  }
  return undefined;
}

/** Accepts `{ "files": { ... } }` or flat `{ "index.html": "...", ... }` (json_object mode). */
function normalizeFilesFromParsedJson(parsed: unknown): Record<string, string> | undefined {
  if (!parsed || typeof parsed !== "object") return undefined;
  const o = parsed as Record<string, unknown>;
  const nested = o.files;
  if (nested && typeof nested === "object") {
    const f = nested as Record<string, unknown>;
    if (typeof f["index.html"] === "string") {
      return {
        "index.html": f["index.html"] as string,
        "styles.css": String(f["styles.css"] ?? ""),
        "script.js": String(f["script.js"] ?? ""),
      };
    }
  }
  if (typeof o["index.html"] === "string") {
    return {
      "index.html": o["index.html"] as string,
      "styles.css": String(o["styles.css"] ?? ""),
      "script.js": String(o["script.js"] ?? ""),
    };
  }
  return undefined;
}

/** OpenAI-style tool_calls; try every tool call + legacy function_call + message.content. */
function extractFilesFromAssistantMessage(message: Record<string, unknown> | undefined): Record<string, string> | undefined {
  if (!message) return undefined;

  const toolCalls = message.tool_calls as Array<{
    function?: { name?: string; arguments?: unknown };
  }> | undefined;

  if (toolCalls?.length) {
    const emitFirst = toolCalls.find((t) => t.function?.name === "emit_site");
    const ordered = emitFirst ? [emitFirst, ...toolCalls.filter((t) => t !== emitFirst)] : toolCalls;
    for (const t of ordered) {
      const out = tryParseToolArguments(t?.function?.arguments);
      if (out) return out;
    }
  }

  const legacy = message.function_call as { name?: string; arguments?: unknown } | undefined;
  if (legacy?.arguments != null) {
    const out = tryParseToolArguments(legacy.arguments);
    if (out) return out;
  }

  const fromContent = extractFilesFromContent(message.content);
  if (fromContent) return fromContent;

  return undefined;
}

/** When tool calling fails across providers, ask for raw JSON only (no tools). */
function jsonOnlySystemPrompt(
  siteType: string,
  dbEnabled: boolean,
  dbNote: string,
  userPrompt: string,
): string {
  const dbBlock = dbEnabled
    ? `
MOCK DATABASE:
- Use window.localStorage (key: "app_db_")
- Implement CRUD in script.js
- Connect at least ONE real form or action
- Extra notes: ${dbNote || "(none)"}
`
    : "";
  return `You output website source code as JSON only. No markdown, no explanation.

USER REQUEST:
${userPrompt || "(empty)"}

SITE TYPE HINT:
${SITE_TYPE_GUIDE[siteType] || SITE_TYPE_GUIDE.landing}
${dbBlock}

TECH: index.html = full HTML with Tailwind CDN, link styles.css and script.js defer. styles.css = custom CSS only. script.js = vanilla JS only.

UX: responsive nav + mobile toggle, hero, 2+ sections, footer, form or interaction if relevant.

You MUST respond with a single JSON object of this exact shape (strings must escape newlines as \\n inside JSON):
{"files":{"index.html":"...","styles.css":"...","script.js":"..."}}

Alternatively you may use the same three keys at the top level without "files".

Do not wrap in markdown code fences.`;
}

async function openRouterChat(
  apiKey: string,
  referer: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; data: Record<string, unknown>; rawText: string; status: number }> {
  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": referer,
      "X-Title": "AI Wheel Builder",
    },
    body: JSON.stringify(payload),
  });
  const rawText = await upstream.text();
  let data: Record<string, unknown> = {};
  try {
    data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    /* leave data empty */
  }
  return { ok: upstream.ok, data, rawText, status: upstream.status };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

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

    const OPENROUTER_API_KEY = (
      Deno.env.get("OPENROUTER_API_KEY") ?? Deno.env.get("VITE_OPENROUTER_API_KEY")
    )?.trim();
    if (!OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY not set — add it in Supabase Edge Function secrets");
    }

    const modelChain = parseModelChain();

    const sysContent = basePrompt(siteType, !!dbEnabled, dbNote)
      .replace("{{PROMPT}}", prompt || "");

    const messages = [
      { role: "system", content: sysContent },
      { role: "user", content: "Generate now." }
    ];

    const tools = [
      {
        type: "function",
        function: {
          name: "emit_site",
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
              },
            },
            required: ["files"],
          },
        },
      },
    ];

    const referer = Deno.env.get("OPENROUTER_HTTP_REFERER") ?? "http://localhost";

    /** Forced tool call first; if the model ignores it, retry with tool_choice auto + content/any-tool parsing. */
    const toolStrategies: Array<{ label: string; body: Record<string, unknown> }> = [
      {
        label: "forced_emit_site",
        body: {
          messages,
          tools,
          tool_choice: { type: "function", function: { name: "emit_site" } },
        },
      },
      {
        label: "tool_choice_auto",
        body: {
          messages,
          tools,
          tool_choice: "auto",
        },
      },
    ];

    let files: Record<string, string> | undefined;

    modelLoop: for (const model of modelChain) {
      for (const { label, body: openRouterBody } of toolStrategies) {
        const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": referer,
            "X-Title": "AI Wheel Builder",
          },
          body: JSON.stringify({ ...openRouterBody, model }),
        });

        const rawText = await upstream.text();
        let data: Record<string, unknown>;
        try {
          data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
        } catch {
          console.error(
            "OpenRouter returned non-JSON body",
            model,
            label,
            upstream.status,
            rawText?.slice(0, 400),
          );
          continue;
        }

        if (!upstream.ok) {
          const errMsg =
            typeof data?.error === "string"
              ? data.error
              : (data?.error as { message?: string } | undefined)?.message ??
                `HTTP ${upstream.status}`;
          console.error("OpenRouter error", model, label, upstream.status, errMsg, data);
          continue;
        }

        if (data.error && !data.choices) {
          const errMsg =
            typeof data.error === "string"
              ? data.error
              : (data.error as { message?: string }).message ?? JSON.stringify(data.error);
          console.error("OpenRouter error in body", model, label, errMsg);
          continue;
        }

        const message = data?.choices?.[0]?.message as Record<string, unknown> | undefined;
        files = extractFilesFromAssistantMessage(message);

        if (files && typeof files === "object") {
          break modelLoop;
        }
        console.warn(
          "OpenRouter: no site files from message",
          model,
          label,
          "— trying next strategy or model",
        );
      }
    }

    // Last resort: no tools — many OpenRouter models return empty/malformed tool_calls; JSON-only works reliably.
    if (!files) {
      const jsonModel =
        Deno.env.get("OPENROUTER_JSON_MODEL")?.trim() ??
        modelChain[0] ??
        "google/gemini-flash-1.5";
      const jsonSys = jsonOnlySystemPrompt(siteType, !!dbEnabled, dbNote, prompt || "");
      const jsonMessages = [
        { role: "system", content: jsonSys },
        {
          role: "user",
          content:
            "Reply with ONLY one JSON object. No markdown fences. Include index.html (full page), styles.css, script.js.",
        },
      ];

      for (const withJsonFormat of [true, false]) {
        const body: Record<string, unknown> = {
          model: jsonModel,
          messages: jsonMessages,
          temperature: 0.25,
          max_tokens: 16384,
        };
        if (withJsonFormat) {
          body.response_format = { type: "json_object" };
        }

        const { ok, data, rawText, status } = await openRouterChat(
          OPENROUTER_API_KEY,
          referer,
          body,
        );

        if (!ok) {
          console.error(
            "OpenRouter json-only request failed",
            jsonModel,
            withJsonFormat,
            status,
            rawText?.slice(0, 500),
          );
          continue;
        }

        if (data.error && !data.choices) {
          console.error("OpenRouter json-only error field", jsonModel, withJsonFormat, data);
          continue;
        }

        const message = data?.choices?.[0]?.message as Record<string, unknown> | undefined;
        const finishReason = (data?.choices?.[0] as { finish_reason?: string } | undefined)
          ?.finish_reason;
        if (finishReason && finishReason !== "stop" && finishReason !== "length") {
          console.warn("OpenRouter json-only finish_reason", finishReason);
        }

        files = extractFilesFromAssistantMessage(message);
        if (files && typeof files === "object") {
          console.log("OpenRouter json-only: parsed site files", jsonModel, withJsonFormat);
          break;
        }
        console.warn("OpenRouter json-only: could not parse files", jsonModel, withJsonFormat);
      }
    }

    const hadToolFiles = !!(files && typeof files === "object");
    const safeFiles = ensureValidFiles(files, prompt, lang);

    return new Response(
      JSON.stringify({
        files: safeFiles,
        /** True when no model returned a usable emit_site tool payload (server used HTML fallback). */
        fallback: !hadToolFiles,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );

  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    console.error("build-site error", e);
    return new Response(
      JSON.stringify({
        error: "build_site_failed",
        message: detail,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
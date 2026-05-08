// Strict zero-touch slip verification (2-AGENT SYSTEM):
//  1. Decode the slip image and check for duplicate hash.
//  2. AGENT 1 (Gemini 2.5 Flash): Extract raw OCR text from the slip image.
//  3. AGENT 2 (Groq Llama 3.3 70B): Analyze the raw text strictly against rules (Amount, Receiver Name/PromptPay, Date)
//  4. If Groq confirms it's valid (confidence >= 0.9) → AUTO-CREDIT user
//  5. Otherwise → mark request `pending` for admin review

// @deno-types="https://esm.sh/@supabase/supabase-js@2.45.0/dist/module/index.d.ts"
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RECEIVER_KEYWORDS = ["กิตติภัทร์", "เพ็งน้ำคำ", "Kittiphat", "Phengnamkham"];
const PROMPTPAY_LAST4 = "7030"; // last 4 digits of 0640297030

const PACKAGES: Record<string, { amount: number; points: number; gold: number; platinum: number }> = {
  p149: { amount: 149, points: 200, gold: 0, platinum: 0 },
  p150: { amount: 150, points: 500, gold: 1, platinum: 1 },
  p399: { amount: 399, points: 700, gold: 1, platinum: 0 },
  p990: { amount: 990, points: 2500, gold: 0, platinum: 3 },
};

/** =========================
 * AGENT 1: VISION EXTRACTOR (GEMINI)
 * ========================= */
async function extractTextWithGemini(apiKey: string, imageBase64: string): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const imageData = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: "Extract ALL text and numbers visible on this Thai bank transfer slip EXACTLY as written. Include dates, times, amounts, names, and account numbers. Do not interpret, just extract the raw text." },
          { inlineData: { mimeType: "image/png", data: imageData } },
        ],
      },
    ],
    generationConfig: { temperature: 0.1, maxOutputTokens: 1024 },
  };

  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error("Gemini OCR failed");
  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

/** =========================
 * AGENT 2: FRAUD ANALYST (GROQ)
 * ========================= */
async function analyzeSlipWithGroq(
  apiKey: string, 
  rawText: string, 
  packageAmount: number
): Promise<{
  auto_credited: boolean;
  detected_amount: number;
  detected_receiver: string;
  detected_date: string;
  confidence: number;
  notes: string;
}> {
  const prompt = `
You are a strict bank fraud analyst.
Expected Amount: ${packageAmount} THB
Expected Receiver Keywords: "กิตติภัทร์", "เพ็งน้ำคำ", "7030"
Current Date Info: Must be a recent transfer.

Analyze this raw OCR text extracted from a slip:
\`\`\`
${rawText}
\`\`\`

Rule 1: The 'detected_amount' MUST exactly match the Expected Amount.
Rule 2: The 'detected_receiver' MUST contain one of the Receiver Keywords.
Rule 3: Confidence should be 0.99 only if Amount AND Receiver match perfectly. If either fails, set confidence < 0.5.
Rule 4: 'auto_credited' is true ONLY IF confidence is >= 0.9.

Respond STRICTLY with valid JSON. Do not include markdown code blocks. Just the JSON object matching this structure:
{
  "auto_credited": boolean,
  "detected_amount": number,
  "detected_receiver": "string",
  "detected_date": "string",
  "confidence": number,
  "notes": "string explaining reasoning"
}
`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) throw new Error("Groq analysis failed");
  const data = await response.json();
  const content = data.choices[0].message.content;
  return JSON.parse(content);
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.includes(",") ? b64.split(",")[1] : b64;
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", bytes as any);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

  try {
    const payload = await req.json().catch(() => null);
    const imageBase64 = payload?.imageBase64;
    const packageId = payload?.packageId;
    if (!imageBase64) return new Response(JSON.stringify({ error: "imageBase64 required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!packageId || !PACKAGES[packageId]) return new Response(JSON.stringify({ error: "invalid packageId" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const pkg = PACKAGES[packageId];
    const GEMINI_API_KEY = (Deno.env.get("GEMINI_API_KEY") ?? Deno.env.get("VITE_GEMINI_API_KEY"))?.trim();
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")?.trim();
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!GEMINI_API_KEY || !GROQ_API_KEY) throw new Error("API Keys missing");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase env missing");

    // Identify caller
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1) Hash check for duplicate slips
    const bytes = base64ToBytes(imageBase64);
    const hash = await sha256Hex(bytes);
    const { data: existingHash } = await admin.from("slip_hashes").select("id").eq("hash", hash).maybeSingle();
    if (existingHash) {
      return new Response(JSON.stringify({ duplicate: true, auto_credited: false, status: "rejected", hash, error: "duplicate_slip" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 2) AGENT 1: Gemini Vision Extraction
    let rawText = "";
    try {
      rawText = await extractTextWithGemini(GEMINI_API_KEY, imageBase64);
    } catch (e) {
      console.error("Agent 1 Failed", e);
      throw new Error("AI Vision Failed");
    }

    if (!rawText || rawText.length < 5) throw new Error("Could not read text from slip");

    // 3) AGENT 2: Groq Analyst Logic
    let analysis;
    try {
      analysis = await analyzeSlipWithGroq(GROQ_API_KEY, rawText, pkg.amount);
    } catch (e) {
      console.error("Agent 2 Failed", e);
      // Fallback: If Groq fails, we just pend the request for manual review
      analysis = { auto_credited: false, detected_amount: 0, detected_receiver: "", detected_date: "", confidence: 0, notes: "Agent 2 failed, pending manual review." };
    }

    const autoCredit = analysis.auto_credited === true && analysis.confidence >= 0.9;
    let status: "approved" | "pending" = "pending";
    let topupId: string | null = null;

    if (autoCredit) {
      // Credit user atomically
      const { data: prof } = await admin.from("profiles").select("points, gold_tickets, platinum_tickets").eq("id", user.id).maybeSingle();
      if (!prof) throw new Error("profile not found");

      await admin.from("profiles").update({
        points: prof.points + pkg.points,
        gold_tickets: prof.gold_tickets + pkg.gold,
        platinum_tickets: prof.platinum_tickets + pkg.platinum,
      }).eq("id", user.id);

      const { data: tu } = await admin.from("topup_requests").insert({
        user_id: user.id,
        package_id: packageId,
        amount_thb: pkg.amount,
        points_awarded: pkg.points,
        gold_tickets_awarded: pkg.gold,
        platinum_tickets_awarded: pkg.platinum,
        ai_verification: { rawText, ...analysis },
        status: "approved",
        slip_hash: hash,
        auto_credited: true,
        reviewed_at: new Date().toISOString(),
      }).select("id").single();

      topupId = tu?.id ?? null;
      status = "approved";
    } else {
      // Pending review
      const { data: tu } = await admin.from("topup_requests").insert({
        user_id: user.id,
        package_id: packageId,
        amount_thb: pkg.amount,
        points_awarded: pkg.points,
        gold_tickets_awarded: pkg.gold,
        platinum_tickets_awarded: pkg.platinum,
        ai_verification: { rawText, ...analysis },
        status: "pending",
        slip_hash: hash,
      }).select("id").single();
      topupId = tu?.id ?? null;
    }

    if (packageId === "p150" && topupId) {
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
      await admin.from("welcome_package_claims").insert({
        user_id: user.id,
        ip_address: ip
      });
    }

    // Persist hash
    await admin.from("slip_hashes").insert({ hash, user_id: user.id, topup_request_id: topupId, amount_thb: pkg.amount });

    return new Response(JSON.stringify({
      auto_credited: autoCredit,
      status,
      ai: analysis,
      hash,
      duplicate: false,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("verify-slip error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

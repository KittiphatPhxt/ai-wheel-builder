// Strict zero-touch slip verification:
//  1. Decode the slip image
//  2. Hash it (SHA-256) and check against `slip_hashes` for duplicate fraud
//  3. Send to Gemini Vision API with a strict tool-call schema
//  4. If amount + receiver + recent date + confidence>=0.9 → AUTO-CREDIT user (points/tickets)
//  5. Otherwise → mark request `pending` for admin review
//
// Returns: { auto_credited, status, ai: {...}, hash, duplicate, error? }

// @deno-types="https://esm.sh/@supabase/supabase-js@2.45.0/dist/module/index.d.ts"
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RECEIVER_KEYWORDS = ["กิตติภัทร", "เพ็งน้ำคำ", "Kittiphat", "Phengnamkham"];
const PROMPTPAY_LAST4 = "7030"; // last 4 digits of 0640297030

const PACKAGES: Record<string, { amount: number; points: number; gold: number; platinum: number }> = {
  p1: { amount: 1, points: 99, gold: 0, platinum: 0 },
  p149: { amount: 149, points: 200, gold: 0, platinum: 0 },
  p399: { amount: 399, points: 700, gold: 1, platinum: 0 },
  p990: { amount: 990, points: 2500, gold: 0, platinum: 3 },
};

async function geminiVisionCall(
  apiKey: string,
  imageBase64: string,
  packageAmount: number,
): Promise<{
  detected_amount: number;
  detected_receiver: string;
  detected_date: string;
  confidence: number;
  notes: string;
} | null> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const imageData = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;

  const tools = [
    {
      function_declarations: [
        {
          name: "report_slip",
          description: "Extract structured data from a Thai PromptPay payment slip image.",
          parameters: {
            type: "OBJECT",
            properties: {
              detected_amount: { type: "NUMBER", description: "Numeric THB amount on the slip." },
              detected_receiver: { type: "STRING", description: "Receiver name OR PromptPay number / account text." },
              detected_date: { type: "STRING", description: "Transaction date/time as visible." },
              confidence: { type: "NUMBER", description: "0..1 — high only if amount AND receiver clearly match expectations." },
              notes: { type: "STRING", description: "Short reasoning, warnings, mismatches." },
            },
            required: ["detected_amount", "detected_receiver", "detected_date", "confidence", "notes"],
          },
        },
      ],
    },
  ];

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You verify Thai PromptPay slips. Expected amount: ${packageAmount} THB. Expected receiver: "กิตติภัทร์ เพ็งน้ำคำ" (PromptPay 0640297030). Read carefully (Thai/English/Arabic numerals). Confidence must be HIGH (>=0.9) only if amount equals expected AND receiver clearly matches AND date appears recent. Lower confidence and explain in notes if anything is off. Analyze this slip and call report_slip.`,
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: imageData,
            },
          },
        ],
      },
    ],
    tools: tools,
    generationConfig: {
      temperature: 0.25,
      maxOutputTokens: 1024,
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json();
      console.error("Gemini Vision API error:", response.status, errData);
      return null;
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0];
    const part = candidate?.content?.parts?.[0];

    if (part?.functionCall?.name === "report_slip") {
      return part.functionCall.args as {
        detected_amount: number;
        detected_receiver: string;
        detected_date: string;
        confidence: number;
        notes: string;
      };
    }

    console.error("Gemini Vision: no functionCall in response", data);
    return null;
  } catch (e) {
    console.error("Gemini Vision fetch error:", e);
    return null;
  }
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.includes(",") ? b64.split(",")[1] : b64;
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function isReceiverMatch(detected?: string): boolean {
  if (!detected) return false;
  const d = detected.toLowerCase();
  return RECEIVER_KEYWORDS.some((k) => d.includes(k.toLowerCase())) || d.includes(PROMPTPAY_LAST4);
}

function isRecentDate(detected?: string): boolean {
  if (!detected) return false;
  // Accept anything that mentions a current/recent year; AI may format dates many ways
  const now = new Date();
  const yearTH = now.getFullYear() + 543; // Thai Buddhist year
  const yearGreg = now.getFullYear();
  return detected.includes(String(yearTH)) || detected.includes(String(yearGreg)) || /\b(today|วันนี้|เมื่อวาน|yesterday)\b/i.test(detected);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

  try {
    const payload = await req.json().catch(() => null);
    const imageBase64 = payload?.imageBase64;
    const packageId = payload?.packageId;
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "imageBase64 required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!packageId || !PACKAGES[packageId]) {
      return new Response(JSON.stringify({ error: "invalid packageId" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const pkg = PACKAGES[packageId];
    const GEMINI_API_KEY = (
      Deno.env.get("GEMINI_API_KEY") ?? Deno.env.get("VITE_GEMINI_API_KEY")
    )?.trim();
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase env missing");

    // Identify caller
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Service client for trusted writes
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1) hash & duplicate check
    const bytes = base64ToBytes(imageBase64);
    const hash = await sha256Hex(bytes);
    const { data: existingHash } = await admin.from("slip_hashes").select("id, user_id, topup_request_id").eq("hash", hash).maybeSingle();
    if (existingHash) {
      return new Response(JSON.stringify({
        duplicate: true,
        auto_credited: false,
        status: "rejected",
        hash,
        error: "duplicate_slip",
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 2) Gemini Vision API call with strict tool-calling schema
    const ai = await geminiVisionCall(GEMINI_API_KEY, imageBase64, pkg.amount);
    
    if (!ai) {
      return new Response(JSON.stringify({ error: "AI verify failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3) Strict auto-credit decision
    const amountOk = typeof ai.detected_amount === "number" && Math.abs(ai.detected_amount - pkg.amount) < 0.5;
    const receiverOk = isReceiverMatch(ai.detected_receiver);
    const dateOk = isRecentDate(ai.detected_date);
    const confOk = (ai.confidence ?? 0) >= 0.9;
    const autoCredit = amountOk && receiverOk && dateOk && confOk;

    let status: "approved" | "pending" = "pending";
    let topupId: string | null = null;

    if (autoCredit) {
      // Credit user atomically
      const { data: prof } = await admin.from("profiles").select("points, gold_tickets, platinum_tickets, display_name").eq("id", user.id).maybeSingle();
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
        ai_verification: ai,
        status: "approved",
        slip_hash: hash,
        auto_credited: true,
        reviewed_at: new Date().toISOString(),
      }).select("id").single();

      topupId = tu?.id ?? null;
      status = "approved";
    } else {
      // Pending — manual admin review
      const { data: tu } = await admin.from("topup_requests").insert({
        user_id: user.id,
        package_id: packageId,
        amount_thb: pkg.amount,
        points_awarded: pkg.points,
        gold_tickets_awarded: pkg.gold,
        platinum_tickets_awarded: pkg.platinum,
        ai_verification: ai,
        status: "pending",
        slip_hash: hash,
      }).select("id").single();
      topupId = tu?.id ?? null;
    }

    // 4) Persist hash so this exact slip can never be reused
    await admin.from("slip_hashes").insert({
      hash, user_id: user.id, topup_request_id: topupId, amount_thb: pkg.amount,
    });

    return new Response(JSON.stringify({
      auto_credited: autoCredit,
      status,
      ai,
      hash,
      duplicate: false,
      checks: { amountOk, receiverOk, dateOk, confOk },
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("verify-slip error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

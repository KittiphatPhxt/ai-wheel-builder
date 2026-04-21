import { load } from "https://deno.land/std@0.208.0/dotenv/mod.ts";

// Load .env file
const env = await load();

const testPrompt = "Hello, please respond with: 'API is working'";

console.log("=".repeat(60));
console.log("API Testing Script - Checking all APIs");
console.log("=".repeat(60));

console.log("\nLoaded API Keys from .env:");
console.log(
  `  VITE_GEMINI_API_KEY: ${env.VITE_GEMINI_API_KEY ? "✓ Found" : "✗ Missing"}`
);
console.log(`  GROQ_API_KEY: ${env.GROQ_API_KEY ? "✓ Found" : "✗ Missing"}`);
console.log(
  `  MISTRAL_API_KEY: ${env.MISTRAL_API_KEY ? "✓ Found" : "✗ Missing"}`
);
console.log(
  `  HUGGINGFACE_API_KEY: ${env.HUGGINGFACE_API_KEY ? "✓ Found" : "✗ Missing"}`
);

// Test 1: GEMINI API
async function testGemini() {
  console.log("\n[1] Testing GEMINI API...");
  try {
    if (!env.VITE_GEMINI_API_KEY) {
      throw new Error("VITE_GEMINI_API_KEY not found");
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.VITE_GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: testPrompt }] }],
        }),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const response =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    console.log("✅ GEMINI API: WORKING ✓");
    console.log(`   Response: ${response.substring(0, 80)}`);
    return true;
  } catch (error) {
    console.log("❌ GEMINI API: FAILED ✗");
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test 2: GROQ API
async function testGroq() {
  console.log("\n[2] Testing GROQ API...");
  try {
    if (!env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY not found");
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: testPrompt }],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const response = data?.choices?.[0]?.message?.content || "No response";
    console.log("✅ GROQ API: WORKING ✓");
    console.log(`   Response: ${response.substring(0, 80)}`);
    return true;
  } catch (error) {
    console.log("❌ GROQ API: FAILED ✗");
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test 3: MISTRAL API
async function testMistral() {
  console.log("\n[3] Testing MISTRAL API...");
  try {
    if (!env.MISTRAL_API_KEY) {
      throw new Error("MISTRAL_API_KEY not found");
    }

    const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.MISTRAL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: testPrompt }],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const response = data?.choices?.[0]?.message?.content || "No response";
    console.log("✅ MISTRAL API: WORKING ✓");
    console.log(`   Response: ${response.substring(0, 80)}`);
    return true;
  } catch (error) {
    console.log("❌ MISTRAL API: FAILED ✗");
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test 4: HUGGINGFACE API
async function testHuggingFace() {
  console.log("\n[4] Testing HUGGINGFACE API...");
  try {
    if (!env.HUGGINGFACE_API_KEY) {
      throw new Error("HUGGINGFACE_API_KEY not found");
    }

    const res = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mixtral-8x7B-Instruct-v0.1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: testPrompt,
          parameters: { max_new_tokens: 100, return_full_text: false },
        }),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const response = Array.isArray(data)
      ? data[0]?.generated_text
      : data?.generated_text;
    console.log("✅ HUGGINGFACE API: WORKING ✓");
    console.log(`   Response: ${(response || "No response").substring(0, 80)}`);
    return true;
  } catch (error) {
    console.log("❌ HUGGINGFACE API: FAILED ✗");
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log("\n" + "=".repeat(60));
  console.log("Running API Tests...");
  console.log("=".repeat(60));

  const results = await Promise.all([
    testGemini(),
    testGroq(),
    testMistral(),
    testHuggingFace(),
  ]);

  const passed = results.filter((r) => r).length;
  const total = results.length;

  console.log("\n" + "=".repeat(60));
  console.log(`API Testing Complete! [${passed}/${total} APIs working]`);
  console.log("=".repeat(60));

  if (passed === total) {
    console.log("\n✅ All APIs are working correctly!");
  } else if (passed > 0) {
    console.log(
      `\n⚠️  ${total - passed} API(s) failed. Check the errors above.`
    );
  } else {
    console.log("\n❌ All APIs failed. Please check your API keys.");
  }
}

runAllTests().catch(console.error);

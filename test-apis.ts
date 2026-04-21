/**
 * API Testing Script - Verify all AI APIs are working
 */

const testPrompt = "Hello, please respond with: 'API is working'";

// Load environment variables
const envVars = {
  GEMINI_API_KEY: Deno.env.get("VITE_GEMINI_API_KEY"),
  GROQ_API_KEY: Deno.env.get("GROQ_API_KEY"),
  MISTRAL_API_KEY: Deno.env.get("MISTRAL_API_KEY"),
  HUGGINGFACE_API_KEY: Deno.env.get("HUGGINGFACE_API_KEY"),
};

console.log("=".repeat(60));
console.log("API Testing Script - Checking all APIs");
console.log("=".repeat(60));

// Test 1: GEMINI API
async function testGemini() {
  console.log("\n[1] Testing GEMINI API...");
  try {
    if (!envVars.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY not found in environment");
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${envVars.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: testPrompt }],
            },
          ],
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    const response =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    console.log("✅ GEMINI API: WORKING");
    console.log(`   Response: ${response.substring(0, 100)}`);
  } catch (error) {
    console.log(`❌ GEMINI API: FAILED`);
    console.log(`   Error: ${error.message}`);
  }
}

// Test 2: GROQ API
async function testGroq() {
  console.log("\n[2] Testing GROQ API...");
  try {
    if (!envVars.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY not found in environment");
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${envVars.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: testPrompt }],
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    const response = data?.choices?.[0]?.message?.content || "No response";
    console.log("✅ GROQ API: WORKING");
    console.log(`   Response: ${response.substring(0, 100)}`);
  } catch (error) {
    console.log(`❌ GROQ API: FAILED`);
    console.log(`   Error: ${error.message}`);
  }
}

// Test 3: MISTRAL API
async function testMistral() {
  console.log("\n[3] Testing MISTRAL API...");
  try {
    if (!envVars.MISTRAL_API_KEY) {
      throw new Error("MISTRAL_API_KEY not found in environment");
    }

    const res = await fetch(
      "https://api.mistral.ai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${envVars.MISTRAL_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "mistral-small-latest",
          messages: [{ role: "user", content: testPrompt }],
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    const response = data?.choices?.[0]?.message?.content || "No response";
    console.log("✅ MISTRAL API: WORKING");
    console.log(`   Response: ${response.substring(0, 100)}`);
  } catch (error) {
    console.log(`❌ MISTRAL API: FAILED`);
    console.log(`   Error: ${error.message}`);
  }
}

// Test 4: HUGGINGFACE API
async function testHuggingFace() {
  console.log("\n[4] Testing HUGGINGFACE API...");
  try {
    if (!envVars.HUGGINGFACE_API_KEY) {
      throw new Error("HUGGINGFACE_API_KEY not found in environment");
    }

    const res = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mixtral-8x7B-Instruct-v0.1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${envVars.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: testPrompt,
          parameters: { max_new_tokens: 100, return_full_text: false },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    const response = Array.isArray(data)
      ? data[0]?.generated_text
      : data?.generated_text;
    console.log("✅ HUGGINGFACE API: WORKING");
    console.log(
      `   Response: ${(response || "No response").substring(0, 100)}`
    );
  } catch (error) {
    console.log(`❌ HUGGINGFACE API: FAILED`);
    console.log(`   Error: ${error.message}`);
  }
}

// Run all tests
async function runAllTests() {
  console.log("\nChecking API Keys in Environment:");
  console.log(
    `  GEMINI_API_KEY: ${envVars.GEMINI_API_KEY ? "✓ Found" : "✗ Missing"}`
  );
  console.log(
    `  GROQ_API_KEY: ${envVars.GROQ_API_KEY ? "✓ Found" : "✗ Missing"}`
  );
  console.log(
    `  MISTRAL_API_KEY: ${envVars.MISTRAL_API_KEY ? "✓ Found" : "✗ Missing"}`
  );
  console.log(
    `  HUGGINGFACE_API_KEY: ${envVars.HUGGINGFACE_API_KEY ? "✓ Found" : "✗ Missing"}`
  );

  console.log("\n" + "=".repeat(60));
  console.log("Running API Tests...");
  console.log("=".repeat(60));

  await testGemini();
  await testGroq();
  await testMistral();
  await testHuggingFace();

  console.log("\n" + "=".repeat(60));
  console.log("API Testing Complete!");
  console.log("=".repeat(60));
}

runAllTests().catch(console.error);

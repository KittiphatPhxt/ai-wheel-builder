#!/usr/bin/env -S deno run --allow-net --allow-env

/**
 * Test script to verify Gemini API integration
 */

const API_KEY = Deno.env.get("VITE_GEMINI_API_KEY") || "AIzaSyA4nenGUnZqGoyyHSpCigSx93jJ7EcqsQs";
const MODELS = ["gemini-2.5-pro", "gemini-2.5-flash"];

async function testGeminiAPI(model: string, apiKey: string): Promise<void> {
  console.log(`\n🧪 Testing Gemini API with model: ${model}`);
  console.log("=" + "=".repeat(50));

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Create a simple HTML page with a blue button that says 'Click me'. Return ONLY valid JSON in this format: {\"files\":{\"index.html\":\"...\",\"styles.css\":\"...\",\"script.js\":\"...\"}}",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.25,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    };

    console.log(`📤 Sending request to ${model}...`);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const status = response.status;
    const data = await response.json();

    console.log(`📊 Response Status: ${status}`);

    if (!response.ok) {
      console.error(`❌ API Error: ${JSON.stringify(data, null, 2)}`);
      return;
    }

    // Check for error in response body
    if (data.error) {
      console.error(`❌ Error in response: ${JSON.stringify(data.error, null, 2)}`);
      return;
    }

    // Extract content from candidates
    const candidate = data?.candidates?.[0];
    if (!candidate) {
      console.error("❌ No candidates in response");
      console.error(`Full response: ${JSON.stringify(data, null, 2)}`);
      return;
    }

    const content = candidate.content?.parts?.[0]?.text;
    if (!content) {
      console.error("❌ No text content in response");
      console.error(`Full response: ${JSON.stringify(data, null, 2)}`);
      return;
    }

    console.log(`✅ Got response from ${model}`);
    console.log(`📝 Content length: ${content.length} characters`);

    // Try to parse as JSON
    try {
      const parsed = JSON.parse(content);
      if (parsed.files?.["index.html"]) {
        console.log(`✅ Successfully parsed JSON with files!`);
        console.log(`   - index.html: ${parsed.files["index.html"].length} chars`);
        console.log(`   - styles.css: ${(parsed.files["styles.css"] || "").length} chars`);
        console.log(`   - script.js: ${(parsed.files["script.js"] || "").length} chars`);
      } else {
        console.warn(`⚠️ JSON parsed but missing files structure`);
        console.log(`Response preview: ${JSON.stringify(parsed).substring(0, 200)}...`);
      }
    } catch (e) {
      console.warn(`⚠️ Could not parse as JSON`);
      console.log(`Content preview: ${content.substring(0, 200)}...`);
    }
  } catch (error) {
    console.error(`❌ Request failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function main() {
  console.log("🔍 Gemini API Integration Test");
  console.log(`Using API Key: ${API_KEY.substring(0, 15)}...`);
  console.log(`Testing models: ${MODELS.join(", ")}`);

  for (const model of MODELS) {
    await testGeminiAPI(model, API_KEY);
  }

  console.log("\n" + "=".repeat(52));
  console.log("✅ Test completed!");
}

main().catch(console.error);

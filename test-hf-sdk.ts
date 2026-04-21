import { HfInference } from "https://esm.sh/@huggingface/inference";

const hf = new HfInference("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");

async function test() {
  try {
    const response = await hf.chatCompletion({
      model: "meta-llama/Llama-3.2-3B-Instruct",
      messages: [{ role: "user", content: "Reply with the word SUCCESS" }],
      max_tokens: 10
    });
    console.log("Status: API is working perfectly!");
    console.log("Response:", response.choices[0].message.content);
  } catch (err) {
    console.error("Status: Failed!");
    console.error(err);
  }
}

test();

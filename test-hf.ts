const hfKey = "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";

async function testHFv1() {
  const url = "https://api-inference.huggingface.co/models/meta-llama/Llama-3.2-3B-Instruct/v1/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${hfKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "meta-llama/Llama-3.2-3B-Instruct",
      messages: [{ role: "user", content: "Say hello" }],
      max_tokens: 20
    })
  });
  
  if (!res.ok) {
    console.error("HTTP Error:", res.status, res.statusText);
    const text = await res.text();
    console.error("Body:", text);
    return;
  }
  const json = await res.json();
  console.log("Success:", json.choices[0].message.content);
}

testHFv1();

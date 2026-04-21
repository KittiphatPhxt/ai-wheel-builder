import requests
headers = {"Authorization": "Bearer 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"}
url = "https://api-inference.huggingface.co/models/google/gemma-7b-it"
res = requests.post(url, headers=headers, json={"inputs": "hello"})
print(res.status_code)
print(res.text)

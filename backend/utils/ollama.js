const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434"
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "mistral"

async function ollamaGenerateJSON(prompt) {
  const resp = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: {
        // keep responses compact
        temperature: 0.2,
      },
    }),
  })
  if (!resp.ok) {
    const text = await resp.text().catch(() => "")
    throw new Error(`Ollama error ${resp.status}: ${text}`)
  }
  const data = await resp.json()
  return (data && data.response) || ""
}

async function summarizeChunkWithOllama(prompt) {
  const out = await ollamaGenerateJSON(prompt)
  return out?.trim()
}

async function synthesizeWithOllama(prompt) {
  const out = await ollamaGenerateJSON(prompt)
  return out?.trim()
}

module.exports = {
  summarizeChunkWithOllama,
  synthesizeWithOllama,
}

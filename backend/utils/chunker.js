// A simple chunker that splits on paragraph boundaries, keeping each chunk under MAX_CHUNK_CHARS.

const DEFAULT_MAX = Number.parseInt(process.env.MAX_CHUNK_CHARS || "6000", 10)

function splitIntoParagraphs(text) {
  return text
    .split(/\n\s*\n/) // split on blank-line paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
}

function chunkText(text, maxChars = DEFAULT_MAX) {
  const paragraphs = splitIntoParagraphs(text)
  const chunks = []
  let current = ""

  for (const p of paragraphs) {
    if (current.length + p.length + 2 <= maxChars) {
      current = current ? current + "\n\n" + p : p
    } else {
      if (current) chunks.push(current)

      if (p.length <= maxChars) {
        current = p
      } else {
        // paragraph longer than maxChars — hard chunk by characters
        for (let i = 0; i < p.length; i += maxChars) {
          chunks.push(p.slice(i, i + maxChars))
        }
        current = ""
      }
    }
  }

  if (current) chunks.push(current)
  return chunks
}

module.exports = { chunkText }

function splitSentences(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function wordFreq(text) {
  const freq = new Map()
  const words = (text.toLowerCase().match(/[a-zA-Z][a-zA-Z\-']+/g) || []).filter((w) => w.length > 2)
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)
  return freq
}

function scoreSentence(sent, freq) {
  const words = sent.toLowerCase().match(/[a-zA-Z][a-zA-Z\-']+/g) || []
  if (words.length === 0) return 0
  let score = 0
  for (const w of words) score += freq.get(w) || 0
  return score / Math.sqrt(words.length)
}

function topSentences(text, count) {
  const sentences = splitSentences(text)
  const freq = wordFreq(text)
  const scored = sentences.map((s) => ({ s, score: scoreSentence(s, freq) }))
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, Math.max(1, Math.min(count, scored.length))).map((x) => x.s)
}

function guessKeyTerms(text, k = 8) {
  const freq = wordFreq(text)
  const all = Array.from(freq.entries())
    .filter(([w]) => /^[a-z][a-z\-']+$/i.test(w))
    .sort((a, b) => b[1] - a[1])
  const picked = all.slice(0, k).map(([term]) => ({ term, definition: "" }))
  return picked
}

function summarizeChunkExtractive(chunk, depth = "medium") {
  const count = depth === "brief" ? 3 : depth === "detailed" ? 8 : 5
  const bullets = topSentences(chunk, count)
  return {
    sectionTitle: bullets[0]?.slice(0, 60) || "Section",
    bullets,
    keyTerms: guessKeyTerms(chunk, Math.max(5, Math.min(10, bullets.length + 2))),
  }
}

function synthesizeExtractive(chunkSummariesJSON) {
  // chunkSummariesJSON: array of JSON strings
  const sections = []
  const allKeyTerms = []
  for (const s of chunkSummariesJSON) {
    try {
      const parsed = JSON.parse(s)
      sections.push({ title: parsed.sectionTitle || "Section", bullets: parsed.bullets || [] })
      if (Array.isArray(parsed.keyTerms)) allKeyTerms.push(...parsed.keyTerms)
    } catch {
      // ignore bad JSON, treat as free text
      sections.push({ title: "Section", bullets: splitSentences(s).slice(0, 4) })
    }
  }
  const overview = sections
    .flatMap((sec) => sec.bullets)
    .slice(0, 6)
    .join(" ")
  // de-duplicate terms
  const seen = new Set()
  const keyTerms = allKeyTerms.filter((k) => {
    const t = (k.term || "").toLowerCase()
    if (!t || seen.has(t)) return false
    seen.add(t)
    return true
  })
  return { overview, sections, keyTerms }
}

module.exports = {
  summarizeChunkExtractive,
  synthesizeExtractive,
}

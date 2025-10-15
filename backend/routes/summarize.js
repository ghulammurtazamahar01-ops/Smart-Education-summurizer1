const express = require("express");
const router = express.Router();

const client = require("../utils/openaiClient");
const { chunkText } = require("../utils/chunker");

// Helper prompt builders
function buildChunkPrompt(chunk) {
  return `Summarize the following text in a concise manner suitable for student revision.

TEXT:
${chunk}

Return a JSON object: {"sectionTitle":"<short title>","bullets":["..."],"keyTerms":[{"term":"...","definition":"..."}] }`;
}

function buildSynthesisPrompt(chunkSummaries) {
  return `You are a helpful academic assistant. Given the following chunk summaries, produce a combined summary suitable for exam revision.

Return JSON:
{
  "overview": "...",
  "sections": [{"title":"...","bullets":["..."]}],
  "keyTerms": [{"term":"...","definition":"..."}]
}

CHUNKS:
${chunkSummaries.join("\n\n---\n\n")}`;
}

function buildQuizPrompt(summaryText) {
  return `You are a quiz generator for educational material.

Using the following summarized content, create 3-5 multiple-choice questions (MCQs) with four answer options each.

Return JSON in this format:
[
  {
    "question": "...",
    "choices": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "answer": "A",
    "explanation": "..."
  }
]

CONTENT:
${summaryText}`;
}

// POST /api/summarize
router.post("/summarize", async (req, res) => {
  try {
    const { text, depth = "medium" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "text required" });
    }

    // 1️⃣ Chunk input
    const chunks = chunkText(text);

    // 2️⃣ Summarize each chunk
    const chunkSummaries = [];
    for (const chunk of chunks) {
      const prompt = buildChunkPrompt(chunk);
      const resp = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are an educational assistant." },
          { role: "user", content: prompt },
        ],
        max_tokens: 600,
      });
      const textOut = resp.choices?.[0]?.message?.content?.trim();
      chunkSummaries.push(textOut || "");
    }

    // 3️⃣ Combine all summaries
    const synthPrompt = buildSynthesisPrompt(chunkSummaries);
    const synthResp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert educational summarizer.",
        },
        { role: "user", content: synthPrompt },
      ],
      max_tokens: 1500,
    });
    const combined = synthResp.choices?.[0]?.message?.content?.trim() || "";

    // Try to parse the combined JSON
    let parsed = null;
    try {
      parsed = JSON.parse(combined);
    } catch (e) {
      parsed = { overview: combined };
    }

    // 4️⃣ Generate quiz from the combined summary
    const quizPrompt = buildQuizPrompt(parsed.overview || combined);
    const quizResp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a quiz generation assistant." },
        { role: "user", content: quizPrompt },
      ],
      max_tokens: 800,
    });

    let quiz = [];
    try {
      quiz = JSON.parse(quizResp.choices?.[0]?.message?.content || "[]");
    } catch (err) {
      console.warn("Failed to parse quiz JSON");
    }

    res.json({
      chunksCount: chunks.length,
      chunkSummaries,
      combined,
      parsed,
      quiz,
      depth,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Summarization failed", details: err.message });
  }
});

module.exports = router;

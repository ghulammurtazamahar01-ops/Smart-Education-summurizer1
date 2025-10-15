const express = require("express");
const router = express.Router();
const { chunkText } = require("../utils/chunker");
const {
  summarizeChunkWithOllama,
  synthesizeWithOllama,
} = require("../utils/ollama");
const {
  summarizeChunkExtractive,
  synthesizeExtractive,
} = require("../utils/extractive");

const USE_OLLAMA =
  process.env.OLLAMA_BASE_URL || process.env.USE_OLLAMA === "1";

function buildChunkPrompt(chunk, depth = "medium") {
  const guidance =
    depth === "brief"
      ? "Keep it very short."
      : depth === "detailed"
      ? "Include more bullets and key terms."
      : "Keep it concise with a few bullets.";
  return `Summarize the following text for student revision. ${guidance}

Return ONLY valid JSON:
{"sectionTitle":"<short title>","bullets":["..."],"keyTerms":[{"term":"...","definition":"..."}]}

TEXT:
${chunk}`;
}

function buildSynthesisPrompt(chunkSummaries) {
  return `You are a helpful academic assistant. Given the following chunk summaries in JSON, produce one combined summary for exam revision.

Return ONLY JSON:
{"overview":"...","sections":[{"title":"...","bullets":["..."]}],"keyTerms":[{"term":"...","definition":"..."}]}

CHUNKS:
${chunkSummaries.join("\n\n---\n\n")}`;
}

function buildQuizPrompt(summaryJSON) {
  return `You are an academic AI assistant. Based on the following summarized content, generate 3 multiple-choice questions for students to self-test their understanding.

Return ONLY valid JSON in this structure:
{"quiz":[
  {"question":"...","choices":["A","B","C","D"],"answer":"A","explanation":"..."},
  {"question":"...","choices":["A","B","C","D"],"answer":"B","explanation":"..."}
]}

SUMMARY:
${summaryJSON}`;
}

// POST /api/summarize
// body: { text: string, depth: 'brief'|'medium'|'detailed' }
router.post("/summarize", async (req, res) => {
  try {
    const { text, depth = "medium" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "text required" });
    }

    const chunks = chunkText(text);

    const chunkSummaries = [];
    for (const chunk of chunks) {
      if (USE_OLLAMA) {
        const prompt = buildChunkPrompt(chunk, depth);
        const out = await summarizeChunkWithOllama(prompt);
        chunkSummaries.push(out || "");
      } else {
        const out = summarizeChunkExtractive(chunk, depth);
        chunkSummaries.push(JSON.stringify(out));
      }
    }

    let combined;
    if (USE_OLLAMA) {
      const synthPrompt = buildSynthesisPrompt(chunkSummaries);
      combined = await synthesizeWithOllama(synthPrompt);
    } else {
      combined = JSON.stringify(synthesizeExtractive(chunkSummaries));
    }

    let parsed = null;
    try {
      parsed = JSON.parse(combined);
    } catch (_) {
      // keep combined as raw text
    }

    let quiz = [];
    if (USE_OLLAMA && combined) {
      try {
        const quizPrompt = buildQuizPrompt(combined);
        const quizOut = await synthesizeWithOllama(quizPrompt);
        const parsedQuiz = JSON.parse(quizOut);
        quiz = parsedQuiz.quiz || [];
      } catch (err) {
        console.warn("Quiz generation failed:", err.message);
      }
    }

    res.json({
      chunksCount: chunks.length,
      chunkSummaries,
      combined,
      parsed,
      quiz,
    });
  } catch (err) {
    console.error("[free] summarize failed", err);
    res
      .status(500)
      .json({ error: "Summarization failed", details: err.message });
  }
});

module.exports = router;

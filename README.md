# Smart Education Summarizer — Starter

## Setup

1. Clone repo

2. Install backend deps:
   \`\`\`
   cd backend
   npm install
   cp .env.example .env
   # set OPENAI_API_KEY in .env
   \`\`\`

3. Install frontend deps:
   \`\`\`
   cd ../web
   npm install
   \`\`\`

## Run

- Start backend:
  \`\`\`
  cd backend
  npm run dev
  \`\`\`
- Start frontend:
  \`\`\`
  cd ../web
  npm run dev
  \`\`\`

By default frontend runs at http://localhost:3000 and backend at http://localhost:4000

## Free Mode (no paid APIs)
You can run summarization without OpenAI by enabling FREE_MODE:
1) In backend/.env set `FREE_MODE=1`. Optional: set `OLLAMA_BASE_URL` and `OLLAMA_MODEL` (e.g., `mistral`) if you have Ollama running locally; otherwise a built-in extractive summarizer is used.
2) Start the backend as usual: `cd backend && npm run dev`. Frontend continues to call `POST /api/summarize` unchanged.

Notes:
- Ollama: install and run locally (default at http://localhost:11434). Pull a model like `mistral` if desired.
- If OPENAI is configured and `FREE_MODE` is not `1`, the original OpenAI route is used.
- Node 18+ recommended (for built-in fetch used by the Ollama client).

## Notes, caveats & next steps

The starter emphasizes clarity over production hardening. For production:
- Add authentication
- Move file uploads to object storage (S3)
- Use background workers (Bull/Redis) for long running parsing
- Add rate limiting and request validation
- Swap to streaming responses for better UX
- Improve chunking using tokenizers (tiktoken)
- Add proper error handling & logging

OpenAI client usage may vary by SDK version — adapt `chat.completions.create` calls if your package uses different method names (e.g., `responses.create`).

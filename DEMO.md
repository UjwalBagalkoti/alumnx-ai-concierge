# Demo walkthrough (about 3 minutes)

Before recording: set `GEMINI_API_KEY` and `ALUMNX_MCP_URL` in `.env`, run `node --env-file=.env server.mjs`, and use a sample resume, not a real one.

1. Ask a question the knowledge base covers. Point out the source line.
2. Ask something it doesn't cover. Check that it says it can't verify it.
3. Upload a DOCX resume, correct the preview, and search.
4. Read a result's overlap summary, evidence, and any mismatch flags aloud; open its portal link.
5. Upload a scanned PDF to show the paste recovery.
6. Clear the resume and chat history, then show analytics.

Say plainly: the knowledge source is incomplete, matching is heuristic, and sign-in is a shared password.
`node eval.mjs` runs 9 synthetic checks. They are not a measure of real match quality.

# Alumnx AI Concierge

A small, dependency-free web app based on the AI FDE Talent Hunt participant guide.

The UI is split into `index.html`, `styles.css`, and `app.js`; `server.mjs` serves the files and provides the model/MCP routes.

## Run locally

1. Install Node.js 20.6 or newer.
2. Copy `.env.example` to `.env`. Set `GEMINI_API_KEY` for model-backed chat and `ALUMNX_MCP_URL` for live job search. Set both Gemini USD-per-million rates for cost calculations. Leave `HOST=127.0.0.1` for local use. `.env` is ignored by Git.
3. Run:

   ```powershell
   node --env-file=.env server.mjs
   ```

4. Open `http://localhost:4173`. The server binds to localhost by default, with lightweight per-route rate limits.

For a public deployment with Gemini or Alumnx MCP enabled, set an `APP_PASSWORD` of at least 16 characters and the service secrets in the hosting provider’s environment. The app requires that password before allowing API requests. Put the deployment behind HTTPS. A Vercel deployment with no live-service credentials runs in public guide mode: local knowledge answers work, while Gemini and live job search are unavailable. Do not put secrets in client-side code, source control, or the demo video.

## What works

- Gemini-backed chat grounded in the editable `knowledge-base.md`, with section-based local retrieval when no API key is configured. Unknown details are explicitly not guessed.
- Edit or replace the local knowledge source in Connections by pasting text or loading Markdown, TXT, DOCX, or text-based PDF. The save endpoint is restricted to loopback clients and caps content at 60,000 characters.
- Persistent browser-local conversation history that can be reopened from Recent, user feedback, a clear-history control, analytics, and CSV export. Raw resume text is kept in memory and is not saved with chat history.
- Resume text extraction for TXT, DOCX, and best-effort text-based PDFs, local skill spotting, and a server-side MCP proxy. The app discovers and calls the portal's resume search tool when the MCP endpoint is configured.
- Resume text opens in a review dialog before it leaves the browser; unsupported required MCP search inputs are reported instead of being filled with guessed values.
- Ranks structured portal results by recognized skills, seniority, experience, and location. It flags large mismatches and uses overlap labels rather than claiming a hiring prediction. The skill list and weights are heuristic and not validated on real outcomes. It keeps portal-provided links and does not invent listings.
- The server proxy allows initialization, tool discovery, and job-search tools only. The `post_job` tool and unrelated MCP operations are blocked server-side.
- Public binding with live integrations requires a 16+ character access password. It uses a signed, HTTP-only, same-site cookie; the knowledge-base editor remains local-machine only. A credential-free Vercel guide-mode demo has no access gate because it receives no third-party secrets and cannot run live job search.
- Public files are allowlisted, so the server does not serve the knowledge base, environment template, or source files.
- MCP follow-up requests include the negotiated protocol version, and the client handles both JSON and event-stream responses.
- MCP requests time out after 12 seconds and reject responses larger than 1 MB.
- The Connections panel runs a read-only MCP handshake and tool-list check, without sending a resume, so it can confirm whether resume and keyword search tools are actually exposed.
- Gemini API input/output token counts from the API response. Cost is calculated only when both model rates are configured; otherwise the UI marks its local character-based cost as illustrative.
- Responsive layout; no package install or third-party runtime dependency is required.

## Vercel deployment

`vercel.json` includes the read-only knowledge file in the API function bundle, and `api/[...route].mjs` adapts the same request handler for Vercel. A no-secret deployment is a public guide-mode demo only. Add Gemini and Alumnx MCP secrets only with a strong `APP_PASSWORD`; no API key or personal MCP URL is included in this repository.

## Local checks

Run `node --check server.mjs`, `node --check app.js`, `node --check match.js`, and `node eval.mjs` from the project folder. The evaluation uses synthetic examples only and does not measure real match quality. `node --env-file=.env check-live.mjs` makes a small live Gemini request and performs read-only MCP initialization/tool discovery; it needs your credentials and MCP URL.

See [SUBMISSION.md](SUBMISSION.md) for the official contest forms and required deliverables.

## Current limits

The provided `knowledge-base.md` contains only participant-guide facts. The guide-linked Google Doc currently reports that it is in the owner's bin, so its Alumnx programs, cohorts, and success-story content could not be loaded. Import an accessible copy before evaluation. PDF text extraction is best-effort and scanned files may need text pasted into chat. Live chat needs a Gemini API key, live job search needs your personal MCP URL, and accurate cost needs your billing rates. Browser-local history is not a shared production database. `APP_PASSWORD` is a shared demo gate, not individual user accounts; add identity-provider authentication and production data storage before a public launch.


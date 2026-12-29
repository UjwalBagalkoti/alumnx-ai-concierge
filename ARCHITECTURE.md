# Architecture and flow

```mermaid
flowchart LR
  U[Participant] --> UI[Browser app: chat, resume upload, feedback]
  UI -->|Chat history| API[Node server: chat and MCP proxy]
  API -->|Knowledge-grounded prompt| MODEL[Gemini API]
  KB[Editable knowledge-base.md] --> API
  U -->|Password cookie on public host| AUTH[Access gate]
  UI -->|Conversation, feedback, usage| LS[(Browser local storage)]
  UI -->|Resume text over same origin| API
  API -->|ALUMNX_MCP_URL from server environment| MCP[Alumnx Jobs MCP]
  MCP -->|search_jobs_by_resume results and links| API --> UI
  UI --> D[Analytics dashboard and CSV export]
```

## Request flow

1. When `GEMINI_API_KEY` is configured, the browser posts the current conversation to the same-origin Node server. The server loads `knowledge-base.md`, applies a grounded-answer and sentiment instruction, and calls Gemini. It returns the response, sentiment, and API usage counts. Without a key, the app tries curated guide answers followed by section-based local retrieval.
2. The bundled knowledge file contains only facts transcribed from the participant guide. Replace it with the official Alumnx knowledge base for evaluation; unknown facts are not supplied by this starter file.
   The local Connections panel can replace or edit that file using pasted text or Markdown, TXT, DOCX, or text-based PDF inputs. Server-side knowledge editing is loopback-only and length-limited.
3. Conversation history and explicit feedback are saved in that browser. Users can reopen a saved conversation or clear the stored history. The analytics screen aggregates these records and exports input/output tokens, costs, and sentiment. Raw resume text is not stored in the conversation log. This is local browser storage, not shared production analytics.
4. A selected resume is parsed locally (TXT, DOCX, and best-effort text-based PDF), then shown in a review dialog for correction. Raw resume text stays in browser memory and is sent only to the same-origin Node server when it calls the participant's MCP endpoint. The MCP input builder maps recognized schema fields and refuses unsupported required fields rather than guessing.
5. The Connections panel can run a read-only MCP initialization and tool-list health check before any resume is sent. The Node server forwards only initialization, discovery, and search methods to the endpoint in `ALUMNX_MCP_URL`; it rejects calls to job-posting tools. MCP requests time out after 12 seconds and responses are capped at 1 MB. The browser carries forward the negotiated protocol version and handles JSON or SSE responses. If resume-search results are structured, it ranks returned jobs by recognized skill overlap and seniority, experience, and location evidence. It flags large mismatches and shows only portal-provided links.
6. Model token counts come from Gemini's response metadata. Cost uses configured per-million rates; local fallback usage remains an illustrative estimate.
7. The app binds to localhost by default. Public binding requires an access password and protects API routes with a signed HTTP-only same-site session cookie. Static file serving is allowlisted.

## Production work still needed

- Replace the starter knowledge file with Alumnx's actual knowledge base and verify that the model's answers cite the correct sections.
- Confirm the portal's live MCP protocol behavior and `search_jobs_by_resume` input schema against the participant's personal endpoint.
- Add identity-provider authentication and a privacy-reviewed database for cross-user analytics. Password-gate protection is a small shared-secret access layer, not organization-wide identity management. PDF text extraction remains best-effort for scanned PDFs.
- Deploy the app and prepare the requested GitHub repository and 2–3 minute walkthrough video.

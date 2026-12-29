# Alumnx AI FDE Talent Hunt — available reference facts

This starter knowledge base is transcribed from the participant guide supplied with the task. Replace or extend it with the official Alumnx AI Labs knowledge-base document before presenting this as a general Alumnx concierge.

## Challenge

Build a web-based AI conversational agent for Alumnx AI Labs with a WhatsApp-style chat experience. The agent should answer questions from an Alumnx knowledge base, maintain conversation context and history, analyze resumes and recommend relevant jobs from the Alumnx Jobs portal, track token usage and costs, collect user feedback, infer sentiment when feedback is absent, and display analytics.

## Required scopes

1. Knowledge-based chat: answer from the provided source, say when an answer is absent, preserve conversation context/history across sessions, and track input/output and stage-wise token use and estimated cost.
2. Resume analysis and job recommendations: accept PDF or Word resumes, identify relevant skills, experience, and qualifications, search the Alumnx Jobs portal, and show recommended jobs using the portal-returned links. The portal exposes `search_jobs_by_keyword` and `search_jobs_by_resume`; do not use `post_job`.
3. Analytics: show question types, conversation sentiment, explicit feedback distribution, token use and estimated cost, and conversation-level analytics. Users can give Happy, Neutral, or Not happy feedback. Clearly distinguish user feedback from AI-inferred sentiment.

## Evaluation

The score totals 100: working product 30; answer and job-match quality 25; technical decisions 20; architecture, video, and explanation 15; cost and security 10.

## Deliverables and schedule

Submit a deployed application URL, GitHub repository URL with run instructions, and a 2–3 minute explanation video by 3 January 2027 at 23:59:59 IST. Submit the agent architecture separately by 2 January. The guide lists results on 7 January 2027.

## Safety and privacy requirements

Use only your own resume or a made-up resume when testing. Keep API keys and the personal MCP URL in environment variables. Never put them in source code, GitHub, or the demo video. Search jobs only; do not post jobs.

## Source limits

The separate Alumnx AI Labs knowledge-base document is referenced by the guide but was not supplied to this app. The linked Google Doc currently reports that it is in the owner's bin. Do not infer specific programs, cohort details, founders' biographies, success stories, or live job listings from this file.

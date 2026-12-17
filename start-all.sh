#!/usr/bin/env bash
# HARNESS: starts every Google ADK JS + Angular server on its harness ports (QA-RULES §4: never 3000/8000).
#   8660 Copilot Runtime with the in-process ADK JS agent (frontend/server.ts; doc: 8200, set with PORT),
#        /threads mount with CopilotKit Intelligence, /voice mount
#   4660 ng serve (doc: 4200)
#   4661 ng serve for frontend-headless/ (Headless UI page only, isolated app)
# Keys: frontend/.env (GOOGLE_API_KEY; optional OPENAI_API_KEY for Voice transcription),
#       frontend/.env.intelligence (CPK_INTELLIGENCE_API_KEY); see .env.example.
cd "$(dirname "$0")"
mkdir -p logs

(cd frontend && PORT=8660 npx tsx server.ts > ../logs/runtime-8660.log 2>&1) &
(cd frontend && npm start > ../logs/angular-4660.log 2>&1) &
(cd frontend-headless && npm start > ../logs/angular-headless-4661.log 2>&1) &  # HARNESS: isolated Headless UI app
wait

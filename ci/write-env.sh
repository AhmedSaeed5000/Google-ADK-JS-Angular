#!/usr/bin/env bash
# CI only: writes this repo's env files from the job's secrets (never logged). Called by the
# generated .github/workflows/daily.yml; this file is the repo-specific part of that workflow.
set -eu
[ -n "${GOOGLE_API_KEY:-}" ] || echo "::warning::secret GOOGLE_API_KEY is not set; the ADK JS agents (Gemini) will fail"
printf 'GOOGLE_API_KEY=%s\n' "${GOOGLE_API_KEY:-}" > frontend/.env
printf 'OPENAI_API_KEY=%s\n' "${OPENAI_API_KEY:-}" >> frontend/.env  # Voice page transcription
# Threads pages (Intelligence): frontend/server.ts reads CPK_INTELLIGENCE_API_KEY from the job's env
# (the workflow exports every key in registry.json), so only the local file is written when it is set.
if [ -n "${CPK_INTELLIGENCE_API_KEY:-}" ]; then
  printf 'CPK_INTELLIGENCE_API_KEY=%s\n' "$CPK_INTELLIGENCE_API_KEY" > frontend/.env.intelligence
fi

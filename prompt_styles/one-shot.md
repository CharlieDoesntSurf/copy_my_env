Build a working app called Field Notes in this repository. Read AGENTS.md and BRIEF.md if present. Preserve existing work and scaffold in place. Use React, TypeScript, Vite, Tailwind CSS and npm with Node 22.12+ LTS.

A developer should be able to capture a short observation and find it after a reload. Design one dark, responsive screen with a labeled composer, live character count, Save button, search and timestamped notes, newest first. Use warm white text, one accent color, visible keyboard focus and distinct empty and no-results states.

Save only in this browser. Label that clearly. Store a UUID, trimmed plain-text body (1–500 characters) and ISO created_at value per note. Isolate storage in one module. Reject blank or oversized input. If saving fails, keep the draft and offer a retry. No accounts, external services, secrets or deployment.

Implement the app and a short README. Add a noninteractive npm test command covering validation, ordering, search and failed writes. Run npm test and npm run build, fix failures and rerun. In a browser at 390 and 1440 pixels wide, save two notes, reload, search with mixed case, then clear the search. Report how to run the app, the checks you passed and any checks you could not perform.

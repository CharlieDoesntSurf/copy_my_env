# Maintaining Copy my env

This repository is a public teaching site and a starter library. Work inside this repository. Its parent workspace and sibling apps may contain private data.

- Use npm and the checked-in lockfile. The website lives in src/. The examples in retrieving_data/, project_context/, prompt_styles/ and supabase/ are shared between the site and the repository.
- Keep project-specific instructions in this file. Files named AGENTS.md.example are templates. Do not apply them to this guide.
- Never embed local credentials, server keys, capture files or account details. Keep the environment examples blank. Use sample data and local tests by default.
- Keep GitHub Pages paths relative. Update src/library.ts when adding a copyable file. For new static graphics, include them in scripts/offline.mjs as well.
- For the Supabase screenshot walkthrough, use reviewed images from a development project. Remove account information, project identifiers and keys before placing screenshots in public/.
- Run npm test and npm run build. For UI changes, run npm run test:ui with Chrome installed and inspect mobile and desktop results. Recheck the standalone guide.

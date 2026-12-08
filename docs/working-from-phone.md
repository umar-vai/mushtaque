# Working from the phone (Claude Code on the web / mobile)

1. Open claude.ai/code (or the Claude app → Code) and start a session on the GitHub repo `umar-vai/mushtaque`.
2. Claude reads `CLAUDE.md` and `docs/roadmap.md` automatically — just say what you want changed.
3. The cloud session runs `npm install`, edits code, runs `npm run typecheck` / `npm test`, and opens a PR.
4. CI deploys a **preview URL** for the PR (Cloudflare Worker version preview) — open it on the phone to check.
5. Merge the PR → production deploy to drmushtaque.com, and an OTA update to installed apps.

What the cloud session cannot do: run an Android emulator, see files on the office computer
(`_private/` stays local), or use local Cloudflare login. Deploys happen in GitHub Actions with repo secrets.

# ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ — PSEB Primary Hub

Mobile-first Punjabi primary education hub (Classes 1–5) with live Google Sheets sync, Firebase Auth/Firestore Admin, 7 switchable themes, PA/HI/EN support, Classroom Mode, and Videos Hub.

## Repository Layout

- `Main Website Code/ਪ੍ਰਾਇਮਰੀ-ਸਿੱਖਿਆ-ਪੰਜਾਬ-—-pseb-primary-hub/` — React 19 + Vite + Express + Firebase web app.
- `.devcontainer/devcontainer.json` — GitHub Codespaces / cloud workspace config (Node.js 22, Python 3.12, **FFmpeg**, port `3000`).
- `.github/workflows/ci.yml` — Automated build & typecheck workflow on GitHub Actions.
- `Books/` — Local-only textbook PDFs (gitignored because files exceed GitHub's 100 MB limit).

## Run on GitHub Codespaces (Cloud Server)

1. Open this repository on GitHub and click **Code → Codespaces → Create codespace on main**.
2. Wait for setup to finish (Node.js 22, Python 3.12, **FFmpeg**, and `npm install` run automatically).
3. In the Codespace terminal, start the server:

```bash
cd "Main Website Code/ਪ੍ਰਾਇਮਰੀ-ਸਿੱਖਿਆ-ਪੰਜਾਬ-—-pseb-primary-hub"
npm run dev
```

Port `3000` will forward automatically with a live preview link.

## Run Locally

```bash
cd "Main Website Code/ਪ੍ਰਾਇਮਰੀ-ਸਿੱਖਿਆ-ਪੰਜਾਬ-—-pseb-primary-hub"
npm install
npm run dev
```

Create `.env.local` (see `.env.example`) if using server-side Gemini keys. Never commit real secrets.

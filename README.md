# Buddy2.0# AI Work Buddy

A college IoT + AI project: a productivity website (focus timer, notes, reminders, Mochi pet, voice, stats) with a Gemini-powered assistant and an ESP32 + MAX7219 8x8 LED matrix.

## Structure

| File | Purpose |
|------|---------|
| `index.html` | All pages (sections) and UI |
| `style.css` | Dark violet theme, responsive layout |
| `app.js` | Frontend logic, localStorage, ESP32 calls |
| `api/chat.js` | Vercel serverless function that calls Gemini securely |
| `package.json` | Installs `@google/genai` on Vercel |

## Deploy

1. Push this folder to a GitHub repository (files at the repo root).
2. In Vercel: **Add New → Project → import the repo**. Framework preset: **Other**. No build command.
3. In **Settings → Environment Variables** add `GEMINI_API_KEY` (key from Google AI Studio). Optional: `GEMINI_MODEL`.
4. **Redeploy** (variables only apply to new deployments).

## Security

The API key lives only in Vercel's environment variables and is read in `api/chat.js`. It is never sent to the browser. Never put it in `app.js` or commit it to GitHub.

## ESP32

The browser calls `http://<ESP32-IP>/api/status`, `/hello`, `/study`, `/pet`, `/clear`, `/message?text=...`. An HTTPS site (Vercel) may be blocked from calling HTTP devices (mixed content), and the ESP32 must send `Access-Control-Allow-Origin: *`. A secure backend or companion app is the planned future fix.

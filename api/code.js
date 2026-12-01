import { GoogleGenAI } from '@google/genai';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.7-flash';
const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

const SYSTEM_PROMPT =
  'You are AI Work Buddy, a friendly, concise productivity and study assistant inside a college IoT project. ' +
  'Help with study plans, focus, notes, reminders and basic electronics/ESP32 questions. ' +
  'Keep answers short and practical unless asked for detail.';

// Turn the frontend history ({role, text}) into Gemini "contents".
function buildContents(messages) {
  const out = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (!m || typeof m.text !== 'string' || !m.text.trim()) continue;
    const role = m.role === 'model' ? 'model' : 'user';
    const text = m.text.slice(0, MAX_CHARS);
    const last = out[out.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += '\n' + text; // merge consecutive same-role turns
    } else {
      out.push({ role, parts: [{ text }] });
    }
  }
  while (out.length && out[0].role !== 'user') out.shift(); // must start with the user
  return out;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST with a JSON body.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing GEMINI_API_KEY. Add it in Vercel and redeploy.' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  if (!body || !Array.isArray(body.messages)) {
    return res.status(400).json({ error: 'Request body must be {"messages":[{"role","text"}]}.' });
  }

  const contents = buildContents(body.messages);
  if (!contents.length) {
    return res.status(400).json({ error: 'No valid message to send.' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: { systemInstruction: SYSTEM_PROMPT }
    });
    const reply = response.text;
    if (!reply) {
      return res.status(502).json({ error: 'Gemini returned an empty reply (it may have been filtered). Try rephrasing.' });
    }
    return res.status(200).json({ reply });
  } catch (err) {
    console.error('Gemini error:', err && err.message ? err.message : err);
    const status = err && (err.status || err.code);
    if (status === 429) return res.status(429).json({ error: 'Gemini rate limit or quota reached. Wait a minute and try again.' });
    if (status === 400 || status === 403) return res.status(502).json({ error: 'Gemini rejected the request. Check that the API key is valid and the model name "' + MODEL + '" is available to you.' });
    if (status === 404) return res.status(502).json({ error: 'Model "' + MODEL + '" was not found. Set GEMINI_MODEL in Vercel to a model listed in Google AI Studio.' });
    return res.status(502).json({ error: 'Could not reach Gemini. Try again shortly.' });
  }
}

function safeParse(s) {
  try { return JSON.parse(s); } catch (e) { return null; }
}

import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';

const envPath = '.env.local';
if (!fs.existsSync(envPath)) {
  console.log('GEMINI_LIVE_TEST: SKIP (.env.local missing)');
  process.exit(0);
}

const txt = fs.readFileSync(envPath, 'utf8');
const m = txt.match(/^VITE_GEMINI_API_KEY=(.*)$/m);
let apiKey = m && m[1] ? m[1].trim() : '';
apiKey = apiKey.replace(/^['\"]|['\"]$/g, '');

if (!apiKey) {
  console.log('GEMINI_LIVE_TEST: SKIP (no key)');
  process.exit(0);
}

const ai = new GoogleGenAI({ apiKey });

try {
  const r = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Reply with exactly OK',
  });

  const t = (r.text || '').trim();
  if (t.includes('OK')) {
    console.log('GEMINI_LIVE_TEST: PASS');
  } else {
    console.log('GEMINI_LIVE_TEST: FAIL (unexpected response)');
    console.log(`Response: ${t}`);
    process.exit(1);
  }
} catch (e) {
  console.log('GEMINI_LIVE_TEST: FAIL');
  console.log(e && e.message ? e.message : String(e));
  process.exit(1);
}

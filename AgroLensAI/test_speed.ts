import dotenv from 'dotenv';
dotenv.config();
import { GoogleGenAI } from '@google/genai';

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const candidates = [
    'gemini-flash-lite-latest',
    'gemini-flash-latest',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.7-flash',
    'gemini-3.8-flash',
  ];
  for (const m of candidates) {
    const t0 = Date.now();
    try {
      const res = await ai.models.generateContent({ model: m, contents: 'Say OK' });
      console.log(`? ${m}: ${Date.now() - t0}ms -> "${res.text?.trim()}"`);
    } catch (e) {
      console.log(`? ${m}: ${e.message?.slice(0, 120)}`);
    }
  }
}
test().catch(console.error);

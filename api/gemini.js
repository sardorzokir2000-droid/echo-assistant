// Vercel serverless function: /api/gemini
// Держит API-ключ на сервере — фронтенд его никогда не видит.
// Бесплатный тариф Gemini: до 1500 запросов/день на модели Flash, карта не нужна.
// Ключ бери на aistudio.google.com → Get API Key, и добавь в Vercel как GEMINI_API_KEY.

const MODEL = 'gemini-2.5-flash';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY не настроен на сервере' });
    return;
  }

  const { systemPrompt, messages } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages required' });
    return;
  }

  // Gemini использует роли "user"/"model" вместо "user"/"assistant"
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

  try {
    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: systemPrompt
          ? { role: 'user', parts: [{ text: systemPrompt }] }
          : undefined,
        generationConfig: {
          maxOutputTokens: 400,
          temperature: 0.8,
        },
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      res.status(geminiRes.status).json(data);
      return;
    }

    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';

    res.status(200).json({ text });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unknown error' });
  }
}

const SYSTEM_PROMPT = `Ты — голосовой ассистент по имени ECHO, встроенный в личное устройство пользователя.
Отвечай кратко (2-4 предложения), разговорным языком — твой ответ будет озвучен вслух, поэтому избегай списков, markdown, символов и длинных технических блоков.
Если вопрос требует кода — опиши логику словами вместо самого кода.
Отвечай на том языке, на котором к тебе обратились.`;

export async function askEcho(messageHistory) {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemPrompt: SYSTEM_PROMPT,
      messages: messageHistory,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Server error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return (data.text || '...').trim();
}

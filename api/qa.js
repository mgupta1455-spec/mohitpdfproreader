// Vercel serverless function: AI-powered Q&A generation.
// Activates automatically when ANTHROPIC_API_KEY or OPENAI_API_KEY is set in Vercel.
// Without a key it returns 501 and the app falls back to its free offline generator.

const PROMPT = (text, count) => `You are a teacher writing a quiz from a document.
Write ${count} multiple-choice questions that test understanding of the most important ideas in the text below.
Rules: exactly 4 options per question, exactly one correct, plausible distractors, short explanation quoting or paraphrasing the text.
Return ONLY JSON in this shape, no prose:
{"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}]}

TEXT:
"""${text}"""`;

function extractJson(s) {
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('No JSON in model output');
  return JSON.parse(s.slice(start, end + 1));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const text = String(body.text || '').slice(0, 15000);
  const count = Math.max(3, Math.min(30, Number(body.count) || 10));
  if (text.length < 200) return res.status(400).json({ error: 'Not enough text' });

  try {
    let raw;
    if (process.env.ANTHROPIC_API_KEY) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5',
          max_tokens: 4000,
          messages: [{ role: 'user', content: PROMPT(text, count) }],
        }),
      });
      if (!r.ok) throw new Error(`Anthropic ${r.status}: ${await r.text()}`);
      const data = await r.json();
      raw = data.content?.map((c) => c.text || '').join('') || '';
    } else if (process.env.OPENAI_API_KEY) {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: PROMPT(text, count) }],
        }),
      });
      if (!r.ok) throw new Error(`OpenAI ${r.status}: ${await r.text()}`);
      const data = await r.json();
      raw = data.choices?.[0]?.message?.content || '';
    } else {
      return res.status(501).json({ error: 'No AI key configured' });
    }

    const parsed = extractJson(raw);
    const questions = (parsed.questions || [])
      .filter((q) => q && q.q && Array.isArray(q.options) && q.options.length >= 2)
      .map((q) => ({
        q: String(q.q),
        options: q.options.slice(0, 4).map(String),
        answer: Math.max(0, Math.min(3, Number(q.answer) || 0)),
        explanation: String(q.explanation || ''),
      }));
    return res.status(200).json({ questions });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: 'AI generation failed' });
  }
}

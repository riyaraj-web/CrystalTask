// Vercel serverless function for AI features
// Uses Groq API (llama-3.3-70b-versatile) in JSON mode

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check API key
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ 
      error: 'Server configuration error: GROQ_API_KEY not set. Add it to your Vercel environment variables.' 
    });
  }

  try {
    const { mode, payload } = req.body;

    if (!mode || !payload) {
      return res.status(400).json({ error: 'Missing mode or payload' });
    }

    let systemPrompt, userPrompt, response;

    switch (mode) {
      case 'draft':
        response = await handleDraft(payload, apiKey);
        break;
      
      case 'check':
        response = await handleCheck(payload, apiKey);
        break;
      
      case 'coach':
        response = await handleCoach(payload, apiKey);
        break;
      
      default:
        return res.status(400).json({ error: `Unknown mode: ${mode}` });
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error('AI handler error:', error);
    return res.status(500).json({ 
      error: error.message || 'AI request failed' 
    });
  }
}

async function handleDraft(payload, apiKey) {
  const { employeeName, month, scores, notes, history } = payload;

  const systemPrompt = `You help managers write fair, specific, and kind performance feedback. 

Rules:
- Ground every statement in the scores provided, the manager's notes, or the employee's history
- NEVER invent incidents, examples, or facts not given to you
- Include one genuine strength, one concrete area to improve, and one next step
- If history exists, mention change vs last month
- Write 3-5 sentences in second person, plain language
- Be specific but supportive`;

  const historyText = history && history.length > 0
    ? `Previous reviews:\n${history.map(r => 
        `${r.month}: Scores ${r.output_quality}/${r.attendance}/${r.teamwork}. Comment: "${r.comment}"`
      ).join('\n')}`
    : 'No previous reviews (this sets the baseline).';

  const userPrompt = `Employee: ${employeeName}
Month: ${month}
Scores: Output quality ${scores.outputQuality}/5, Attendance ${scores.attendance}/5, Teamwork ${scores.teamwork}/5

Manager's notes: "${notes || '(none)'}"

${historyText}

Write feedback for this employee based only on the information above.`;

  const result = await callGroq(systemPrompt, userPrompt, apiKey);
  return { comment: result.comment };
}

async function handleCheck(payload, apiKey) {
  const { scores, comment, history } = payload;

  const systemPrompt = `You audit performance reviews before submission. Flag only REAL problems, max 4:
1. Comment tone contradicts scores
2. A score with no supporting evidence in the comment
3. Vague phrases with no example
4. Halo effect (all three scores identical with no differentiation)
5. A 2+ point swing vs last month without explanation
6. Language about personality instead of work

Return "ok" if the review is fair and consistent, or "review" with specific issues.`;

  const lastReview = history && history.length > 0 ? history[0] : null;
  const lastText = lastReview
    ? `Last review: ${lastReview.month}, scores ${lastReview.output_quality}/${lastReview.attendance}/${lastReview.teamwork}`
    : 'No previous review';

  const userPrompt = `Current review:
Scores: Output quality ${scores.outputQuality}/5, Attendance ${scores.attendance}/5, Teamwork ${scores.teamwork}/5
Comment: "${comment}"

${lastText}

Audit this review. Return JSON with "verdict" (ok or review) and "issues" array if verdict is "review".`;

  const result = await callGroq(systemPrompt, userPrompt, apiKey);
  return result;
}

async function handleCoach(payload, apiKey) {
  const { employeeName, reviews } = payload;

  const systemPrompt = `You are a supportive career coach analyzing an employee's performance reviews. Use only the data given. Be honest but encouraging.

Return JSON with:
- summary: 2-3 sentences on trend
- strengths: array of strings (key strengths shown across reviews)
- focus: string (one main area to develop)
- next_steps: array of 2 concrete action items`;

  const reviewsText = reviews.map(r => 
    `${r.month}: Average ${((r.output_quality + r.attendance + r.teamwork) / 3).toFixed(1)}/5 (Output ${r.output_quality}, Attendance ${r.attendance}, Teamwork ${r.teamwork}). Manager said: "${r.comment}"`
  ).join('\n\n');

  const userPrompt = `Employee: ${employeeName}

Recent reviews (newest first):
${reviewsText}

Provide a progress summary and coaching for this employee based only on these reviews.`;

  const result = await callGroq(systemPrompt, userPrompt, apiKey);
  return result;
}

async function callGroq(systemPrompt, userPrompt, apiKey) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Groq API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('No response from AI model');
  }

  try {
    return JSON.parse(content);
  } catch (e) {
    throw new Error('AI returned invalid JSON');
  }
}

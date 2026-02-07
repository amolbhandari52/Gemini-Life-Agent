// Gemini API integration helper
export async function callGemini(prompt: string): Promise<any> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();

    // Extract text from Gemini response
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('No text in Gemini response');
    }

    return text;
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

// Generate a 30-day plan for a goal
export async function generatePlan(goal: string): Promise<any> {
  const prompt = `You are an AI life coach that creates detailed 30-day execution plans for life goals.

User's Goal: ${goal}

Create a comprehensive 30-day action plan to achieve this goal. Each day should have a specific, actionable task with a clear reason.

YOU MUST respond with ONLY valid JSON in this exact format (no markdown, no code blocks, no extra text):

{
  "title": "A short, inspiring title for the goal",
  "summary": "A 2-3 sentence overview of the strategy",
  "days": [
    {
      "day": 1,
      "task": "Specific actionable task for day 1",
      "reason": "Why this task is important for the goal"
    },
    {
      "day": 2,
      "task": "Specific actionable task for day 2",
      "reason": "Why this task is important for the goal"
    }
  ]
}

Generate all 30 days. Make tasks progressively build on each other. Be specific and practical.

CRITICAL: Return ONLY the JSON object. No other text.`;

  const response = await callGemini(prompt);
  console.log('Raw Gemini response (first 500 chars):', response.substring(0, 500));

  // Clean response and parse JSON
  let cleanedResponse = response.trim();

  // Remove markdown code blocks if present
  if (cleanedResponse.startsWith('```json')) {
    cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  } else if (cleanedResponse.startsWith('```')) {
    cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
  }

  console.log('Cleaned response (first 500 chars):', cleanedResponse.substring(0, 500));

  try {
    const parsed = JSON.parse(cleanedResponse);
    console.log('Successfully parsed JSON. Keys:', Object.keys(parsed));
    return parsed;
  } catch (error) {
    console.error('Failed to parse Gemini response. Full response:', cleanedResponse);
    console.error('Parse error:', error);
    throw new Error('Invalid JSON response from Gemini');
  }
}

// Review progress and update plan
export async function reviewProgress(
  goal: string,
  currentProgress: number,
  days: any[]
): Promise<any> {
  const prompt = `You are an AI life coach reviewing progress on a goal.

Goal: ${goal}
Current Progress: Day ${currentProgress} of 30

The user has completed day ${currentProgress} and is moving to day ${currentProgress + 1}.

Provide a short, motivational message (1-2 sentences) about their progress.

YOU MUST respond with ONLY valid JSON in this exact format (no markdown, no code blocks):

{
  "progress": ${Math.min(currentProgress + 1, 30)},
  "message": "A motivational message about their progress"
}

CRITICAL: Return ONLY the JSON object. No other text.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('No text in Gemini response');
    }

    // Clean response and parse JSON
    let cleanedResponse = text.trim();

    // Remove markdown code blocks if present
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
    }

    console.log('Cleaned review response:', cleanedResponse);

    const parsed = JSON.parse(cleanedResponse);

    // Return with the same days array (no changes to tasks)
    return {
      progress: parsed.progress,
      message: parsed.message,
      updatedDays: days // Keep the same days
    };
  } catch (error) {
    console.error('Failed to parse Gemini review response:', error);

    // Fallback: just increment progress with a generic message
    return {
      progress: Math.min(currentProgress + 1, 30),
      message: `Great job completing day ${currentProgress}! Keep up the momentum!`,
      updatedDays: days
    };
  }
}

import Anthropic from '@anthropic-ai/sdk';
import { ANALYSIS_SYSTEM_PROMPT } from '@/lib/constants';

export async function POST(request) {
  try {
    const { transcript } = await request.json();

    if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
      return Response.json(
        { error: 'Transcript is required and must be a non-empty string.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      return Response.json(
        { error: 'ANTHROPIC_API_KEY is not configured. Please add it to .env.local or use Verified Mode.' },
        { status: 500 }
      );
    }

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-5-20250514',
      max_tokens: 8192,
      system: ANALYSIS_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `CONVERSATION TRANSCRIPT:\n"""\n${transcript}\n"""\nReturn the structured client intelligence JSON per the schema.`,
        },
      ],
    });

    // Extract text content from the response
    const responseText = message.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('');

    // Parse JSON — Claude should return raw JSON per the system prompt
    let analysisData;
    try {
      // Try to parse directly
      analysisData = JSON.parse(responseText);
    } catch {
      // If it fails, try to extract JSON from markdown fences or surrounding text
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[1]);
      } else {
        // Last resort: find the first { and last }
        const start = responseText.indexOf('{');
        const end = responseText.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
          analysisData = JSON.parse(responseText.substring(start, end + 1));
        } else {
          throw new Error('Could not parse JSON from model response');
        }
      }
    }

    // Basic schema validation — check required top-level keys
    const requiredKeys = ['meta', 'risk_attention_flags', 'weekly_summary', 'sections', 'recommended_next_action'];
    const missingKeys = requiredKeys.filter(key => !(key in analysisData));
    if (missingKeys.length > 0) {
      return Response.json(
        { error: `Model output missing required keys: ${missingKeys.join(', ')}` },
        { status: 422 }
      );
    }

    // Update meta with actual model used
    analysisData.meta = {
      ...analysisData.meta,
      model_used: message.model || 'claude-sonnet-4-5-20250514',
      analysis_date: new Date().toISOString().split('T')[0],
    };

    return Response.json({ data: analysisData });
  } catch (error) {
    console.error('Analysis error:', error);
    return Response.json(
      { error: error.message || 'An unexpected error occurred during analysis.' },
      { status: 500 }
    );
  }
}

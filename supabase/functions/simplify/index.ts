// Supabase Edge Function: simplify
// Zero-Retention text processing with strict JSON validation, meaning-preservation check, and rate limiting

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.0';
import { validateInput } from './validation.ts';
import { performMeaningCheck } from './preservation.ts';
import { SIMPLIFIER_SYSTEM_PROMPT } from './prompt.ts';
import { SimplifyResponsePayload } from './types.ts';

const TIMEOUT_MS = 30000;
const ANON_RATE_LIMIT_PER_HOUR = 20;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const startTime = Date.now();
  let requestId = '';
  let userId = '';
  let charCount = 0;

  // Supabase service client for logging telemetry only
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // Helper to log telemetry metadata ONLY (Zero-Retention: Never log text)
  async function logTelemetry(status: 'success' | 'failed', errorCode?: string) {
    if (!requestId || !userId) return;
    try {
      await supabase.from('usage_events').insert({
        request_id: requestId,
        user_id: userId,
        char_count: charCount,
        status,
        error_code: errorCode,
        latency_ms: Date.now() - startTime,
      });
    } catch (err) {
      console.error('Failed to record telemetry metadata:', err);
    }
  }

  try {
    // 1. Authenticate JWT (Registered or Anonymous)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error_code: 'UNAUTHORIZED', message: 'Missing Authorization header.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error_code: 'UNAUTHORIZED', message: 'Invalid or expired auth session.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    userId = user.id;
    const isAnonymous = Boolean(user.is_anonymous);

    // 2. Parse & Validate Input Payload
    let body: { requestId?: string; text?: string; level?: string };
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error_code: 'INVALID_INPUT', message: 'Invalid JSON request body.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    requestId = body.requestId || '';
    const text = body.text || '';
    const level =
      body.level === 'Detailed' || body.level === 'Beginner' ? body.level : 'Simple';
    charCount = text.length;

    const validation = validateInput(text, requestId);
    if (!validation.valid) {
      await logTelemetry('failed', validation.code);
      return new Response(
        JSON.stringify({ error_code: validation.code, message: validation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Rate Limit Check (20 requests per hour for anonymous users)
    if (isAnonymous) {
      const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
      const { count, error: countError } = await supabase
        .from('usage_events')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', oneHourAgo);

      if (!countError && typeof count === 'number' && count >= ANON_RATE_LIMIT_PER_HOUR) {
        await logTelemetry('failed', 'RATE_LIMITED');
        return new Response(
          JSON.stringify({
            error_code: 'RATE_LIMITED',
            message: `Hourly limit reached (${ANON_RATE_LIMIT_PER_HOUR} requests/hr for guest sessions). Please sign in or try again later.`,
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 4. Call AI Provider with 30s Timeout
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), TIMEOUT_MS);

    let rawAiResponseText = '';
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    const openAiApiKey = Deno.env.get('OPENAI_API_KEY');

    try {
      if (geminiApiKey) {
        // Direct Gemini 2.0 Flash call with structured JSON response
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`;
        const aiRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortController.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SIMPLIFIER_SYSTEM_PROMPT }] },
            contents: [{ parts: [{ text: `Simplify the following text at the "${level}" reading level:\n\n${text}` }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.1,
            },
          }),
        });

        if (!aiRes.ok) {
          throw new Error(`Gemini API error: ${aiRes.status}`);
        }
        const aiData = await aiRes.json();
        rawAiResponseText = aiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else if (openAiApiKey) {
        // OpenAI GPT-4o-mini call with JSON mode
        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiApiKey}`,
          },
          signal: abortController.signal,
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: SIMPLIFIER_SYSTEM_PROMPT },
              { role: 'user', content: `Simplify the following text at the "${level}" reading level:\n\n${text}` },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.1,
          }),
        });

        if (!aiRes.ok) {
          throw new Error(`OpenAI API error: ${aiRes.status}`);
        }
        const aiData = await aiRes.json();
        rawAiResponseText = aiData?.choices?.[0]?.message?.content || '';
      } else {
        throw new Error('NO_AI_API_KEY_CONFIGURED');
      }
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (abortController.signal.aborted) {
        await logTelemetry('failed', 'TIMEOUT');
        return new Response(
          JSON.stringify({ error_code: 'TIMEOUT', message: 'The request timed out after 30 seconds.' }),
          { status: 504, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!rawAiResponseText.trim()) {
      await logTelemetry('failed', 'EMPTY_RESPONSE');
      return new Response(
        JSON.stringify({ error_code: 'EMPTY_RESPONSE', message: 'AI returned an empty response.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Parse and Validate Output Schema
    let parsed: SimplifyResponsePayload;
    try {
      parsed = JSON.parse(rawAiResponseText);
      if (!parsed.title || !parsed.intro || !Array.isArray(parsed.steps)) {
        throw new Error('Schema mismatch');
      }
      // Ensure importantDetails and preservedFacts are synchronized
      if (Array.isArray(parsed.importantDetails) && !Array.isArray(parsed.preservedFacts)) {
        parsed.preservedFacts = parsed.importantDetails;
      } else if (Array.isArray(parsed.preservedFacts) && !Array.isArray(parsed.importantDetails)) {
        parsed.importantDetails = parsed.preservedFacts;
      } else if (!Array.isArray(parsed.importantDetails)) {
        parsed.importantDetails = [];
        parsed.preservedFacts = [];
      }
    } catch {
      await logTelemetry('failed', 'MALFORMED_RESPONSE');
      return new Response(
        JSON.stringify({ error_code: 'MALFORMED_RESPONSE', message: 'Received malformed response format from AI.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Meaning-Preservation Check & Negation Flip Audit
    const check = performMeaningCheck(text, parsed);
    if (!check.passed) {
      await logTelemetry('failed', 'MEANING_CHECK_FAILED');
      return new Response(
        JSON.stringify({
          error_code: 'MEANING_CHECK_FAILED',
          message: 'Meaning preservation verification failed: critical facts or dates were altered or omitted.',
          details: { missingTokens: check.missingTokens },
        }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    parsed.possibleNegationFlip = check.possibleNegationFlip;

    // 7. Success: Log Telemetry Metadata Only (Zero-Retention)
    await logTelemetry('success');

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error);
    console.error('Unhandled simplify function error:', errMessage);
    await logTelemetry('failed', 'AI_SERVICE_ERROR');
    return new Response(
      JSON.stringify({
        error_code: 'AI_SERVICE_ERROR',
        message: 'An unexpected error occurred while communicating with the AI service.',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

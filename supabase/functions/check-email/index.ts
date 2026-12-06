// Supabase Edge Function: check-email
// Secure server-side check to determine whether an email is already registered
// without exposing any user account details or PII.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error_code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' }, 405);
  }

  let body: { email?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error_code: 'INVALID_INPUT', message: 'Invalid JSON request body.' }, 400);
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return jsonResponse({ error_code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !supabaseServiceKey) {
    return jsonResponse({ error_code: 'CONFIG_ERROR', message: 'Authentication service is not configured.' }, 500);
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const { data, error } = await supabase.rpc('check_email_exists', {
      target_email: rawEmail,
    });

    if (error) {
      console.error('check_email_exists RPC failed:', error.message);
      return jsonResponse({ error_code: 'SERVER_ERROR', message: 'Unable to verify email right now.' }, 500);
    }

    // Return only a boolean existence flag; never expose user IDs, names, or metadata.
    return jsonResponse({ exists: Boolean(data) }, 200);
  } catch (err) {
    console.error('check-email unexpected error:', err);
    return jsonResponse({ error_code: 'SERVER_ERROR', message: 'Unable to verify email right now.' }, 500);
  }
});

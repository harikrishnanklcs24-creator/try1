// Edge runtime types are automatically available in Supabase Edge Functions

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { problemStatement } = await req.json();

    if (!problemStatement) {
      return new Response(
        JSON.stringify({ error: 'Problem statement is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are a technical project analyzer. Break down tech project ideas into clear, actionable tasks.

For each project, identify:
1. Main functions (core features the app needs)
2. Components (UI elements, modules, or services)
3. Implementation steps (actionable tasks)

Format your response as a structured breakdown with clear sections. Use this format:

## Main Functions
- [Function name]: [Brief description]

## Components
- [Component name]: [Purpose and what it does]

## Implementation Tasks
- [ ] [Specific, actionable task]

Make tasks:
- Specific and actionable
- In logical order
- Developer-friendly
- Realistic in scope

Keep descriptions concise and technical. Focus on what needs to be built, not why.`;

    console.log('Calling AI with problem statement:', problemStatement);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: problemStatement }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI usage limit reached. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      throw new Error(`AI gateway returned ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const breakdown = data.choices?.[0]?.message?.content;

    if (!breakdown) {
      throw new Error('No response from AI');
    }

    console.log('AI analysis successful');

    return new Response(
      JSON.stringify({ breakdown }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-project:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Supabase Edge Function: generate-meal-plan
// Deno runtime — calls Gemini API with strict JSON responseSchema.
// Secret GEMINI_API_KEY must be set via `supabase secrets set GEMINI_API_KEY=...`.

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ProfilePayload {
  planDuration: 'weekly' | 'monthly';
  budgetInr: number;
  cityTier: 'metro' | 'tier2' | 'town';
  dietType: 'veg' | 'eggetarian' | 'non_veg' | 'jain';
  culturalRules: string[];
  appliances: string[];
  pantryItems: Record<string, { inStock: boolean; useSoon: boolean }>;
  mode: 'individual' | 'family';
  members: {
    id: string;
    name: string;
    targets: {
      dailyCalories: number;
      dailyProteinG: number;
      dailyCarbsG: number;
      dailyFatG: number;
    };
  }[];
}

const RECIPE_DETAIL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    id: { type: 'STRING' },
    title: { type: 'STRING' },
    slot: { type: 'STRING', enum: ['breakfast', 'lunch', 'snack', 'dinner'] },
    emoji: { type: 'STRING' },
    prepTimeMins: { type: 'INTEGER' },
    appliancesUsed: { type: 'ARRAY', items: { type: 'STRING' } },
    dietTags: { type: 'ARRAY', items: { type: 'STRING' } },
    usesOnionGarlic: { type: 'BOOLEAN' },
    estimatedCostInr: { type: 'INTEGER' },
    macros: {
      type: 'OBJECT',
      properties: {
        calories: { type: 'INTEGER' },
        proteinG: { type: 'INTEGER' },
        carbsG: { type: 'INTEGER' },
        fatG: { type: 'INTEGER' },
      },
      required: ['calories', 'proteinG', 'carbsG', 'fatG'],
    },
    ingredients: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          stapleId: { type: 'STRING' },
          name: { type: 'STRING' },
          quantityText: { type: 'STRING' },
          gramsEstimate: { type: 'INTEGER' },
        },
        required: ['name', 'quantityText', 'gramsEstimate'],
      },
    },
    steps: { type: 'ARRAY', items: { type: 'STRING' } },
    memberPortions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          memberId: { type: 'STRING' },
          memberName: { type: 'STRING' },
          portionText: { type: 'STRING' },
          proteinAddon: { type: 'STRING' },
          estimatedCalories: { type: 'INTEGER' },
          estimatedProteinG: { type: 'INTEGER' },
        },
        required: [
          'memberId',
          'memberName',
          'portionText',
          'estimatedCalories',
          'estimatedProteinG',
        ],
      },
    },
  },
  required: [
    'id',
    'title',
    'slot',
    'emoji',
    'prepTimeMins',
    'appliancesUsed',
    'dietTags',
    'usesOnionGarlic',
    'estimatedCostInr',
    'macros',
    'ingredients',
    'steps',
    'memberPortions',
  ],
};

const MEAL_PLAN_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    totalEstimatedInr: { type: 'INTEGER' },
    days: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          dayIndex: { type: 'INTEGER' },
          dayLabel: { type: 'STRING' },
          isNoNonVegDay: { type: 'BOOLEAN' },
          totalEstimatedInr: { type: 'INTEGER' },
          breakfast: RECIPE_DETAIL_SCHEMA,
          lunch: RECIPE_DETAIL_SCHEMA,
          snack: RECIPE_DETAIL_SCHEMA,
          dinner: RECIPE_DETAIL_SCHEMA,
        },
        required: [
          'dayIndex',
          'dayLabel',
          'isNoNonVegDay',
          'totalEstimatedInr',
          'breakfast',
          'lunch',
          'snack',
          'dinner',
        ],
      },
    },
  },
  required: ['totalEstimatedInr', 'days'],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function buildPrompt(profile: ProfilePayload): string {
  const inStockIds: string[] = [];
  const useSoonIds: string[] = [];

  for (const [stapleId, entry] of Object.entries(profile.pantryItems ?? {})) {
    if (entry?.inStock) inStockIds.push(stapleId);
    if (entry?.useSoon) useSoonIds.push(stapleId);
  }

  const memberLines = (profile.members ?? [])
    .map(
      (m) =>
        `- ${m.name} (id=${m.id}): ${m.targets.dailyCalories} kcal, ${m.targets.dailyProteinG}g protein, ${m.targets.dailyCarbsG}g carbs, ${m.targets.dailyFatG}g fat`,
    )
    .join('\n');

  return [
    'You are TadkaBudget, an expert Indian budget nutritionist and home-cooking meal planner.',
    'Generate a 7-day Indian meal plan (Monday to Sunday, dayIndex 0..6) strictly in JSON.',
    '',
    'HARD CONSTRAINTS:',
    `1. Budget: Keep weekly totalEstimatedInr <= ${profile.budgetInr} INR (city tier: ${profile.cityTier}).`,
    `2. Owned appliances ONLY: ${profile.appliances.join(', ')}. Every recipe's appliancesUsed MUST be a subset of these.`,
    `3. Diet type: ${profile.dietType}. Cultural rules: ${profile.culturalRules.join(', ') || 'none'}.`,
    '   - If no_nonveg_tue is active, Tuesday (dayIndex 1) MUST be vegetarian and isNoNonVegDay=true.',
    '   - If no_nonveg_thu is active, Thursday (dayIndex 3) MUST be vegetarian and isNoNonVegDay=true.',
    '   - If jain or no_onion_garlic is active, usesOnionGarlic MUST be false and exclude onion/garlic/potato/root veggies.',
    `4. Pantry priority (use owned first): ${inStockIds.join(', ') || 'none'}.`,
    `5. USE SOON perishables (MUST feature prominently in Days 1-3, dayIndex 0..2): ${useSoonIds.join(', ') || 'none'}.`,
    '6. Household members & targets:',
    memberLines,
    profile.mode === 'family'
      ? '7. FAMILY MODE: Design ONE shared base Indian dish per meal slot with per-member portionText in Indian units (katori, roti, piece) and affordable proteinAddon where needed.'
      : '7. INDIVIDUAL MODE: Populate memberPortions with the single user in Indian units (katori, roti, piece).',
    '8. Use practical Indian measurements (katori, roti, tbsp, cup, piece) and clear 3-4 step recipes.',
  ].join('\n');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY is not configured in Supabase secrets' },
      503,
    );
  }

  let profile: ProfilePayload;
  try {
    profile = (await req.json()) as ProfilePayload;
    if (!profile || !Array.isArray(profile.appliances) || !Array.isArray(profile.members)) {
      return jsonResponse({ error: 'Invalid profile payload' }, 400);
    }
  } catch {
    return jsonResponse({ error: 'Malformed JSON body' }, 400);
  }

  const endpoint =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  try {
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: buildPrompt(profile) }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseSchema: MEAL_PLAN_RESPONSE_SCHEMA,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errorText = await geminiRes.text();
      return jsonResponse(
        { error: 'Gemini upstream error', status: geminiRes.status, details: errorText },
        502,
      );
    }

    const geminiJson = await geminiRes.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return jsonResponse({ error: 'Empty Gemini response' }, 502);
    }

    const parsedPlan = JSON.parse(rawText);
    return jsonResponse({ plan: parsedPlan }, 200);
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Unexpected server error' },
      500,
    );
  }
});

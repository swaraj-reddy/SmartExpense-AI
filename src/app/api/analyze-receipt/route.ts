import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Valid CategoryType values in the app
const VALID_CATEGORIES = [
  'food', 'transport', 'shopping', 'entertainment',
  'groceries', 'utilities', 'health', 'subscription', 'travel', 'other',
] as const;

type ExtractedData = {
  merchant?: string;
  receipt_date?: string;
  total_amount?: number;
  tax_amount?: number;
  currency?: string;
  category?: string;
  payment_method?: string;
  ai_summary?: string;
  items?: {
    item_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }[];
};

async function analyzeWithGemini(imageUrl?: string, base64ImageInput?: string, mimeTypeInput?: string): Promise<ExtractedData> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return {};

  let base64Image = '';
  let mimeType = 'image/jpeg';

  if (base64ImageInput && mimeTypeInput) {
    base64Image = base64ImageInput;
    mimeType = mimeTypeInput;
  } else if (imageUrl) {
    // Download the image and convert to base64 so Gemini can read it
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) return {};

    const imageBuffer = await imageResponse.arrayBuffer();
    base64Image = Buffer.from(imageBuffer).toString('base64');
    mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';
  } else {
    return {};
  }

  const prompt = `You are a receipt analysis AI. Analyze this receipt image and extract the following fields.
Return ONLY a valid JSON object with no extra text, markdown, or code fences.

{
  "merchant": "the store or restaurant name (string)",
  "receipt_date": "date of purchase in YYYY-MM-DD format (string)",
  "total_amount": the final total amount paid as a number (e.g. 24.99),
  "tax_amount": the tax amount as a number (e.g. 2.50), or 0 if not shown,
  "currency": "3-letter currency code (e.g. USD, EUR, GBP, INR)",
  "category": "one of: food, transport, shopping, entertainment, groceries, utilities, health, subscription, travel, other",
  "payment_method": "e.g. Cash, Credit Card, Debit Card, UPI, Unknown",
  "ai_summary": "one concise sentence describing what was purchased",
  "items": [
    {
      "item_name": "name of the item (string)",
      "quantity": number (e.g. 1),
      "unit_price": number (e.g. 5.99),
      "total_price": number (e.g. 5.99)
    }
  ]
}

If a field cannot be determined from the image, omit it from the JSON.`;

  const payload = JSON.stringify({
    contents: [
      {
        parts: [
          { inline_data: { mime_type: mimeType, data: base64Image } },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json',
    },
  });

  const modelsToTry = [
    'gemini-3.5-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite',
  ];

  let extracted: ExtractedData = {};
  for (const model of modelsToTry) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        }
      );
      if (!res.ok) {
        console.error(`[analyze-receipt] Model ${model} returned non-OK status: ${res.status}`);
        continue;
      }
      const geminiData = await res.json();
      
      const parts = geminiData?.candidates?.[0]?.content?.parts;
      let rawText = '';
      if (Array.isArray(parts)) {
        const textParts = parts
          .filter((p: any) => !p.thought && typeof p.text === 'string')
          .map((p: any) => p.text);
        rawText = textParts.join('').trim();
        if (!rawText && parts.length > 0) {
          rawText = parts[parts.length - 1]?.text ?? '';
        }
      } else if (typeof geminiData?.candidates?.[0]?.content?.parts?.[0]?.text === 'string') {
        rawText = geminiData.candidates[0].content.parts[0].text;
      }

      // Strip any accidental markdown code fences Gemini might add
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      const parsed = JSON.parse(cleaned);

      // Sanitize category — only allow valid CategoryType values
      if (parsed.category && !VALID_CATEGORIES.includes(parsed.category)) {
        parsed.category = 'other';
      }
      // Sanitize numbers
      if (parsed.total_amount !== undefined) parsed.total_amount = Number(parsed.total_amount) || 0;
      if (parsed.tax_amount !== undefined) parsed.tax_amount = Number(parsed.tax_amount) || 0;

      const hasData =
        parsed.merchant ||
        parsed.total_amount !== undefined ||
        parsed.receipt_date ||
        parsed.category;

      if (hasData) {
        extracted = parsed;
        console.log(`[analyze-receipt] Successfully extracted data using model ${model}`);
        break;
      } else {
        console.warn(`[analyze-receipt] Model ${model} returned JSON but lacks required fields.`);
      }
    } catch (err: any) {
      console.error(`[analyze-receipt] Fallback loop error with model ${model}:`, err.message);
    }
  }

  return extracted;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, base64Image, mimeType } = body as { imageUrl?: string; base64Image?: string; mimeType?: string };

    const isGuest = request.cookies.get('smartexpense.guest')?.value === 'true';

    if (isGuest) {
      if (!base64Image || !mimeType) {
        return NextResponse.json(
          { error: 'base64Image and mimeType are required for guest scans' },
          { status: 400 }
        );
      }
    } else {
      if (!imageUrl) {
        return NextResponse.json(
          { error: 'imageUrl is required' },
          { status: 400 }
        );
      }

      // Authenticate the request — use the server client which reads the session cookie
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // Run AI extraction (returns {} if no API key or on error)
    const extracted = await analyzeWithGemini(imageUrl, base64Image, mimeType);

    // Verify extraction returned valid data before updating status to processed
    const hasData =
      extracted.merchant ||
      extracted.total_amount !== undefined ||
      extracted.receipt_date ||
      extracted.category;

    if (!hasData) {
      return NextResponse.json(
        { error: 'AI analysis failed to extract receipt data from image.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, extracted });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[analyze-receipt] Unexpected error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

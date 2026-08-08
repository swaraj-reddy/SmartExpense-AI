import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const MODELS_TO_TRY = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

async function generateWithFallback(apiKey: string, payload: string): Promise<string> {
  let lastError: any = null;

  for (const model of MODELS_TO_TRY) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });

      if (!res.ok) {
        lastError = new Error(`Model ${model} failed with status ${res.status}`);
        continue;
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (text && typeof text === 'string' && text.trim().length > 0) {
        return text;
      } else {
        lastError = new Error(`Model ${model} returned empty/invalid text`);
        continue;
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[chat-api] ${model} fallback error:`, err.message);
    }
  }

  throw lastError || new Error('All Gemini models failed to respond');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, receiptId, guestContext, chatHistory: guestChatHistory } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const isGuest = request.cookies.get('smartexpense.guest')?.value === 'true';
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'AI not configured' }, { status: 500 });
    }

    if (isGuest) {
      const profile = guestContext?.profile;
      const receipts = guestContext?.receipts || [];
      const symbol = '₹';

      let contextStr = '';
      let systemPrompt = '';

      if (receiptId) {
        const receipt = receipts.find((r: any) => r.id === receiptId);
        if (!receipt) {
          return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
        }

        const itemsList = (receipt.items || []).map((item: any) => 
          `- ${item.name || item.item_name} (Qty: ${item.quantity || 1}) - ${symbol}${Number(item.price || item.total_price || 0).toFixed(2)}`
        ).join('\n');

        contextStr = `
Receipt Details:
Merchant: ${receipt.merchant || 'Unknown'}
Date: ${receipt.date || receipt.receipt_date || 'Unknown'}
Total Amount: ${symbol}${Number(receipt.amount || receipt.total_amount || 0).toFixed(2)}
Category: ${receipt.category || 'Uncategorized'}
Payment Method: ${receipt.paymentMethod || receipt.payment_method || 'Unknown'}

Items:
${itemsList || 'No items found.'}
`.trim();

        systemPrompt = `You are SmartExpense AI. The user is asking a question about a specific receipt.
Answer their question using ONLY the provided receipt context.
Do NOT invent missing information. If the requested info is missing, state it is unavailable.
All financial answers must use the currency symbol (${symbol}).

Context:
${contextStr}`;
      } else {
        const monthlyBudget = profile?.monthly_budget || 0;
        const currentMonth = new Date().toISOString().slice(0, 7);
        
        const currentMonthReceipts = receipts.filter((r: any) => (r.date || r.receipt_date)?.startsWith(currentMonth));
        const currentMonthSpending = currentMonthReceipts.reduce((sum: number, r: any) => sum + (Number(r.amount || r.total_amount) || 0), 0);
        const budgetLeft = monthlyBudget ? monthlyBudget - currentMonthSpending : null;

        const categoryTotals = receipts.reduce((acc: Record<string, number>, r: any) => {
          const cat = r.category;
          const amt = Number(r.amount || r.total_amount);
          if (cat && amt) {
            acc[cat] = (acc[cat] || 0) + amt;
          }
          return acc;
        }, {});
        
        const topCategories = Object.entries(categoryTotals)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 5)
          .map(([cat, amt]) => `${cat}: ${symbol}${(amt as number).toFixed(2)}`)
          .join(', ');

        const merchantTotals = receipts.reduce((acc: Record<string, number>, r: any) => {
          const mer = r.merchant;
          const amt = Number(r.amount || r.total_amount);
          if (mer && amt) {
            acc[mer] = (acc[mer] || 0) + amt;
          }
          return acc;
        }, {});
        
        const topMerchants = Object.entries(merchantTotals)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 5)
          .map(([mer, amt]) => `${mer}: ${symbol}${(amt as number).toFixed(2)}`)
          .join(', ');

        const last10Receipts = receipts.slice(0, 10).map((r: any) => {
          const itemsList = (r.items || []).map((item: any) => 
            `  - ${item.name || item.item_name} (Qty: ${item.quantity || 1}): ${symbol}${Number(item.price || item.total_price || 0).toFixed(2)}`
          ).join('\n');
          return `${r.date || r.receipt_date || 'Unknown Date'} - ${r.merchant || 'Unknown Merchant'} - ${symbol}${Number(r.amount || r.total_amount || 0).toFixed(2)} (${r.category || 'Uncategorized'})${itemsList ? `\n  Items:\n${itemsList}` : ''}`;
        }).join('\n\n');

        contextStr = `
Monthly Budget: ${monthlyBudget ? `${symbol}${monthlyBudget}` : 'Not set'}
Current Month Spending: ${symbol}${currentMonthSpending.toFixed(2)}
Budget Left: ${budgetLeft !== null ? `${symbol}${budgetLeft.toFixed(2)}` : 'N/A'}
Number of Receipts This Month: ${currentMonthReceipts.length}
Top 5 Spending Categories (All Time): ${topCategories || 'None'}
Top 5 Merchants (All Time): ${topMerchants || 'None'}
Total Receipts Scanned: ${receipts.length}

Last 10 Receipts:
${last10Receipts || 'None'}
`.trim();

        systemPrompt = `SmartExpense AI, a personal finance assistant.

- For general knowledge questions, answer normally.
- For financial questions, you MUST use the guest's financial context provided below.
- Never invent financial information, transactions, or merchants.
- If a financial question cannot be answered from the provided data, clearly say that the required financial data is unavailable.
- Always display financial amounts using the currency symbol (${symbol}).

Context:
${contextStr}`;
      }

      const formattedHistory = (guestChatHistory || []).map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const lastHistoryMessage = guestChatHistory?.[guestChatHistory.length - 1];
      if (!lastHistoryMessage || lastHistoryMessage.content !== message) {
        formattedHistory.push({
          role: 'user',
          parts: [{ text: message }]
        });
      }

      const payload = JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: formattedHistory,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      });

      const text = await generateWithFallback(apiKey, payload);
      return NextResponse.json({ response: text });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('monthly_budget, currency')
      .eq('id', user.id)
      .single();

    const userCurrency = 'INR';
    const symbol = '₹';

    if (receiptId) {
      const { data: receipt, error: receiptError } = await supabase
        .from('receipts')
        .select('*, receipt_items(*)')
        .eq('id', receiptId)
        .eq('user_id', user.id)
        .single();
        
      if (receiptError || !receipt) {
        return NextResponse.json({ error: 'Receipt not found or unauthorized' }, { status: 404 });
      }

      let itemsStr = 'No items found.';
      if (receipt.receipt_items && receipt.receipt_items.length > 0) {
        itemsStr = receipt.receipt_items.map((item: any) => 
          `- ${item.item_name} (Qty: ${item.quantity || 1}) - ${symbol}${item.total_price || item.unit_price}`
        ).join('\n');
      }

      const contextStr = `
Receipt Details:
Merchant: ${receipt.merchant || 'Unknown'}
Date: ${receipt.receipt_date || 'Unknown'}
Total Amount: ${symbol}${receipt.total_amount || 0}
Tax: ${symbol}${receipt.tax_amount || 0}
Category: ${receipt.category || 'Uncategorized'}
Payment Method: ${receipt.payment_method || 'Unknown'}
AI Summary: ${receipt.ai_summary || 'N/A'}

Items:
${itemsStr}
`.trim();

      const systemPrompt = `You are SmartExpense AI. The user is asking a question about a specific receipt.
Answer their question using ONLY the provided receipt context.
Do NOT invent missing information. If the requested info is missing, state it is unavailable.
All financial answers must use the user's currency symbol (${symbol}).

Context:
${contextStr}`;

      const payload = JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      });

      const text = await generateWithFallback(apiKey, payload);
      return NextResponse.json({ response: text });
    }


    const { data: receipts } = await supabase
      .from('receipts')
      .select('*')
      .eq('user_id', user.id)
      .order('receipt_date', { ascending: false });

    if (!receipts || receipts.length === 0) {
      const noDataMessage = "I don't have enough financial data yet.\n\nScan your first receipt and I'll start analysing your spending.";
      
      await supabase.from('chat_history').insert([
        { user_id: user.id, role: 'user', content: message },
        { user_id: user.id, role: 'assistant', content: noDataMessage }
      ]);
      
      return NextResponse.json({ response: noDataMessage });
    }

    const { data: chatHistory } = await supabase
      .from('chat_history')
      .select('role, content')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    const monthlyBudget = profile?.monthly_budget || 0;
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    const currentMonthReceipts = receipts.filter((r: any) => r.receipt_date?.startsWith(currentMonth));
    const currentMonthSpending = currentMonthReceipts.reduce((sum: number, r: any) => sum + (Number(r.total_amount) || 0), 0);
    const budgetLeft = monthlyBudget ? monthlyBudget - currentMonthSpending : null;

    const categoryTotals = receipts.reduce((acc: Record<string, number>, r: any) => {
      if (r.category && r.total_amount) {
        acc[r.category] = (acc[r.category] || 0) + Number(r.total_amount);
      }
      return acc;
    }, {});
    
    const topCategories = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([cat, amt]) => `${cat}: ${symbol}${(amt as number).toFixed(2)}`)
      .join(', ');

    const merchantTotals = receipts.reduce((acc: Record<string, number>, r: any) => {
      if (r.merchant && r.total_amount) {
        acc[r.merchant] = (acc[r.merchant] || 0) + Number(r.total_amount);
      }
      return acc;
    }, {});
    
    const topMerchants = Object.entries(merchantTotals)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([mer, amt]) => `${mer}: ${symbol}${(amt as number).toFixed(2)}`)
      .join(', ');

    const last10Receipts = receipts.slice(0, 10).map((r: any) => 
      `${r.receipt_date || 'Unknown Date'} - ${r.merchant || 'Unknown Merchant'} - ${symbol}${Number(r.total_amount || 0).toFixed(2)} (${r.category || 'Uncategorized'})`
    ).join('\n');

    const contextStr = `
Monthly Budget: ${monthlyBudget ? `${symbol}${monthlyBudget}` : 'Not set'}
Current Month Spending: ${symbol}${currentMonthSpending.toFixed(2)}
Budget Left: ${budgetLeft !== null ? `${symbol}${budgetLeft.toFixed(2)}` : 'N/A'}
Number of Receipts This Month: ${currentMonthReceipts.length}
Top 5 Spending Categories (All Time): ${topCategories || 'None'}
Top 5 Merchants (All Time): ${topMerchants || 'None'}
Total Receipts Scanned: ${receipts.length}

Last 10 Receipts:
${last10Receipts || 'None'}
`.trim();

    const systemPrompt = `SmartExpense AI, a personal finance assistant.

- For general knowledge questions, answer normally.
- For financial questions, you MUST use the authenticated user's financial context provided below.
- Never invent financial information, transactions, or merchants.
- If a financial question cannot be answered from the user's data, clearly say that the required financial data is unavailable.
- Always display financial amounts using the user's configured currency symbol (${symbol}).

Context:
${contextStr}`;

    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    await supabase.from('chat_history').insert({
      user_id: user.id,
      role: 'user',
      content: message,
    });

    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const payload = JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: formattedHistory,
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
    });

    const text = await generateWithFallback(apiKey, payload);

    await supabase.from('chat_history').insert({
      user_id: user.id,
      role: 'assistant',
      content: text,
    });

    return NextResponse.json({ response: text });
  } catch (err: any) {
    console.error('[chat-api] Error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

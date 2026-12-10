import { GoogleGenAI } from '@google/genai';
import Product from '../models/Product.js';

const formatInr = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

const parseBudgetFromQuery = (text) => {
  const lower = text.toLowerCase().replace(/,/g, '');
  const match = lower.match(/(?:under|below|less than|max|budget|within|around)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k)?/i);
  if (match) {
    const val = parseFloat(match[1]);
    return match[2] ? val * 1000 : val;
  }
  const currencyMatch = lower.match(/(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)\s*(k)?/i);
  if (currencyMatch) {
    const val = parseFloat(currencyMatch[1]);
    return currencyMatch[2] ? val * 1000 : val;
  }
  return null;
};

const selectRelevantProducts = (products, queryText, maxItems = 15) => {
  const lower = queryText.toLowerCase();
  const budget = parseBudgetFromQuery(queryText);
  const stopWords = new Set(['the', 'for', 'and', 'with', 'best', 'good', 'under', 'suggest', 'recommend', 'what', 'which', 'are', 'compare', 'this', 'that', 'these', 'two', 'products', 'price', 'tell', 'about']);
  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  const scored = products.map((p) => {
    let score = 0;
    const haystack = `${p.title} ${p.category} ${p.brand} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase();

    for (const token of tokens) {
      if (p.title.toLowerCase().includes(token)) score += 6;
      if (p.category.toLowerCase().includes(token)) score += 5;
      if ((p.tags || []).some((t) => t.toLowerCase().includes(token))) score += 4;
      if (haystack.includes(token)) score += 2;
    }

    if (budget !== null) {
      if (p.price <= budget) score += 5;
      else score -= 6;
    }

    if (p.stock > 0) score += 1;
    score += (p.rating || 0) * 0.5;

    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxItems).map((s) => s.product);
};

const buildCatalogContext = (products) => {
  return products
    .map((p) => {
      const specsEntries = p.specifications instanceof Map
        ? Array.from(p.specifications.entries())
        : Object.entries(p.specifications || {});
      const specsText = specsEntries.length
        ? specsEntries.map(([k, v]) => `${k}: ${v}`).join(', ')
        : 'Standard specifications';

      return [
        `ID: ${p._id}`,
        `Title: ${p.title}`,
        `Category: ${p.category}`,
        `Brand: ${p.brand}`,
        `Price: ${formatInr(p.price)} (Original: ${formatInr(p.originalPrice || p.price)}, Discount: ${p.discountPercentage || 0}%)`,
        `Stock: ${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}`,
        `Rating: ${p.rating}/5 (${p.numReviews} reviews)`,
        `Specs: ${specsText}`,
        `Description: ${p.description}`,
      ].join(' | ');
    })
    .join('\n');
};

const buildSmartFallbackReply = (queryText, relevantProducts) => {
  const budget = parseBudgetFromQuery(queryText);
  const lower = queryText.toLowerCase();

  let matched = relevantProducts.filter((p) => p.stock > 0);
  if (budget !== null) {
    const withinBudget = matched.filter((p) => p.price <= budget);
    if (withinBudget.length > 0) {
      matched = withinBudget;
    } else {
      return {
        reply: `I checked our live Enera catalog, and we don't currently have an in-stock item matching your request under ${formatInr(budget)}. Here are the closest available options you might like:`,
        suggestedProducts: relevantProducts.slice(0, 3),
        provider: 'catalog-fallback',
      };
    }
  }

  const topPicks = matched.slice(0, 3);
  if (topPicks.length === 0) {
    return {
      reply:
        "I couldn't find an exact match in our current Enera inventory. Try asking about laptops, headphones, watches, home decor, or gifts under a specific budget!",
      suggestedProducts: [],
      provider: 'catalog-fallback',
    };
  }

  if (lower.includes('compare') && topPicks.length >= 2) {
    const [a, b] = topPicks;
    const reply = [
      `Here is a quick comparison from Enera's live catalog:`,
      `1. **${a.title}** — ${formatInr(a.price)} (${a.rating}/5★, ${a.stock} in stock). ${a.description.slice(0, 110)}...`,
      `2. **${b.title}** — ${formatInr(b.price)} (${b.rating}/5★, ${b.stock} in stock). ${b.description.slice(0, 110)}...`,
      `\nVerdict: Choose **${a.price <= b.price ? a.title : b.title}** for the lower price (${formatInr(Math.min(a.price, b.price))}), or **${a.rating >= b.rating ? a.title : b.title}** for the highest customer rating.`,
    ].join('\n');

    return {
      reply,
      suggestedProducts: [a, b],
      provider: 'catalog-fallback',
    };
  }

  const lines = topPicks.map(
    (p, i) =>
      `${i + 1}. **${p.title}** — ${formatInr(p.price)} (${p.rating}/5★, ${p.stock} in stock)\n   ${p.description.slice(0, 115)}...`
  );

  const intro = budget
    ? `Here are the best in-stock Enera picks under ${formatInr(budget)}:`
    : `Based on Enera's current catalog, here are my top recommendations for you:`;

  return {
    reply: `${intro}\n\n${lines.join('\n\n')}`,
    suggestedProducts: topPicks,
    provider: 'catalog-fallback',
  };
};

export const generateShoppingAdvice = async ({ message, history = [], userContext = '' }) => {
  const allProducts = await Product.find({}).lean();
  const relevantProducts = selectRelevantProducts(allProducts, message, 18);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
    return buildSmartFallbackReply(message, relevantProducts);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const catalogContext = buildCatalogContext(relevantProducts);

    const systemInstruction = `You are Enera AI, the friendly, knowledgeable shopping assistant for Enera ("Enjoying Era Shopping").
STRICT GROUNDING RULES:
1. ONLY recommend, compare, or quote products that appear in the "ENERA LIVE CATALOG" below.
2. NEVER invent product names, prices, discounts, specifications, or stock counts.
3. Always format prices in Indian Rupees (₹) matching the catalog exactly.
4. Mention stock status if low or out of stock.
5. Keep answers concise, structured with bullet points, and genuinely helpful for comparing specs, budgets, and use cases.
6. At the end of your response, include a valid JSON line in this exact format: SUGGESTED_IDS:["id1","id2"] with up to 3 product IDs from the catalog that best match your answer (or [] if none).

${userContext ? `SHOPPER CONTEXT:\n${userContext}\n` : ''}
ENERA LIVE CATALOG:
${catalogContext}`;

    const recentHistory = Array.isArray(history)
      ? history.slice(-6).map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(h.content || '').slice(0, 600) }],
        }))
      : [];

    const contents = [
      ...recentHistory,
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 600,
      },
    });

    let rawText = response.text || '';
    let suggestedIds = [];

    const idMatch = rawText.match(/SUGGESTED_IDS:\s*(\[[^\]]*\])/);
    if (idMatch) {
      try {
        suggestedIds = JSON.parse(idMatch[1]);
      } catch {
        suggestedIds = [];
      }
      rawText = rawText.replace(idMatch[0], '').trim();
    }

    const idSet = new Set(suggestedIds.map(String));
    let suggestedProducts = relevantProducts.filter((p) => idSet.has(p._id.toString()));
    if (suggestedProducts.length === 0) {
      suggestedProducts = relevantProducts.slice(0, 3);
    }

    return {
      reply: rawText || 'Here are the best matching products from Enera:',
      suggestedProducts: suggestedProducts.slice(0, 3),
      provider: 'gemini',
    };
  } catch (error) {
    console.warn('Gemini API error, using grounded catalog fallback:', error.message);
    return buildSmartFallbackReply(message, relevantProducts);
  }
};

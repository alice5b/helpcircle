/**
 * aiService.js
 *
 * Thin wrapper around the Gemini API. Every function has a safe, deterministic
 * fallback so the rest of the app keeps working even if:
 *  - GEMINI_API_KEY is missing
 *  - the network call fails
 *  - Gemini returns something that isn't valid JSON
 *
 * This keeps the "AI should never crash the app" requirement easy to honor:
 * controllers just call these functions and always get a usable object back.
 */

const GEMINI_MODEL = "gemini-1.5-flash";
const GEMINI_URL = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;

const CATEGORIES = [
  "Study & Learning",
  "Technology",
  "Household",
  "Accessibility",
  "Borrow / Give Away",
  "Errands",
  "Other",
];

/** Very small keyword-based fallback classifier, used when Gemini is unavailable. */
function fallbackCategorize(text) {
  const t = text.toLowerCase();
  const rules = [
    { cat: "Study & Learning", words: ["exam", "study", "python", "math", "assignment", "homework", "recursion", "dsa", "linked list", "learn", "notes", "subject"] },
    { cat: "Technology", words: ["git", "laptop", "software", "code", "app", "wifi", "computer", "video edit", "editing", "presentation", "install"] },
    { cat: "Household", words: ["move", "clean", "furniture", "repair", "fix", "house", "room"] },
    { cat: "Accessibility", words: ["wheelchair", "vision", "hearing", "accessibility", "disab"] },
    { cat: "Borrow / Give Away", words: ["give away", "borrow", "textbook", "book", "lend", "donate"] },
    { cat: "Errands", words: ["errand", "pick up", "deliver", "grocery", "calculator", "buy"] },
  ];
  let best = "Other";
  for (const r of rules) {
    if (r.words.some((w) => t.includes(w))) {
      best = r.cat;
      break;
    }
  }
  const urgency = /tomorrow|today|urgent|asap|exam/.test(t) ? "high" : "medium";
  const words = t.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 3);
  const tags = [...new Set(words)].slice(0, 4);
  return {
    category: best,
    tags: tags.length ? tags : ["general"],
    urgency,
    suggestedSkills: tags.slice(0, 3),
    source: "fallback",
  };
}

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY not set");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(GEMINI_URL(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Gemini responded with status ${res.status}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty Gemini response");

    const cleaned = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } finally {
    clearTimeout(timeout);
  }
}

/** Feature 1: Smart categorization of a new request. */
async function categorizeRequest(description) {
  const prompt = `You are helping classify a small community help request for an app called HelpCircle.
Return ONLY valid JSON, no markdown, no explanation, in this exact shape:
{"category": one of ${JSON.stringify(CATEGORIES)}, "tags": [3-5 short lowercase tags], "urgency": "low"|"medium"|"high", "suggestedSkills": [2-4 short skill names]}

Request: "${description}"`;

  try {
    const result = await callGemini(prompt);
    if (!result.category || !CATEGORIES.includes(result.category)) {
      result.category = fallbackCategorize(description).category;
    }
    result.source = "gemini";
    return result;
  } catch (err) {
    return fallbackCategorize(description);
  }
}

/** Small dictionary of clearer phrasings for very common vague requests.
 *  Used by the fallback (and as a sanity check on Gemini's output) so the
 *  most frequent hackathon-demo inputs always come out genuinely improved. */
const KNOWN_TOPIC_REWRITES = [
  { match: ["calculator"], improved: "I need to borrow a scientific calculator for an upcoming exam." },
  { match: ["laptop"], improved: "I need help troubleshooting an issue with my laptop." },
  { match: ["python"], improved: "I need help understanding a Python programming problem." },
  { match: ["git", "github"], improved: "I need help setting up Git and pushing my project to GitHub." },
  { match: ["wifi", "internet"], improved: "I need help fixing a Wi-Fi or internet connectivity issue." },
  { match: ["textbook", "book"], improved: "I have a textbook to give away, or I'm looking to borrow one — let's connect." },
  { match: ["move", "moving", "package", "box"], improved: "I need a hand moving a small item and could use some physical help." },
];

/** Category-based sentence templates, used when no specific topic match is found. */
const CATEGORY_TEMPLATES = {
  "Study & Learning": (topic) => `I need help understanding ${topic} for my studies.`,
  Technology: (topic) => `I need help resolving a technology issue with ${topic}.`,
  Household: (topic) => `I need help with a household task involving ${topic}.`,
  Accessibility: (topic) => `I need accessibility-related support with ${topic}.`,
  "Borrow / Give Away": (topic) => `I'd like to borrow or exchange ${topic} with someone in the community.`,
  Errands: (topic) => `I need help with an errand involving ${topic}.`,
  Other: (topic) => `I need help with ${topic} — could someone lend a hand?`,
};

/** Builds a genuinely clearer version of a vague request without calling Gemini.
 *  Used both as the offline fallback and as a backstop if Gemini echoes the input. */
function craftFallbackImprovement(description) {
  const trimmed = description.trim();
  const lower = trimmed.toLowerCase();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  // If the request is already fairly descriptive, don't blow away real detail
  // with a generic template — just lightly polish the phrasing instead.
  const isAlreadyDescriptive =
    wordCount >= 8 || /\b(before|tomorrow|today|because|since|for my|so that)\b/i.test(trimmed);

  if (isAlreadyDescriptive) {
    let polished = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    if (!/^(i|please|could|can|does|is|are|my)\b/i.test(polished)) {
      polished = `I need help — ${polished.charAt(0).toLowerCase()}${polished.slice(1)}`;
    }
    if (!/[.!?]$/.test(polished)) polished += ".";
    return polished;
  }

  // 1) Known-topic rewrite, closest to how a person would actually phrase a short/vague ask.
  const known = KNOWN_TOPIC_REWRITES.find((k) => k.match.some((m) => lower.includes(m)));
  if (known) return known.improved;

  // 2) Otherwise, classify the request and drop the topic into a category template.
  const { category, tags } = fallbackCategorize(trimmed);
  const topic = (tags.find((t) => t !== "needed" && t !== "help") || tags[0] || "this").replace(/_/g, " ");
  const template = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.Other;
  return template(topic);
}

/** Feature 3: Suggest a clearer version of a vague request. */
async function improveRequest(description) {
  const original = description.trim();

  const prompt = `You are helping a user on a community help app called HelpCircle turn a vague help request into a clear, specific one.

Rules:
- Rewrite it as ONE short, natural sentence starting with "I need..." (or similar first-person phrasing).
- Make it specific enough that a stranger reading it immediately understands what kind of help is needed and, if implied, roughly why or when.
- Preserve the user's original meaning. You may add small, reasonable, commonly-implied specifics (e.g. "calculator" -> "scientific calculator for an exam" is a reasonable inference), but do NOT invent unrelated facts, names, dates, or locations.
- The rewritten sentence must be meaningfully different from the original wording — do not just return the input unchanged or with only punctuation changes.
- If the original is already clear and specific, still tighten the phrasing slightly (better grammar, clearer intent) rather than returning it verbatim.

Return ONLY valid JSON, no markdown, in this exact shape: {"improved": "..."}

Original request: "${original}"`;

  try {
    const result = await callGemini(prompt);
    const improved = typeof result.improved === "string" ? result.improved.trim() : "";

    if (!improved) throw new Error("no improved field");

    // Guard against Gemini echoing the input back unchanged (or near-unchanged).
    const isEffectivelyUnchanged =
      improved.toLowerCase().replace(/[.!?]+$/, "") === original.toLowerCase().replace(/[.!?]+$/, "");

    if (isEffectivelyUnchanged) {
      return { improved: craftFallbackImprovement(original), source: "fallback" };
    }

    return { improved, source: "gemini" };
  } catch (err) {
    return { improved: craftFallbackImprovement(original), source: "fallback" };
  }
}

/** Feature 2: Simple skill-overlap matching, no AI call needed for this one. */
function matchHelpers(requestTags = [], requestSkills = [], helpers = []) {
  const wanted = new Set(
    [...requestTags, ...requestSkills].map((s) => String(s).toLowerCase())
  );

  const scored = helpers.map((h) => {
    const skills = (h.skills || []).map((s) => s.toLowerCase());
    const overlap = skills.filter((s) => [...wanted].some((w) => s.includes(w) || w.includes(s)));
    return { helper: h, score: overlap.length, matchedSkills: overlap };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

module.exports = { categorizeRequest, improveRequest, matchHelpers, CATEGORIES };
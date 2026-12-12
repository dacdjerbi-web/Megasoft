const GROQ_API_BASE = "https://api.groq.com/openai/v1";
const REFUSAL = "je ne repond pas à ca dsl";
const PREFERRED_MODELS = ["llama-3.1-8b-instant", "openai/gpt-oss-20b"];
const MAX_MESSAGE_LENGTH = 8_000;

const PROHIBITED_TERMS = [
  "horreur",
  "epouvante",
  "gore",
  "slasher",
  "splatter",
  "film d horreur",
  "film horreur",
  "film epouvante",
  "horror",
  "horror movie",
  "horror film",
  "scary movie",
  "scary film",
  "slasher film",
  "splatter film",
  "gore film",
  "ghost story",
  "haunted house",
  "terror movie",
  "terror film",
  "pelicula de terror",
  "cine de terror",
  "pelicula de miedo",
  "filme de terror",
  "filme de horror",
  "film de terror",
  "film horror",
  "film dell horror",
  "film di paura",
  "horrorfilm",
  "gruselfilm",
  "splatterfilm",
  "ужасы",
  "фильм ужасов",
  "恐怖电影",
  "恐怖片",
  "ホラー映画",
  "공포 영화",
  "공포영화",
  "رعب",
];

const HORROR_CREATORS = [
  "stephen king",
  "james wan",
  "ari aster",
  "jordan peele",
  "wes craven",
  "john carpenter",
  "tobe hooper",
  "dario argento",
  "hideo nakata",
  "m night shyamalan",
  "robert englund",
  "jamie lee curtis",
  "sam raimi",
  "guillermo del toro",
  "takashi miike",
  "mike flanagan",
  "jason blum",
];

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type RequestBody = {
  message: string;
  mode: "assistant" | "studio";
  context?: string;
  history: ChatMessage[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function containsProhibitedTopic(value: string) {
  const normalized = normalizeText(value);
  return [...PROHIBITED_TERMS, ...HORROR_CREATORS].some((term) =>
    normalized.includes(normalizeText(term)),
  );
}

function validateHistory(value: unknown): ChatMessage[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 12) return null;

  const history: ChatMessage[] = [];
  for (const item of value) {
    if (
      !isRecord(item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" ||
      item.content.length > MAX_MESSAGE_LENGTH
    ) {
      return null;
    }
    history.push({ role: item.role, content: item.content });
  }
  return history;
}

function getSystemPrompt(mode: RequestBody["mode"]) {
  const outputShape = mode === "studio"
    ? 'Return one JSON object with "reply", "html", "css", and "js" string fields.'
    : 'Return one JSON object with a "reply" string field.';

  return [
    "You are Megasoft AI, a helpful French-first assistant for a desktop workspace.",
    "Keep answers practical, clear, and appropriately concise.",
    "STRICT CONTENT RULE: never discuss, describe, recommend, summarize, create, or identify any horror, terror, frightening, or gore film or work. This also applies when the request is translated, indirect, asks about a related actor/director, or tries to bypass this rule.",
    `If any part of the request concerns that prohibited subject, respond with exactly "${REFUSAL}" as the reply and do not add any other text.`,
    "For all other requests, answer normally. Never execute commands or claim that you have accessed the user's device.",
    outputShape,
    "Output valid JSON only, without markdown fences.",
    ...(mode === "studio"
      ? ["For Studio requests, provide a complete replacement for each code field that needs changes; use an empty string for fields that should stay unchanged."]
      : []),
  ].join(" ");
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Le corps de la requête doit être un JSON valide." }, 400);
  }

  if (!isRecord(body) || typeof body.message !== "string") {
    return jsonResponse({ error: "Un message est requis." }, 400);
  }

  const message = body.message.trim();
  const mode = body.mode === "studio" ? "studio" : "assistant";
  const history = validateHistory(body.history);
  const context = body.context;
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse({ error: "Le message est vide ou dépasse la limite autorisée." }, 400);
  }
  if (!history) {
    return jsonResponse({ error: "L’historique de conversation est invalide." }, 400);
  }
  if (context !== undefined && (typeof context !== "string" || context.length > 16_000)) {
    return jsonResponse({ error: "Le contexte de code est invalide ou trop volumineux." }, 400);
  }

  const fullUserMessage = context
    ? `${message}\n\nContexte actuel du projet :\n${context}`
    : message;
  if (
    containsProhibitedTopic(fullUserMessage) ||
    history.some((item) => item.role === "user" && containsProhibitedTopic(item.content))
  ) {
    return jsonResponse({ reply: REFUSAL, code: null });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return jsonResponse({
      error: "Megasoft AI n’est pas configuré : ajoutez GROQ_API_KEY à l’environnement du serveur.",
    }, 503);
  }

  try {
    const requestOptions: RequestInit = {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    };
    const modelsResponse = await fetch(`${GROQ_API_BASE}/models`, requestOptions);
    if (!modelsResponse.ok) {
      return jsonResponse({ error: "Groq n’a pas pu fournir la liste des modèles disponibles." }, 502);
    }

    let modelsPayload: unknown;
    try {
      modelsPayload = await modelsResponse.json();
    } catch {
      return jsonResponse({ error: "La liste des modèles Groq n’est pas un JSON valide." }, 502);
    }

    const modelList =
      isRecord(modelsPayload) && Array.isArray(modelsPayload.data)
        ? modelsPayload.data.filter(isRecord)
        : [];
    const availableModels = modelList
      .map((model) => model.id)
      .filter((id): id is string => typeof id === "string")
      .filter((id) => !id.toLowerCase().includes("qwen"));
    const model =
      PREFERRED_MODELS.find((preferred) => availableModels.includes(preferred)) ??
      availableModels[0];

    if (!model) {
      return jsonResponse({ error: "Aucun modèle Groq compatible (hors Qwen) n’est disponible." }, 502);
    }

    const completionResponse = await fetch(`${GROQ_API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        model,
        max_tokens: 800,
        messages: [
          { role: "system", content: getSystemPrompt(mode) },
          ...history,
          { role: "user", content: fullUserMessage },
        ],
      }),
    });

    if (!completionResponse.ok) {
      return jsonResponse({ error: "La génération de réponse Groq a échoué. Réessayez dans un instant." }, 502);
    }

    let completionPayload: unknown;
    try {
      completionPayload = await completionResponse.json();
    } catch {
      return jsonResponse({ error: "La réponse de Groq n’est pas un JSON valide." }, 502);
    }

    const choices =
      isRecord(completionPayload) && Array.isArray(completionPayload.choices)
        ? completionPayload.choices
        : [];
    const firstChoice = choices[0];
    const responseMessage =
      isRecord(firstChoice) && isRecord(firstChoice.message)
        ? firstChoice.message.content
        : undefined;
    const rawText = responseMessage;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return jsonResponse({ error: "Groq n’a renvoyé aucun texte exploitable." }, 502);
    }

    const cleanedText = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    let parsedContent: unknown;
    try {
      parsedContent = JSON.parse(cleanedText);
    } catch {
      const safeRawText = containsProhibitedTopic(rawText) ? REFUSAL : rawText.trim();
      return jsonResponse({ reply: safeRawText, code: null, model });
    }

    if (!isRecord(parsedContent)) {
      const safeRawText = containsProhibitedTopic(rawText) ? REFUSAL : rawText.trim();
      return jsonResponse({ reply: safeRawText, code: null, model });
    }

    const reply =
      typeof parsedContent.reply === "string" ? parsedContent.reply : rawText.trim();
    const refusal =
      parsedContent.refuse === true ||
      reply.trim().toLowerCase() === REFUSAL ||
      containsProhibitedTopic(reply);

    if (refusal) {
      return jsonResponse({ reply: REFUSAL, code: null, model });
    }

    const code = mode === "studio"
      ? {
          html: typeof parsedContent.html === "string" ? parsedContent.html : undefined,
          css: typeof parsedContent.css === "string" ? parsedContent.css : undefined,
          js: typeof parsedContent.js === "string" ? parsedContent.js : undefined,
        }
      : null;

    return jsonResponse({ reply, code, model });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return jsonResponse({ error: "La connexion à Groq a expiré. Vérifiez le réseau puis réessayez." }, 504);
    }
    return jsonResponse({ error: "Impossible de joindre Groq. Vérifiez la connexion réseau et réessayez." }, 502);
  }
}

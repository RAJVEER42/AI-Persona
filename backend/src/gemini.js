import { getPersona } from "./personas.js";

const API_VERSION = "v1beta";

function normalizeHistory(history = []) {
  return history
    .filter((message) => ["user", "assistant"].includes(message.role) && message.text)
    .slice(-16)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: String(message.text) }]
    }));
}

function buildContents(persona, history, userMessage) {
  const fewShotTurns = persona.examples.flatMap((example) => [
    { role: "user", parts: [{ text: example.user }] },
    { role: "model", parts: [{ text: example.assistant }] }
  ]);

  return [
    ...fewShotTurns,
    ...normalizeHistory(history),
    { role: "user", parts: [{ text: userMessage }] }
  ];
}

function getFallbackReply(persona, userMessage) {
  const shortMessage = userMessage.trim() || "your question";

  if (persona.id === "abhimanyu") {
    return `I can help with "${shortMessage}". Quick practical view: first, connect it to a real example; then we will map that example back to the technical idea. Add your Gemini API key and I will make this fully dynamic.`;
  }

  if (persona.id === "kshitij") {
    return `Let's frame "${shortMessage}" as a pattern problem. What are the constraints, what is the brute force, and which pattern (two pointers / sliding window / hashing / binary search) might apply? Add your Gemini API key and I will guide this interactively.`;
  }

  return `Your question is "${shortMessage}". Start with a precise definition, then identify the core mechanism, then test it with an example. Add your Gemini API key and I will respond with the full Anshuman Sir persona.`;
}

export async function generatePersonaReply({ personaId, userMessage, history }) {
  const persona = getPersona(personaId);
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    return {
      text: getFallbackReply(persona, userMessage),
      source: "fallback"
    };
  }

  const url = `https://generativelanguage.googleapis.com/${API_VERSION}/models/${model}:generateContent?key=${apiKey}`;
  const payload = {
    systemInstruction: {
      parts: [{ text: persona.system }]
    },
    contents: buildContents(persona, history, userMessage),
    generationConfig: {
      temperature: persona.id === "kshitij" ? 0.55 : 0.75,
      topP: 0.9,
      maxOutputTokens: 700
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const details = await response.text();
    console.error(`Gemini request failed (${response.status}): ${details}`);

    if ([429, 500, 502, 503, 504].includes(response.status)) {
      return {
        text: getFallbackReply(persona, userMessage),
        source: "fallback"
      };
    }

    throw new Error(`Gemini request failed (${response.status}): ${details}`);
  }

  const data = await response.json();
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join("\n")
      .trim() || "I could not generate a response. Try asking again with more detail.";

  return { text, source: "gemini" };
}

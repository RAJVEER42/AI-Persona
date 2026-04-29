import { generatePersonaReply } from "../backend/src/gemini.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const { personaId, message, history = [] } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required." });
    }

    const reply = await generatePersonaReply({
      personaId,
      userMessage: message,
      history
    });

    res.status(200).json(reply);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Could not generate a reply.",
      details: error.message
    });
  }
}

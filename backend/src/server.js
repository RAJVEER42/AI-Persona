import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { personas } from "./personas.js";
import { generatePersonaReply } from "./gemini.js";

const envPath = resolve(dirname(fileURLToPath(import.meta.url)), "../.env");
dotenv.config({ path: envPath });

const app = express();
const port = Number(process.env.PORT || 5000);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: frontendOrigin,
    credentials: false
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "persona-chatbot-backend" });
});

app.get("/api/personas", (_req, res) => {
  res.json(
    Object.values(personas).map(({ id, name, title }) => ({
      id,
      name,
      title
    }))
  );
});

app.post("/api/chat", async (req, res) => {
  try {
    const { personaId, message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required." });
    }

    const reply = await generatePersonaReply({
      personaId,
      userMessage: message,
      history
    });

    res.json(reply);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Could not generate a reply.",
      details: error.message
    });
  }
});

app.listen(port, () => {
  console.log(`Persona chatbot backend running on http://localhost:${port}`);
});

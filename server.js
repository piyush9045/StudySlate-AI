const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, "../static.ahaboard.ai")));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3-flash-preview",
  "gemini-2.0-flash",
];

// Ek baar jo model chal jaye use save rakhein taaki har baar delay na ho
let activeModel = null;

async function callModel(
  model,
  contents,
  systemInstruction,
  disableThinking = true,
) {
  const config = {
    systemInstruction,
    temperature: 0.4,
    maxOutputTokens: 550,
  };

  if (
    disableThinking &&
    (model.startsWith("gemini-3") || model.startsWith("gemini-2.5"))
  ) {
    config.thinkingConfig = { thinkingBudget: 0 };
  }

  return await ai.models.generateContent({
    model,
    contents,
    config,
  });
}

async function generateFast(contents, systemInstruction) {
  const modelsToTry = activeModel
    ? [activeModel, ...MODELS.filter((m) => m !== activeModel)]
    : MODELS;

  let lastError;
  for (const model of modelsToTry) {
    const start = Date.now();
    try {
      let response;
      try {
        response = await callModel(model, contents, systemInstruction, true);
      } catch (innerErr) {
        // Agar kisi model par thinkingBudget support na ho toh bina uske turant retry karein
        if (
          String(innerErr.message).includes("thinking") ||
          String(innerErr.message).includes("400")
        ) {
          response = await callModel(model, contents, systemInstruction, false);
        } else {
          throw innerErr;
        }
      }

      activeModel = model;
      console.log(
        `Reply from ${model} in ${((Date.now() - start) / 1000).toFixed(1)}s`,
      );
      return response.text;
    } catch (err) {
      console.log(`Model ${model} skipped:`, err.message);
      lastError = err;
      if (
        !String(err.message).includes("404") &&
        !String(err.message).includes("NOT_FOUND")
      ) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.post("/api/ask", async (req, res) => {
  try {
    const {
      question,
      mode = "topic",
      language = "English",
      boardImageBase64,
    } = req.body;

    const contents = [];

    if (boardImageBase64) {
      const match = boardImageBase64.match(
        /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/,
      );
      contents.push({
        inlineData: {
          mimeType: match ? match[1] : "image/png",
          data: match ? match[2] : boardImageBase64,
        },
      });
    }

    contents.push(
      question || "Explain what is written or drawn on this whiteboard.",
    );

    const systemInstruction = `You are a fast, friendly AI Whiteboard Tutor.
- Reply in ${language}.
- Mode: ${mode} (topic = clear explanation, exam = crisp definitions & key points, homework = step-by-step solution).
- STRICT FORMATTING RULE: Never use Markdown symbols (no ###, **, or \`\`\`) and never use LaTeX (no $, $$, \\frac, \\times, or \\Omega).
- Write all formulas using clean plain text and standard symbols (like: V = I × R, I = V / R, 4 Ω, ↑, ↓, ²).
- Organize the answer neatly like a teacher's whiteboard using clear UPPERCASE headings, numbered steps, and bullet points (•).`;
    const answerText = await generateFast(contents, systemInstruction);

    res.json({
      success: true,
      answer: answerText,
      reply: answerText,
      response: answerText,
    });
  } catch (error) {
    console.error("Backend Error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server chalu ho gaya hai: http://localhost:${PORT}`);
});

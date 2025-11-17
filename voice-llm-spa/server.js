import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(bodyParser.json());

/* ----------------------------------------------------------
   POST /api/intent
   Natural-language → Llama 3.2 → JSON intent routing
----------------------------------------------------------- */

app.post("/api/intent", async (req, res) => {
  const userText = req.body.text || "";

  const prompt = `
You are an intent classifier for a multimodal educational website.

❗ OUTPUT RULES — VERY IMPORTANT:
- Output MUST be ONLY a JSON object
- NO backticks
- NO code fences
- NO explanations
- NO comments
- NO natural language
- NO text before or after the JSON
- ONLY the JSON object

Valid JSON keys and values:

"intent": one of:
  "navigate", "scroll", "read", "highlight", "qa", "unknown"

"action": one of:
  "go_to_page",
  "go_to_section",
  "scroll_up",
  "scroll_down",
  "read_next_paragraph",
  "read_heading",
  "highlight",
  "remove_highlight",
  "answer_question",
  "none"

Optional:
"target": a page or section id
"response": text for answering questions

Pages:
  home, examples, future

Sections:
home:
  introduction ("intro"), what, why, benefits
examples:
  vr, automotive, robotics
future:
  trends, whycs

EXAMPLES OF VALID OUTPUT:

User: "take me to the robotics bit"
{"intent":"navigate","action":"go_to_section","target":"robotics"}

User: "scroll down a little"
{"intent":"scroll","action":"scroll_down"}

User: "what is multimodal input?"
{"intent":"qa","action":"answer_question","response":"Multimodal interaction refers to..."}

Now process the user's input.
Return ONLY a JSON object.

User: "${userText}"
`;

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        model: "llama3.2",
        prompt,
        stream: false
      })
    });

    const data = await response.json();
    let text = data.response.trim();

    // Clean out backticks if the model adds code fences
    text = text.replace(/```json/gi, "").replace(/```/g, "");

    // Extract JSON object
    const match = text.match(/\{[\s\S]*?\}/);

    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        return res.json(parsed);
      } catch (err) {
        console.log("❌ JSON parse failed:", err, "\nRAW:", text);
        return res.json({ intent: "unknown", action: "none" });
      }
    }

    console.log("❌ No JSON detected in model output:", text);
    return res.json({ intent: "unknown", action: "none" });

  } catch (error) {
    console.log("❌ Error contacting Ollama:", error);
    return res.json({ intent: "unknown", action: "none" });
  }
});

/* ------------------------------------------------------ */

app.listen(3000, () =>
  console.log("🚀 LLM intent server running on http://localhost:3000")
);

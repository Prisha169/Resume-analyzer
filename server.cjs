// ─── Resume Analyzer — Backend Proxy ─────────────────────────────────────────
// Keeps your Anthropic API key secure on the server side.
//
// Setup:
//   npm install express cors dotenv node-fetch
//   Create a .env file with: ANTHROPIC_API_KEY=sk-ant-...
//   node server.js
//
// The React frontend should point to http://localhost:3001/api/analyze
// ─────────────────────────────────────────────────────────────────────────────

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "2mb" })); // resumes can be large strings

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Main analysis endpoint ────────────────────────────────────────────────────
app.post("/api/analyze", async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  if (!resumeText || resumeText.trim().length < 50) {
    return res.status(400).json({ error: "Resume text is too short or missing." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });
  }

  const prompt = `You are an expert resume reviewer and career coach. Analyze the following resume${jobDescription ? " against the provided job description" : ""}.

RESUME:
${resumeText.slice(0, 6000)} 

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription.slice(0, 2000)}\n` : ""}

Respond ONLY with a valid JSON object (no markdown, no explanation) in exactly this format:
{
  "overallScore": <number 0-100>,
  "atsScore": <number 0-100>,
  "scoreLabel": "<Excellent|Good|Needs Work|Poor>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "skills": [
    {"name": "<skill category>", "score": <number 0-100>},
    {"name": "<skill category>", "score": <number 0-100>},
    {"name": "<skill category>", "score": <number 0-100>},
    {"name": "<skill category>", "score": <number 0-100>},
    {"name": "<skill category>", "score": <number 0-100>}
  ],
  "foundKeywords": ["<keyword>", "<keyword>", "<keyword>"],
  "missingKeywords": ["<keyword>", "<keyword>", "<keyword>"],
  "summary": "<2-sentence overall assessment>"
}`;

  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const err = await anthropicRes.text();
      console.error("Anthropic API error:", err);
      return res.status(502).json({ error: "Upstream API error. Check server logs." });
    }

    const data = await anthropicRes.json();
    const rawText = data.content?.[0]?.text || "";
    const clean = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    res.json(parsed);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Failed to analyze resume. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ Resume Analyzer proxy running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

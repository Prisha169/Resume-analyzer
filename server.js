import 'dotenv/config'
import express from "express"
import cors from "cors"

const app = express()
const PORT = 3001

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.options("*", cors());
app.use(express.json())

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

// Analyze endpoint
// Analyze endpoint
app.post("/api/analyze", async (req, res) => {

  console.log("Analyze request received")

  const { resumeText, jobDescription } = req.body

  if (!resumeText) {
    return res.status(400).json({ error: "Resume text missing" })
  }
  // Fake response for testing
  const keywords = jobDescription
  ? jobDescription
      .toLowerCase()
      .match(/\b[a-zA-Z+#.]+\b/g)
      .filter((w) => w.length > 3)
  : [];

const uniqueKeywords = [...new Set(keywords)].slice(0, 10);

const foundKeywords = [];
const missingKeywords = [];

uniqueKeywords.forEach((word) => {
  if (resumeText.toLowerCase().includes(word)) {
    foundKeywords.push(word);
  } else {
    missingKeywords.push(word);
  }
});
res.json({
    overallScore: 82,
    atsScore: 78,
    scoreLabel: "Good",
    strengths: [
      "Clear work experience",
      "Good technical skills",
      "Relevant education"
    ],
    improvements: [
      "Add measurable achievements",
      "Improve formatting",
      "Add more keywords"
    ],
    skills: [
      { name: "Technical", score: 80 },
      { name: "Communication", score: 75 },
      { name: "Leadership", score: 70 },
      { name: "Problem Solving", score: 85 },
      { name: "Teamwork", score: 80 }
    ],
    foundKeywords: foundKeywords.slice(0,5),
missingKeywords: missingKeywords.slice(0,5),
    summary: "Good resume with solid technical skills but needs stronger measurable achievements."
  })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
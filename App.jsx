import "./App.css";
import { useState, useCallback, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

 
// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --surface: #111118;
    --surface2: #18181f;
    --border: #2a2a38;
    --accent: #e8c547;
    --accent2: #1b342aff;
    --accent3: #f87171;
    --text: #f0f0f5;
    --muted: #7070a0;
    --font-display: 'Playfair Display', serif;
    --font-mono: 'DM Mono', monospace;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

  .app {
    min-height: 100vh;
    background: var(--bg);
    background-image:
      radial-gradient(ellipse 80% 50% at 20% -10%, rgba(232,197,71,0.07) 0%, transparent 60%),
      radial-gradient(ellipse 60% 40% at 80% 100%, rgba(110,231,183,0.05) 0%, transparent 60%);
  }

  .header {
    border-bottom: 1px solid var(--border);
    padding: 1.5rem 3rem;
    display: flex; align-items: center; gap: 1rem;
    backdrop-filter: blur(12px);
    position: sticky; top: 0; z-index: 10;
    background: rgba(10,10,15,0.85);
  }
  .logo-dot { width: 10px; height: 10px; background: var(--accent); border-radius: 50%; box-shadow: 0 0 12px var(--accent); }
  .header h1 { font-family: var(--font-display); font-size: 1.4rem; letter-spacing: -0.02em; }
  .header span { color: var(--accent); }
  .header-sub { margin-left: auto; font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; }

  .main {
  max-width: 1500px;
  margin: 0 auto;
  padding: 3rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

  .upload-section {
  text-align: center;
  padding: 2rem 0 3rem;
  width: 100%;
  max-width: 900px;
}
  .upload-headline { font-family: var(--font-display); font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; line-height: 1.1; margin-bottom: 1rem; }
  .upload-headline em { font-style: italic; color: var(--accent); }
  .upload-sub { color: var(--muted); font-size: 0.95rem; margin-bottom: 2.5rem; }

  width: 100%;
max-width: 800px;
margin: 0 auto;
    border: 1.5px dashed var(--border); border-radius: 16px;
    padding: 3.5rem 2rem; cursor: pointer;
    transition: all 0.25s ease; background: var(--surface);
    position: relative; overflow: hidden;
  }
  .drop-zone::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse at center, rgba(232,197,71,0.04), transparent 70%);
    opacity: 0; transition: opacity 0.3s;
  }
  .drop-zone:hover, .drop-zone.drag-over { border-color: var(--accent); background: var(--surface2); }
  .drop-zone:hover::before, .drop-zone.drag-over::before { opacity: 1; }

  .drop-icon { font-size: 2.5rem; margin-bottom: 1rem; display: block; }
  .drop-label { font-family: var(--font-mono); font-size: 0.85rem; color: var(--muted); }
  .drop-label strong { color: var(--accent); }

  .badge-row { display: flex; justify-content: center; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
  .format-badge {
    font-family: var(--font-mono); font-size: 0.65rem; letter-spacing: 0.08em;
    padding: 0.2rem 0.6rem; border-radius: 100px; text-transform: uppercase;
    background: var(--surface2); border: 1px solid var(--border); color: var(--muted);
  }
  .format-badge.highlight { border-color: rgba(232,197,71,0.4); color: var(--accent); }

  .file-pill {
    display: inline-flex; align-items: center; gap: 0.6rem;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 100px; padding: 0.5rem 1.2rem;
    font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent2);
    margin-top: 1.5rem;
  }
  .file-pill .remove-btn {
    background: none; border: none; color: var(--muted); cursor: pointer;
    font-size: 1rem; line-height: 1; padding: 0; margin-left: 0.4rem;
    transition: color 0.2s;
  }
  .file-pill .remove-btn:hover { color: var(--accent3); }

  .progress-bar-wrap {
    margin-top: 1rem; background: var(--surface2);
    border-radius: 100px; height: 4px; overflow: hidden;
    border: 1px solid var(--border);
  }
  .progress-bar {
    height: 100%; background: var(--accent); border-radius: 100px;
    transition: width 0.4s ease;
  }
  .progress-label { font-family: var(--font-mono); font-size: 0.72rem; color: var(--muted); margin-top: 0.4rem; }

  .jd-section { margin-top: 1.5rem; text-align: left; }
  .jd-label { font-family: var(--font-mono); font-size: 0.75rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.5rem; display: block; }
  .jd-input {
    width: 100%; background: var(--surface); border: 1.5px solid var(--border);
    border-radius: 12px; padding: 1rem; color: var(--text);
    font-family: var(--font-body); font-size: 0.9rem; resize: vertical;
    min-height: 100px; transition: border-color 0.2s;
  }
  .jd-input:focus { outline: none; border-color: var(--accent); }
  .jd-input::placeholder { color: var(--muted); }

  .analyze-btn {
    margin-top: 2rem; background: var(--accent); color: #0a0a0f;
    border: none; border-radius: 12px; padding: 0.9rem 2.5rem;
    font-family: var(--font-mono); font-size: 0.9rem; font-weight: 500;
    letter-spacing: 0.05em; cursor: pointer; transition: all 0.2s;
    display: inline-flex; align-items: center; gap: 0.6rem;
  }
  .analyze-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(232,197,71,0.3); }
  .analyze-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }

  .loading { text-align: center; padding: 4rem 2rem; font-family: var(--font-mono); color: var(--muted); }
  .spinner {
    width: 48px; height: 48px; border: 2px solid var(--border);
    border-top-color: var(--accent); border-radius: 50%;
    animation: spin 0.8s linear infinite; margin: 0 auto 1.5rem;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loading-steps { font-size: 0.75rem; margin-top: 1rem; line-height: 2; }
  .loading-steps span { display: block; }

  .results { animation: fadeUp 0.5s ease both; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }

  .results-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;
  }
  .results-title { font-family: var(--font-display); font-size: 1.8rem; }
  .results-filename { font-family: var(--font-mono); font-size: 0.72rem; color: var(--muted); margin-top: 0.2rem; }
  .reset-btn {
    background: transparent; border: 1px solid var(--border);
    color: var(--muted); border-radius: 8px; padding: 0.5rem 1rem;
    font-family: var(--font-mono); font-size: 0.75rem; cursor: pointer; transition: all 0.2s;
  }
  .reset-btn:hover { border-color: var(--text); color: var(--text); }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  @media (max-width: 700px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } }

  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.5rem; }
  .card-label {
    font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted);
    text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 1rem;
    display: flex; align-items: center; gap: 0.5rem;
  }
  .card-label::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

  .score-card { text-align: center; }
  .score-ring { position: relative; width: 140px; height: 140px; margin: 0 auto 1rem; }
  .score-ring svg { transform: rotate(-90deg); }
  .score-ring circle { fill: none; stroke-width: 8; }
  .score-ring .track { stroke: var(--surface2); }
  .score-ring .fill { stroke-linecap: round; }
  .score-number { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .score-number strong { font-family: var(--font-display); font-size: 2.2rem; line-height: 1; }
  .score-number span { font-family: var(--font-mono); font-size: 0.65rem; color: var(--muted); }
  .score-label { font-family: var(--font-mono); font-size: 0.8rem; }

  .ats-desc { font-size: 0.8rem; color: var(--muted); margin-top: 0.4rem; }
  .keyword-list { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 1rem; }
  .kw-tag { font-family: var(--font-mono); font-size: 0.7rem; padding: 0.25rem 0.6rem; border-radius: 100px; }
  .kw-tag.found { background: rgba(110,231,183,0.12); color: var(--accent2); border: 1px solid rgba(110,231,183,0.3); }
  .kw-tag.missing { background: rgba(248,113,113,0.12); color: var(--accent3); border: 1px solid rgba(248,113,113,0.3); }

  .feedback-list { list-style: none; display: flex; flex-direction: column; gap: 0.8rem; }
  .feedback-item {
    display: flex; gap: 0.75rem; font-size: 0.88rem; line-height: 1.5;
    padding: 0.75rem; border-radius: 10px; background: var(--surface2);
  }
  .feedback-item .icon { font-size: 1rem; flex-shrink: 0; margin-top: 0.1rem; }

  .chart-card { grid-column: 1 / -1; }
  .custom-tooltip {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; padding: 0.6rem 1rem;
    font-family: var(--font-mono); font-size: 0.78rem; color: var(--text);
  }

  .error-box {
    background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.3);
    border-radius: 12px; padding: 1rem 1.5rem; color: var(--accent3);
    font-family: var(--font-mono); font-size: 0.85rem; margin-top: 1rem; text-align: left;
  }
  .error-box strong { display: block; margin-bottom: 0.3rem; }
`;

// ─── PDF Text Extractor ───────────────────────────────────────────────────────
async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }
  return fullText.trim();
}

// ─── Score Ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score, color = "var(--accent)" }) {
  const r = 60, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="score-ring">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle className="track" cx="70" cy="70" r={r} />
        <circle className="fill" cx="70" cy="70" r={r}
          stroke={color} strokeWidth="8" fill="none" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="score-number">
        <strong>{score}</strong>
        <span>/ 100</span>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload }) {
  if (active && payload?.length)
    return <div className="custom-tooltip">{payload[0].name}: <strong>{payload[0].value}</strong></div>;
  return null;
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleFile = useCallback(async (f) => {
    if (!f) return;
    setFile(f);
    setResumeText("");
    setError(null);
    setParsing(true);
    setParseProgress(10);

    try {
      let text = "";
      if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
        setParseProgress(40);
        text = await extractTextFromPDF(f);
        setParseProgress(90);
      } else {
        text = await f.text();
        setParseProgress(90);
      }

      if (!text || text.trim().length < 50) {
        throw new Error("Could not extract readable text. Try a text-based PDF or a .txt file.");
      }

      setResumeText(text);
      setParseProgress(100);
    } catch (err) {
      setError(err.message || "Failed to parse file.");
      setFile(null);
    } finally {
      setParsing(false);
    }
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const analyze = async () => {

  console.log("Analyze button clicked")

  if (!resumeText) {
    alert("Resume text is empty");
    return;
  }

  setLoading(true);
  setError(null);
  setResult(null);
  try {
    const res = await fetch("/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ resumeText })
});
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${res.status}`);
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Analysis failed. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null); setResumeText(""); setJobDesc("");
    setResult(null); setError(null); setParseProgress(0);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <header className="header">
          <div className="logo-dot" />
          <h1>Resume<span>AI</span></h1>
<span className="header-sub">AI Resume Analyzer</span>
        </header>

        <main className="main">
          {!result && !loading && (
            <div className="upload-section">

  <p style={{
    marginBottom: "1rem",
    fontFamily: "var(--font-mono)",
    color: "var(--muted)",
    fontSize: "0.8rem"
  }}>
    AI Powered Resume Intelligence Platform
  </p>

  <h2 className="upload-headline">
                Turn your resume into<br /><em>actionable insights</em>
              </h2>
              <p className="upload-sub">Upload your resume · paste a job description · get instant AI feedback</p>

              {/* Drop Zone */}
              <div
                className={`drop-zone ${dragging ? "drag-over" : ""}`}
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={() => !parsing && fileRef.current.click()}
              >
                <span className="drop-icon">{parsing ? "⏳" : "📄"}</span>
                <p className="drop-label">
                  <strong>Click to upload</strong> or drag & drop
                </p>
                <div className="badge-row">
                  <span className="format-badge highlight">PDF</span>
                  <span className="format-badge">TXT</span>
                  <span className="format-badge">MD</span>
                </div>
                <input ref={fileRef} type="file" accept=".pdf,.txt,.md,.text"
                  style={{ display: "none" }}
                  onChange={(e) => handleFile(e.target.files[0])}
                />
              </div>

              {/* Parse progress */}
              {parsing && (
                <div style={{ marginTop: "1rem" }}>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar" style={{ width: `${parseProgress}%` }} />
                  </div>
                  <p className="progress-label">Extracting text from PDF...</p>
                </div>
              )}

              {/* File pill */}
              {file && !parsing && (
                <div className="file-pill">
                  ✅ {file.name}
                  <button className="remove-btn" onClick={(e) => { e.stopPropagation(); reset(); }}>×</button>
                </div>
              )}

              {/* Job Description Section */}
{resumeText && (
  <div className="jd-section">
    <p className="jd-label">
      Compare with Job Description (Optional — improves ATS matching)
    </p>

    <textarea
      className="jd-input"
      placeholder="Paste the job description or important keywords from the job posting..."
      value={jobDesc}
      onChange={(e) => setJobDesc(e.target.value)}
    />
  </div>
)}

{/* Analyze Button */}
{resumeText && (
  <button
    className="analyze-btn"
    onClick={analyze}
    disabled={parsing}
  >
    ✦ Analyze Resume
  </button>
)}
              {error && (
                <div className="error-box">
                  <strong>⚠ Error</strong>
                  {error}
                  {error.includes("backend") && (
                    <div style={{ marginTop: "0.5rem", fontSize: "0.75rem", opacity: 0.8 }}>
                      Run: <code>node server.js</code> in your backend directory
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {loading && (
            <div className="loading">
              <div className="spinner" />
              <p>Analyzing your resume with Claude AI...</p>
              <div className="loading-steps">
                <span>→ Parsing content</span>
                <span>→ Evaluating skills & experience</span>
                <span>→ Running ATS keyword analysis</span>
                <span>→ Generating feedback</span>
              </div>
            </div>
          )}

          {result && (
  <div className="results dashboard-card">
              <div className="results-header">
                <div>
                  <h2 className="results-title">Your Analysis</h2>
                  {file && <p className="results-filename">{file.name}</p>}
                  <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: "0.4rem", fontFamily: "var(--font-mono)", maxWidth: "560px" }}>
                    {result.summary}
                  </p>
                </div>
                <button className="reset-btn" onClick={reset}>↩ Analyze Another</button>
              </div>

              {/* Scores + Keywords */}
              <div className="grid-3">
                <div className="card score-card">
                  <div className="card-label" style={{ color: "var(--accent)" }}>Overall Score</div>
                  <ScoreRing score={result.overallScore} />
                  <p className="score-label" style={{ color: "var(--accent)" }}>{result.scoreLabel}</p>
                </div>

                <div className="card score-card">
                  <div className="card-label" style={{ color: "var(--accent2)" }}>ATS Score</div>
                  <ScoreRing score={result.atsScore} color="var(--accent2)" />
                  <p className="score-label" style={{ color: "var(--accent2)" }}>Applicant Tracking</p>
                </div>

                <div className="card">
                  <div className="card-label">Keyword Matching</div>
                  <div className="keyword-list">
                    {result.foundKeywords?.map(k => <span key={k} className="kw-tag found">✓ {k}</span>)}
                    {result.missingKeywords?.map(k => <span key={k} className="kw-tag missing">✗ {k}</span>)}
                  </div>
                  <p className="ats-desc" style={{ marginTop: "0.8rem" }}>
                    {result.foundKeywords?.length} found · {result.missingKeywords?.length} missing
                  </p>
                </div>
              </div>

              {/* Strengths + Improvements */}
              <div className="grid-2">
                <div className="card">
                  <div className="card-label" style={{ color: "var(--accent2)" }}>Strengths</div>
                  <ul className="feedback-list">
                    {result.strengths?.map((s, i) => (
                      <li key={i} className="feedback-item"><span className="icon">💡</span> {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <div className="card-label" style={{ color: "var(--accent3)" }}>Areas to Improve</div>
                  <ul className="feedback-list">
                    {result.improvements?.map((s, i) => (
                      <li key={i} className="feedback-item"><span className="icon">🔧</span> {s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Skill Chart */}
              <div className="grid-2">
                <div className="card chart-card">
                  <div className="card-label">Skill Breakdown</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={result.skills} layout="vertical" margin={{ left: 20, right: 30 }}>
                      <XAxis type="number" domain={[0, 100]} tick={{ fontFamily: "var(--font-mono)", fontSize: 11, fill: "var(--muted)" }} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="name" tick={{ fontFamily: "var(--font-mono)", fontSize: 11, fill: "var(--muted)" }} tickLine={false} axisLine={false} width={120} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(232,197,71,0.05)" }} />
                      <Bar dataKey="score" name="Score" fill="var(--accent)" radius={[0, 6, 6, 0]} barSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import "../exhibit.css";
import CareerExplorer from "../careers/CareerExplorer";
import CareerMatcher from "../careers/CareerMatcher";
import SkillGaps from "../careers/SkillGaps";
import RoleInvestigation from "../careers/RoleInvestigation";
import { CAREER_PROFILES } from "../careers/careerProfiles";

type Interrogation = {
  question: string;
  rationale: string;
  weakestDecision: string;
  strategyAssessment: string;
  source: string;
};
type RoadmapItem = {
  week: number;
  gap: string;
  mistake: string;
  exercise: string;
  criterion: string;
};
type Eval = {
  demonstratedScore: number;
  strengths: string[];
  misunderstandings: string[];
  missedEvidence: string[];
  weakDecisions: string[];
  competencyScores: Record<string, number>;
  gaps: string[];
  verdict: string;
  strategyAssessment: string;
  incorrectAssumptions: string[];
  whatToDoDifferently: string[];
  interrogationFeedback: {
    demonstrates: string;
    remainingMisunderstood: string;
  };
  roadmap: RoadmapItem[];
  portfolioProject: string;
  source: string;
};
type Case = {
  id: string;
  claimed: number;
  selected: string[];
  remaining: number;
  diagnosis: string;
  reasoning: string;
  nextAction: string;
  interrogation: Interrogation;
  interrogationAnswer: string;
  evaluation: Eval;
  date: string;
};
const KEY = "exhibit-a-cases-v1";
const exhibits = [
  {
    id: "metrics",
    title: "Train / test metrics",
    type: "EVALUATION LOG",
    body: "Run 1842 · baseline gradient-boosted tree\nTraining accuracy      98.1%\nValidation accuracy    64.7%\nHoldout test accuracy  62.0%\nTrain AUC              0.991\nTest AUC               0.681\nPositive class: 3.8% of holdout",
  },
  {
    id: "split",
    title: "Split script",
    type: "PIPELINE SOURCE",
    body: "# split.py\ntrain_test_split(\n  X, y, test_size=0.20,\n  random_state=17, stratify=y\n)\n# source rows sorted by event_time\n# customer_id not grouped\n# events from same account can cross splits",
  },
  {
    id: "pipeline",
    title: "Feature pipeline",
    type: "TRANSFORM TRACE",
    body: "account_mean_spend = df.groupby(\n  'account_id').amount.transform('mean')\n# computed once on FULL dataframe\n# then split into train / test\nmissing_values -> median imputer\nscaler.fit_transform(X) before split",
  },
  {
    id: "config",
    title: "Model configuration",
    type: "TRAINING MANIFEST",
    body: "XGBoost · max_depth=12\nmin_child_weight=1 · 900 trees\nsubsample=1.0 · colsample=1.0\nearly_stopping_rounds: unset\nTraining rows: 81,204\nParameters: 2,818,441",
  },
  {
    id: "distribution",
    title: "Dataset distribution",
    type: "DATA AUDIT",
    body: "Train rows: 81,204 · Test rows: 20,301\nTest period is 4 months newer than train\nMean transaction: train $82 / test $117\nNew merchant IDs in test: 23%\nDuplicate account IDs across split: 18%\nLabel prevalence: train 4.1% / test 2.9%",
  },
  {
    id: "validation",
    title: "Validation logs",
    type: "RELEASE GATE",
    body: "Fold 1 accuracy 0.97 · AUC 0.71\nFold 2 accuracy 0.98 · AUC 0.66\nFold 3 accuracy 0.97 · AUC 0.68\nValidation uses random row K-fold\nNo temporal holdout\nThreshold fixed at 0.50; no PR-AUC",
  },
];
const names: Record<string, string> = {
  "ML fundamentals": "ML fundamentals",
  "Data investigation": "Data investigation",
  "Model evaluation": "Model evaluation",
  "Problem-solving": "Problem-solving",
  "Technical reasoning": "Technical reasoning",
};
function loadCases(): Case[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
function App() {
  const [cases, setCases] = useState<Case[]>([]),
    [step, setStep] = useState(0),
    [section, setSection] = useState("home"),
    [newCaseId, setNewCaseId] = useState<"full-stack-developer" | "data-analyst" | null>(null),
    [targetCareerId, setTargetCareerId] = useState<string | undefined>(undefined),
    [claimed, setClaimed] = useState(7),
    [role, setRole] = useState("ML Engineer"),
    [selected, setSelected] = useState<string[]>([]),
    [open, setOpen] = useState<string | null>(null),
    [diagnosis, setDiagnosis] = useState(""),
    [reasoning, setReasoning] = useState(""),
    [nextAction, setNextAction] = useState(""),
    [question, setQuestion] = useState<Interrogation | null>(null),
    [answer, setAnswer] = useState(""),
    [result, setResult] = useState<Eval | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const requestLock = useRef(false);
  useEffect(() => setCases(loadCases()), []);
  const gaps = useMemo(
    () =>
      result?.gaps || [
        "Leakage-safe data splitting",
        "Distribution shift and model evaluation",
        "Evidence-based release decisions",
      ],
    [result]
  );
  const gap = Math.abs(
    claimed - Math.round((result?.demonstratedScore || 0) / 10)
  );
  function inspect(id: string) {
    if (selected.includes(id)) {
      setOpen(id);
      return;
    }
    if (selected.length >= 4) return;
    setSelected([...selected, id]);
    setOpen(id);
  }
  function begin() {
    setStep(1);
    setSelected([]);
    setOpen(null);
    setDiagnosis("");
    setReasoning("");
    setNextAction("");
    setQuestion(null);
    setAnswer("");
    setResult(null);
    setError("");
  }
  const trace = {
    role,
    claimedScore: claimed,
    selectedEvidence: selected,
    inspectionOrder: selected.map(id => exhibits.find(e => e.id === id)?.title),
    ignoredEvidence: exhibits
      .filter(e => !selected.includes(e.id))
      .map(e => ({ id: e.id, title: e.title })),
    inspectionsRemaining: 4 - selected.length,
    diagnosis,
    reasoning,
    nextAction,
    scenario: "98% training accuracy, 62% test accuracy; release tomorrow.",
  };
  async function generateQuestion() {
    if (requestLock.current) return;
    requestLock.current = true;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/interrogate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trace),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Interrogation unavailable");
      setQuestion(data);
      setAnswer("");
      setStep(1.5);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Examiner unavailable. Try again."
      );
    } finally {
      requestLock.current = false;
      setBusy(false);
    }
  }
  async function submit() {
    if (requestLock.current || !question || !answer.trim()) return;
    requestLock.current = true;
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...trace,
        interrogationQuestion: question.question,
        interrogationRationale: question.rationale,
        interrogationAnswer: answer,
        interrogationSource: question.source,
      };
      const r = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Examiner unavailable");
      const c: Case = {
        id: crypto.randomUUID(),
        claimed,
        selected,
        remaining: 4 - selected.length,
        diagnosis,
        reasoning,
        nextAction,
        interrogation: question,
        interrogationAnswer: answer,
        evaluation: data,
        date: new Date().toISOString(),
      };
      const updated = [c, ...loadCases()].slice(0, 20);
      localStorage.setItem(KEY, JSON.stringify(updated));
      setCases(updated);
      setResult(data);
      setStep(2);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Assessment failed. Try again."
      );
    } finally {
      requestLock.current = false;
      setBusy(false);
    }
  }
  const current = cases[0],
    previous = cases[1];
  return (
    <div className="app">
      <header className="top">
        <a className="wordmark" onClick={() => setSection("home")}>
          EXHIBIT<span className="bracket">[A]</span>
          <i>.</i>
        </a>
        <div className="topmeta">CAREER DISCOVERY / EXHIBIT A.</div>
        <nav className="area-nav" aria-label="Main navigation">
          {[["home", "HOME"], ["explore", "CAREER EXPLORER"], ["matcher", "CAREER MATCHER"], ["skills", "SKILL GAPS"], ["arena", "INVESTIGATION ARENA"]].map(([id, label]) =>
            <button key={id} className={section === id ? "area-link active" : "area-link"} onClick={() => { if (id === "arena") setNewCaseId(null); setSection(id); }}>{label}</button>
          )}
        </nav>
        <button className="history-link" onClick={() => { setNewCaseId(null); setSection("arena"); setStep(7); }}>
          CASE HISTORY <span>{cases.length.toString().padStart(2, "0")}</span>
        </button>
      </header>
      {section === "home" && (
        <main className="hero platform-home">
          <div className="eyebrow"><span className="dot" /> CAREER DISCOVERY / EVIDENCE-LED <span>EXPLORE · PREPARE · PROVE</span></div>
          <h1>FIND YOUR<br />PATH.<br /><em>BUILD THE<br />PROOF.</em></h1>
          <div className="hero-bottom">
            <div><p className="tagline">Potential is cheap. Proof isn't.</p><p className="core">Explore ten technology careers, get exploratory recommendations, then build evidence through the investigation and development tools.</p></div>
            <div className="home-actions">
              <button className="cta" onClick={() => setSection("explore")}>EXPLORE CAREER PROFILES ↗</button>
              <button className="cta" onClick={() => setSection("matcher")}>GET THREE PATHS TO EXPLORE ↗</button>
              <button className="cta" onClick={() => setSection("arena")}>OPEN THE ML INVESTIGATION ↗</button>
            </div>
          </div>
          <div className="hero-stamp">CAREER<br /><b>001</b><br />OPEN</div>
        </main>
      )}
      {section === "explore" && <CareerExplorer profiles={CAREER_PROFILES} onUseCareer={id => { setTargetCareerId(id); setSection("matcher"); }} />}
      {section === "matcher" && <CareerMatcher profiles={CAREER_PROFILES} targetCareerId={targetCareerId} onExplore={id => { setTargetCareerId(id); setSection("explore"); }} />}
      {section === "skills" && <SkillGaps />}
      {section === "arena" && newCaseId && <RoleInvestigation caseId={newCaseId} onBack={() => setNewCaseId(null)} />}
      {section === "arena" && !newCaseId && step === 0 && (
        <main className="hero">
          <div className="eyebrow">
            <span className="dot" /> TECHNICAL INVESTIGATION INSTITUTE{" "}
            <span>VOL. 01 / ML ENGINEERING</span>
          </div>
          <h1>
            YOUR RESUME
            <br />
            MAKES CLAIMS.
            <br />
            <em>
              LET'S EXAMINE
              <br />
              THE EVIDENCE.
            </em>
          </h1>
          <div className="hero-bottom">
            <div>
              <p className="tagline">Potential is cheap. Proof isn't.</p>
              <p className="core">
                We don't evaluate what you say you know.
                <br />
                We examine what you can prove.
              </p>
            </div>
            <section className="claim">
              <label>01 / TARGET ROLE</label>
              <select value={role} onChange={e => setRole(e.target.value)}>
                <option>ML Engineer</option>
              </select>
              <label>
                02 / YOUR CLAIMED CONFIDENCE <b>{claimed}/10</b>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={claimed}
                onChange={e => setClaimed(+e.target.value)}
              />
              <div className="rangeends">
                <span>BEGINNER</span>
                <span>EXPERT</span>
              </div>
              <button className="cta" onClick={() => setStep(1)}>
                OPEN YOUR FIRST CASE <span>↗</span>
              </button>
              <small>12–15 MIN · ONE CASE · FOUR EXHIBITS</small>
            </section>
          </div>
          <div className="hero-stamp">
            CASE
            <br />
            <b>001</b>
            <br />
            OPEN
          </div>
          <section className="role-case-picker">
            <p className="eyebrow">ADDITIONAL ROLE INVESTIGATIONS / 02–03</p>
            <div>
              <button onClick={() => setNewCaseId("full-stack-developer")}><span>CASE 002 / FULL STACK DEVELOPER</span><b>THE DUPLICATE RESPONSE ↗</b><small>Inconsistent API data after an update</small></button>
              <button onClick={() => setNewCaseId("data-analyst")}><span>CASE 003 / DATA ANALYST</span><b>THE REVENUE RECONCILIATION ↗</b><small>Conflicting totals for the same reporting period</small></button>
            </div>
          </section>
        </main>
      )}
      {section === "arena" && !newCaseId && step === 1 && (
        <main className="page">
          <div className="section-head">
            <div>
              <p className="eyebrow">CASE 001 / THE INVESTIGATION</p>
              <h2>THE GENERALIZATION GAP.</h2>
            </div>
            <div className="counter">
              <b>{4 - selected.length}</b>
              <span>
                INSPECTIONS
                <br />
                REMAINING
              </span>
            </div>
          </div>
          <div className="incident">
            <span>INCIDENT BRIEF</span>
            <p>
              “Your company's machine learning model reports{" "}
              <b>98% training accuracy</b> but only <b>62% test accuracy.</b>{" "}
              The production team needs you to investigate before tomorrow's
              release.”
            </p>
          </div>
          <div className="investigation">
            <div className="exhibits">
              <div className="subhead">
                EVIDENCE LOCKER <span>{selected.length}/4 OPENED</span>
              </div>
              {exhibits.map((e, i) => (
                <button
                  className={`exhibit ${selected.includes(e.id) ? "inspected" : ""} ${selected.length >= 4 && !selected.includes(e.id) ? "locked" : ""}`}
                  key={e.id}
                  onClick={() => inspect(e.id)}
                >
                  <span className="num">0{i + 1}</span>
                  <span>
                    <b>{e.title}</b>
                    <small>
                      {selected.includes(e.id)
                        ? "INSPECTED"
                        : "SEALED EVIDENCE"}
                    </small>
                  </span>
                  <span className="arrow">
                    {selected.includes(e.id) ? "✓" : "↗"}
                  </span>
                </button>
              ))}
              <div className="order">
                INSPECTION ORDER:{" "}
                {selected.length
                  ? selected
                      .map(
                        (id, i) =>
                          `${i + 1}. ${exhibits.find(e => e.id === id)?.title}`
                      )
                      .join(" / ")
                  : "NONE RECORDED"}
              </div>
            </div>
            <div className="workbench">
              {open ? (
                <div className="dossier">
                  <div className="dochead">
                    <span>{exhibits.find(e => e.id === open)?.type}</span>
                    <button onClick={() => setOpen(null)}>CLOSE ×</button>
                  </div>
                  <h3>{exhibits.find(e => e.id === open)?.title}</h3>
                  <pre>{exhibits.find(e => e.id === open)?.body}</pre>
                  <div className="docfoot">
                    EXHIBIT{" "}
                    {String(
                      exhibits.findIndex(e => e.id === open) + 1
                    ).padStart(2, "0")}{" "}
                    / CONFIDENTIAL
                  </div>
                </div>
              ) : (
                <div className="empty-evidence">
                  <span>SELECT AN EXHIBIT</span>
                  <b>
                    Evidence is not
                    <br />
                    self-explanatory.
                  </b>
                  <p>Choose carefully. You can inspect four of six.</p>
                </div>
              )}
              <label className="field">
                YOUR DIAGNOSIS
                <textarea
                  value={diagnosis}
                  onChange={e => setDiagnosis(e.target.value)}
                  placeholder="What is the most likely cause of the gap? Cite what you observed."
                />
              </label>
              <label className="field">
                YOUR REASONING
                <textarea
                  value={reasoning}
                  onChange={e => setReasoning(e.target.value)}
                  placeholder="Connect the evidence. What supports or weakens your theory?"
                />
              </label>
              <label className="field">
                RECOMMENDED NEXT ACTION
                <textarea
                  value={nextAction}
                  onChange={e => setNextAction(e.target.value)}
                  placeholder="What would you do before tomorrow's release?"
                />
              </label>
              <button
                disabled={
                  busy ||
                  !diagnosis.trim() ||
                  !reasoning.trim() ||
                  !nextAction.trim()
                }
                className="cta"
                onClick={generateQuestion}
              >
                {busy
                  ? "EXAMINER REVIEWING…"
                  : "SUBMIT DIAGNOSIS · FACE THE EXAMINER ↗"}
              </button>
              {error && <p className="error">{error}</p>}
            </div>
          </div>
        </main>
      )}
      {step === 1.5 && question && (
        <main className="page">
          <p className="eyebrow">
            THE EXAMINER / TARGETED INTERROGATION{" "}
            <span className="source">{question.source}</span>
          </p>
          <h2>
            DEFEND YOUR
            <br />
            <em>INVESTIGATION.</em>
          </h2>
          <div className="trace-panel">
            <b>INVESTIGATION TRACE</b>
            <p>
              OPENED IN ORDER:{" "}
              {trace.inspectionOrder
                .map((x, i) => `${i + 1}. ${x}`)
                .join(" → ") || "NONE"}
            </p>
            <p>
              IGNORED:{" "}
              {trace.ignoredEvidence.map(x => x.title).join(" · ") || "NONE"} ·{" "}
              {trace.inspectionsRemaining} INSPECTIONS REMAINING
            </p>
            <p>DIAGNOSIS: {diagnosis}</p>
            <p>REASONING: {reasoning}</p>
            <p>SELECTION READ: {question.strategyAssessment}</p>
          </div>
          <div className="interrogation-card">
            <small>ONE QUESTION / BASED ON YOUR CASE</small>
            <h3>{question.question}</h3>
            <p>{question.rationale}</p>
            <label className="field">
              YOUR RESPONSE
              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Answer with a specific test, evidence source, or reasoning step."
              />
            </label>
            <button
              className="cta"
              disabled={busy || !answer.trim()}
              onClick={submit}
            >
              {busy ? "EXAMINER SCORING…" : "SUBMIT RESPONSE FOR EVALUATION ↗"}
            </button>
            {error && <p className="error">{error}</p>}
          </div>
          <p className="privacy-note">
            The examiner scores this response with your evidence choices and
            complete investigation trace.
          </p>
        </main>
      )}
      {step === 2 && result && (
        <main className="page">
          <div className="eyebrow">
            CASE 001 / FINDING 01{" "}
            <span className="source">{result.source}</span>
          </div>
          <h2 className="reveal-title">THE DISCREPANCY.</h2>
          <div className="scoreboard">
            <div>
              <small>CLAIMED SCORE</small>
              <strong>
                {claimed}
                <i>/10</i>
              </strong>
              <span>SELF-ASSESSED</span>
            </div>
            <div className="minus">−</div>
            <div className="demo">
              <small>DEMONSTRATED SCORE</small>
              <strong>
                {Math.round(result.demonstratedScore / 10)}
                <i>/10</i>
              </strong>
              <span>{result.demonstratedScore}/100 · EVIDENCE-BASED</span>
            </div>
            <div className="gapbox">
              <small>THE GAP</small>
              <strong>{gap}</strong>
              <span>POINTS</span>
            </div>
          </div>
          <div className="trace-panel">
            <b>
              INVESTIGATION TRACE / {4 - selected.length} INSPECTIONS REMAINED
            </b>
            <p>
              OPENED IN ORDER:{" "}
              {selected
                .map(
                  (id, i) =>
                    `${i + 1}. ${exhibits.find(e => e.id === id)?.title}`
                )
                .join(" → ") || "NONE"}
            </p>
            <p>
              IGNORED:{" "}
              {exhibits
                .filter(e => !selected.includes(e.id))
                .map(e => e.title)
                .join(" · ") || "NONE"}
            </p>
            <p>DIAGNOSIS: {diagnosis}</p>
            <p>REASONING: {reasoning}</p>
            <p>NEXT ACTION: {nextAction}</p>
            <p>EXAMINER QUESTION: {question?.question}</p>
            <p>YOUR RESPONSE: {answer}</p>
            <p>
              RESPONSE DEMONSTRATES:{" "}
              {result.interrogationFeedback?.demonstrates}
            </p>
            <p>
              STILL MISUNDERSTOOD:{" "}
              {result.interrogationFeedback?.remainingMisunderstood}
            </p>
            <p>SELECTION STRATEGY: {result.strategyAssessment}</p>
          </div>
          <div className="finding-grid">
            <section>
              <h3 className="green">WHAT HELD UP</h3>
              {result.strengths.map((x, i) => (
                <p className="finding" key={i}>
                  + {x}
                </p>
              ))}
              <h3 className="orange">WHERE THE CASE WEAKENED</h3>
              {result.weakDecisions.map((x, i) => (
                <p className="finding" key={i}>
                  ! {x}
                </p>
              ))}
              {result.misunderstandings.map((x, i) => (
                <p className="finding" key={i}>
                  ! {x}
                </p>
              ))}
            </section>
            <section className="diagnosis-note">
              <label>YOUR DIAGNOSIS</label>
              <p>{diagnosis}</p>
              <label>EXAMINER'S READ</label>
              <p>{result.verdict}</p>
              <label>UNINSPECTED EVIDENCE</label>
              <p>
                {result.missedEvidence
                  .map(x => exhibits.find(e => e.id === x)?.title || x)
                  .join(" · ") || "None"}
              </p>
            </section>
          </div>
          <button className="cta" onClick={() => setStep(3)}>
            READ THE FINDINGS ↗
          </button>
        </main>
      )}
      {step === 3 && result && (
        <main className="page">
          <p className="eyebrow">CASE 001 / FINDING 02</p>
          <h2>
            CAREER READINESS
            <br />
            <em>IS NOT ONE NUMBER.</em>
          </h2>
          <p className="disclaimer">
            This single simulation evaluates a narrow slice of ML engineering
            judgment. Untested competencies remain unknown—not passed.
          </p>
          <div className="skills">
            {Object.entries(result.competencyScores).map(([name, n]) => (
              <div className="skill" key={name}>
                <span>{names[name] || name}</span>
                <div className="bar">
                  <i style={{ width: `${Math.min(100, Math.max(0, n))}%` }} />
                </div>
                <b>{n}</b>
                <small>EVALUATED</small>
              </div>
            ))}
            {[
              "Deployment & monitoring",
              "Software engineering",
              "Collaboration",
            ].map(x => (
              <div className="skill untested" key={x}>
                <span>{x}</span>
                <div className="bar">
                  <i />
                </div>
                <b>—</b>
                <small>UNTESTED</small>
              </div>
            ))}
          </div>
          <h3 className="orange">THREE GAPS TO CLOSE</h3>
          <ol className="gap-list">
            {gaps.slice(0, 3).map((x, i) => (
              <li key={i}>
                <b>0{i + 1}</b>
                {x}
              </li>
            ))}
          </ol>
          <button className="cta" onClick={() => setStep(4)}>
            ISSUE THE VERDICT ↗
          </button>
        </main>
      )}
      {step === 4 && result && (
        <main className="page verdict">
          <p className="eyebrow">EXAMINER'S REPORT / ML ENGINEER</p>
          <h2>THE VERDICT.</h2>
          <div className="verdict-card">
            <div className="verdict-mark">
              {result.demonstratedScore >= 78
                ? "READY"
                : result.demonstratedScore >= 55
                  ? "ALMOST"
                  : "NOT YET"}
            </div>
            <p>{result.verdict}</p>
            <div className="evidence-quote">
              <label>EVIDENCE ON FILE</label>
              <p>“{diagnosis}”</p>
              <small>
                INSPECTED:{" "}
                {selected
                  .map(id => exhibits.find(e => e.id === id)?.title)
                  .join(" · ")}
              </small>
            </div>
            <div className="reportcols">
              <div>
                <h3 className="green">DEMONSTRATED STRENGTH</h3>
                {result.strengths.map((x, i) => (
                  <p key={i}>{x}</p>
                ))}
              </div>
              <div>
                <h3 className="orange">WEAKNESS UNDER REVIEW</h3>
                {result.misunderstandings.map((x, i) => (
                  <p key={i}>{x}</p>
                ))}
              </div>
            </div>
            <div className="trace-panel">
              <b>WHY THIS VERDICT</b>
              <p>{result.strategyAssessment}</p>
              {result.weakDecisions.map((x, i) => (
                <p key={`d${i}`}>DECISION: {x}</p>
              ))}
              {result.incorrectAssumptions?.map((x, i) => (
                <p key={`a${i}`}>ASSUMPTION: {x}</p>
              ))}
              {result.whatToDoDifferently?.map((x, i) => (
                <p key={`n${i}`}>NEXT TIME: {x}</p>
              ))}
              <p>INTERROGATION: {result.interrogationFeedback?.demonstrates}</p>
              <p>
                STILL MISUNDERSTOOD:{" "}
                {result.interrogationFeedback?.remainingMisunderstood}
              </p>
            </div>
          </div>
          <button className="cta" onClick={() => setStep(5)}>
            BUILD THE RECONSTRUCTION ↗
          </button>
        </main>
      )}
      {step === 5 && result && (
        <main className="page">
          <p className="eyebrow">THE RECONSTRUCTION / 4 WEEKS</p>
          <h2>
            TURN GAPS INTO
            <br />
            <em>PROOF.</em>
          </h2>
          <p className="disclaimer">
            Each assignment targets a finding from this investigation.
            Completion is measurable; mastery is yours to demonstrate.
          </p>
          <div className="weeks">
            {result.roadmap.slice(0, 4).map((x, i) => (
              <article className="week" key={i}>
                <span>
                  WEEK 0{x.week || i + 1} / GAP: {x.gap}
                </span>
                <h3>{x.mistake}</h3>
                <p>
                  <b>WHY IT MATTERS</b> {x.mistake}
                </p>
                <p>
                  <b>EXERCISE</b> {x.exercise}
                </p>
                <p>
                  <b>MEASURABLE COMPLETION</b> {x.criterion}
                </p>
              </article>
            ))}
          </div>
          <div className="resources">
            <b>RELIABLE STARTING POINTS</b>
            <a
              href="https://scikit-learn.org/stable/common_pitfalls.html"
              target="_blank"
              rel="noreferrer"
            >
              scikit-learn · Common pitfalls & data leakage ↗
            </a>
            <a
              href="https://scikit-learn.org/stable/modules/cross_validation.html"
              target="_blank"
              rel="noreferrer"
            >
              scikit-learn · Cross-validation ↗
            </a>
            <a
              href="https://developers.google.com/machine-learning/data-prep"
              target="_blank"
              rel="noreferrer"
            >
              Google ML · Data preparation ↗
            </a>
          </div>
          <div className="portfolio">
            <b>PORTFOLIO PROOF</b>
            <p>
              {result.portfolioProject ||
                "Publish an end-to-end leakage audit with a reproducible split, temporal validation benchmark, and an explicit release gate."}
            </p>
          </div>
          <button className="cta" onClick={() => setStep(7)}>
            FILE THIS CASE ↗
          </button>
        </main>
      )}
      {section === "arena" && !newCaseId && step === 7 && (
        <main className="page">
          <p className="eyebrow">ARCHIVE / LOCAL CASE HISTORY</p>
          <h2>THE RECORD.</h2>
          {!cases.length ? (
            <div className="empty-evidence">
              <b>No cases filed.</b>
              <p>Your completed investigations appear here on this device.</p>
              <button className="cta" onClick={() => setStep(0)}>
                OPEN FIRST CASE ↗
              </button>
            </div>
          ) : (
            <>
              <div className="case-current">
                <small>CURRENT DEMONSTRATED SCORE</small>
                <strong>
                  {Math.round(cases[0].evaluation.demonstratedScore / 10)}
                  <i>/10</i>
                </strong>
                <span>
                  {new Date(cases[0].date).toLocaleDateString()} · CLAIMED{" "}
                  {cases[0].claimed}/10 · {cases[0].evaluation.source}
                </span>
              </div>
              {cases.length > 1 && (
                <div className="improvement">
                  <b>CHANGE SINCE PREVIOUS ATTEMPT</b>
                  <span>
                    {Math.round(
                      (cases[0].evaluation.demonstratedScore -
                        cases[1].evaluation.demonstratedScore) /
                        10
                    ) >= 0
                      ? "+"
                      : ""}
                    {Math.round(
                      (cases[0].evaluation.demonstratedScore -
                        cases[1].evaluation.demonstratedScore) /
                        10
                    )}{" "}
                    POINTS
                  </span>
                  <p>Remaining gaps: {cases[0].evaluation.gaps.join(" · ")}</p>
                </div>
              )}
              <div className="archive">
                {cases.map((c, i) => (
                  <div key={c.id}>
                    <span>
                      ATTEMPT {String(cases.length - i).padStart(2, "0")}
                    </span>
                    <b>{Math.round(c.evaluation.demonstratedScore / 10)}/10</b>
                    <small>
                      {new Date(c.date).toLocaleString()} ·{" "}
                      {c.evaluation.source}
                    </small>
                  </div>
                ))}
              </div>
            </>
          )}
          <button
            className="cta"
            onClick={() => {
              setClaimed(cases[0]?.claimed || 7);
              begin();
            }}
          >
            REPEAT THE INVESTIGATION ↗
          </button>
          <p className="privacy-note">
            History stays in this browser's local storage. Clearing browser data
            removes it.
          </p>
        </main>
      )}
      <footer>
        <span>EXHIBIT A. / CASE 001</span>
        <span>POTENTIAL IS CHEAP. PROOF ISN'T.</span>
        <span>LOCAL CASE FILE · NO ACCOUNT</span>
      </footer>
    </div>
  );
}
export default App;

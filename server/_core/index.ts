import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { invokeLLM, listLLMModels } from "./llm";
import { ROLE_CASES } from "../../shared/roleCases";

const exhibits = [
  "metrics",
  "split",
  "pipeline",
  "config",
  "distribution",
  "validation",
];
const modelId = "gemini-3.5-flash-lite";
function fallback(data: any) {
  const selected: string[] = data.selectedEvidence || [];
  const correct = ["metrics", "split", "distribution", "validation"].filter(x =>
    selected.includes(x)
  ).length;
  const writing = [data.diagnosis, data.reasoning, data.nextAction].filter(
    x => String(x || "").trim().length >= 45
  ).length;
  const diagnosed =
    /leak|overfit|overfitt|duplicate|time|split|distribut/i.test(
      data.diagnosis || ""
    );
  const score = Math.max(
    12,
    Math.min(
      90,
      Math.round(24 + correct * 9 + writing * 5 + (diagnosed ? 8 : 0))
    )
  );
  const answerShowsUnderstanding =
    /leak|group|time|split|fit|validat|transform/i.test(
      data.interrogationAnswer || ""
    );
  const missed = exhibits.filter(x => !selected.includes(x));
  return {
    demonstratedScore: score,
    strengths: correct
      ? ["Selected evidence relevant to the generalization gap."]
      : ["Completed the investigation and recorded a diagnosis."],
    misunderstandings: diagnosed
      ? ["The diagnosis needs stronger causal proof before release."]
      : ["The root cause is not yet tied to an evidence-backed mechanism."],
    missedEvidence: missed,
    weakDecisions:
      selected.length < 4
        ? [
            "Unused inspection capacity left potentially decisive evidence unexplored.",
          ]
        : [
            "Prioritize split integrity and distribution before tuning the model.",
          ],
    competencyScores: {
      "ML fundamentals": diagnosed ? score : Math.max(20, score - 10),
      "Data investigation": Math.min(100, 25 + correct * 16),
      "Model evaluation": Math.min(
        100,
        30 +
          (selected.includes("metrics") ? 30 : 0) +
          (selected.includes("validation") ? 20 : 0)
      ),
      "Problem-solving": Math.min(100, 25 + writing * 14),
      "Technical reasoning": Math.min(
        100,
        22 + writing * 14 + (diagnosed ? 12 : 0)
      ),
    },
    gaps: [
      "Validate split integrity and leakage",
      "Read distribution and validation evidence",
      "Connect a diagnosis to a falsifiable next action",
    ],
    verdict:
      "A useful first pass, not yet release-grade evidence. Strengthen the causal chain before making a production recommendation.",
    strategyAssessment:
      selected.length === 4 &&
      selected.includes("split") &&
      selected.includes("pipeline")
        ? "Your evidence selection directly tested leakage and generalization. The diagnosis is supported by inspected evidence."
        : "Your investigation left material evidence unopened; the diagnosis cannot be treated as fully established from this trace.",
    incorrectAssumptions: diagnosed
      ? []
      : [
          "The stated diagnosis does not identify a specific, evidenced cause of the train/test gap.",
        ],
    whatToDoDifferently: missed.length
      ? [
          `Inspect ${missed.map(x => x).join(" and ")} before treating the root cause as confirmed.`,
        ]
      : [
          "Compare a leakage-safe group/time split against the existing random split.",
        ],
    interrogationFeedback: {
      demonstrates: answerShowsUnderstanding
        ? "The response names a plausible validation or leakage control."
        : "The response is not specific enough to establish a leakage-safe investigation.",
      remainingMisunderstood: answerShowsUnderstanding
        ? "Show how the control is fitted only on training folds and preserves the time boundary."
        : "Explain how preprocessing fit scope, group overlap, and temporal ordering affect leakage.",
    },
    roadmap: [
      {
        week: 1,
        gap: "Leakage-safe split design",
        mistake: "The diagnosis was not fully proven against the split trace.",
        exercise:
          "Build a grouped, time-ordered split and report customer overlap and cutoff dates.",
        criterion:
          "Automated assertion shows zero group overlap and no future timestamps in training.",
      },
      {
        week: 2,
        gap: "Fold-scoped preprocessing",
        mistake: "Full-data feature transforms can leak test information.",
        exercise:
          "Move imputation, scaling, and aggregate features inside a cross-validation pipeline.",
        criterion:
          "A test confirms each transform is fitted only on that fold's training rows.",
      },
      {
        week: 3,
        gap: "Imbalanced model evaluation",
        mistake: "Accuracy obscures performance at roughly 3% prevalence.",
        exercise:
          "Compare PR-AUC, recall at a fixed precision, and calibration by time slice.",
        criterion:
          "Notebook reports all three metrics on an untouched temporal holdout.",
      },
      {
        week: 4,
        gap: "Evidence-backed release decisions",
        mistake:
          "A release recommendation needs a falsifiable validation gate.",
        exercise:
          "Write a reproducible incident report and add a leakage/drift release checklist.",
        criterion:
          "A reviewer can rerun the notebook and verify each release criterion from outputs.",
      },
    ],
    portfolioProject:
      "Publish a reproducible leakage-and-drift audit with a grouped temporal split, fold-scoped pipeline, PR-AUC benchmark, and explicit release gate.",
    source: "FALLBACK — deterministic rubric (AI unavailable)",
  };
}
function fallbackQuestion(data: any) {
  const selected: string[] = data.selectedEvidence || [];
  const missing = exhibits.filter(x => !selected.includes(x));
  const focus = !selected.includes("split")
    ? "split"
    : !selected.includes("pipeline")
      ? "pipeline"
      : !selected.includes("validation")
        ? "validation"
        : "distribution";
  const titles: Record<string, string> = {
    split: "train-test split",
    pipeline: "feature pipeline",
    validation: "validation logs",
    distribution: "dataset distribution",
  };
  return {
    question: `You did not inspect the ${titles[focus]}. What evidence would you need from it to rule out leakage or distribution shift before release?`,
    rationale: `This question targets the uninspected ${titles[focus]} that limits confidence in the stated diagnosis.`,
    weakestDecision: missing.length
      ? `Left ${missing.map(x => exhibits.find(e => e === x)).join(", ")} unopened.`
      : "Did not state a testable release gate.",
    strategyAssessment: `Inspected in order: ${selected.join(" → ") || "none"}. Ignored: ${missing.join(", ") || "none"}.`,
    source: "FALLBACK — deterministic question (AI unavailable)",
  };
}
function parseJson(text: string) {
  const clean = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  return JSON.parse(clean);
}
async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res
      .set("Cache-Control", "no-store")
      .type("application/javascript")
      .send(publicPlatformScript());
  });
  app.post("/api/interrogate", async (req, res) => {
    const d = req.body || {};
    if (
      !Array.isArray(d.selectedEvidence) ||
      d.selectedEvidence.length > 4 ||
      d.selectedEvidence.some((x: string) => !exhibits.includes(x)) ||
      typeof d.diagnosis !== "string" ||
      typeof d.reasoning !== "string"
    )
      return res.status(400).json({ error: "Invalid investigation trace" });
    const fb = fallbackQuestion(d);
    try {
      const models = await listLLMModels();
      if (!models.data.some(m => m.id === modelId))
        throw new Error("Examiner model unavailable");
      const completion = await invokeLLM({
        model: modelId,
        maxTokens: 420,
        messages: [
          {
            role: "system",
            content:
              "You are an exacting ML engineering examiner. Generate exactly ONE concise Socratic follow-up question, grounded in this student's actual ordered inspected evidence, ignored evidence, diagnosis and reasoning. Target the weakest or most questionable decision. Do not reveal the answer or assume uninspected evidence was read. Return JSON with question, rationale, weakestDecision, strategyAssessment (say whether current selection supports a reasoned diagnosis or leaves it under-evidenced).",
          },
          { role: "user", content: JSON.stringify(d) },
        ],
      });
      const raw = completion.choices?.[0]?.message?.content;
      if (!raw || typeof raw !== "string")
        throw new Error("Empty interrogation result");
      const result = parseJson(raw);
      if (typeof result.question !== "string" || !result.question.trim())
        throw new Error("Invalid interrogation question");
      res.json({ ...fb, ...result, source: "MANUS AI EXAMINER" });
    } catch (e) {
      console.error("Interrogation fallback:", e);
      res.json(fb);
    }
  });
  app.post("/api/evaluate", async (req, res) => {
    const d = req.body || {};
    if (
      !Array.isArray(d.selectedEvidence) ||
      d.selectedEvidence.length > 4 ||
      d.selectedEvidence.some((x: string) => !exhibits.includes(x))
    )
      return res.status(400).json({ error: "Invalid evidence record" });
    for (const k of [
      "diagnosis",
      "reasoning",
      "nextAction",
      "interrogationQuestion",
      "interrogationAnswer",
    ])
      if (typeof d[k] !== "string" || d[k].length > 3000)
        return res.status(400).json({ error: `Invalid ${k}` });
    const fb = fallback(d);
    try {
      const models = await listLLMModels();
      if (!models.data.some(m => m.id === modelId))
        throw new Error("Examiner model unavailable");
      const completion = await invokeLLM({
        model: modelId,
        maxTokens: 1550,
        messages: [
          {
            role: "system",
            content:
              "You are an exacting but constructive ML engineering examiner. Judge the student's reasoning using only the actual ordered evidence inspected, the ignored evidence, diagnosis, reasoning, next action, and answer to the examiner question. Distinguish an evidence-supported conclusion from a lucky guess. Cite specific inspected/ignored evidence IDs and actions for each criticism; never claim unseen skills. Return JSON: demonstratedScore integer 0-100; arrays strengths, misunderstandings, missedEvidence, weakDecisions, gaps (3); competencyScores numeric 0-100 for ML fundamentals, Data investigation, Model evaluation, Problem-solving, Technical reasoning; verdict; strategyAssessment explicitly distinguish sound evidence-based reasoning vs under-evidenced/guess; incorrectAssumptions array; whatToDoDifferently array; interrogationFeedback object with demonstrates and remainingMisunderstood; roadmap exactly four objects each with week (1-4), gap, mistake, exercise, criterion; portfolioProject string. Major feedback must quote/cite specific actions from the trace. No generic roadmap advice.",
          },
          { role: "user", content: JSON.stringify(d) },
        ],
      });
      const raw = completion.choices?.[0]?.message?.content;
      if (!raw || typeof raw !== "string")
        throw new Error("Empty examiner result");
      const result = parseJson(raw);
      if (
        !Number.isFinite(result.demonstratedScore) ||
        !Array.isArray(result.strengths) ||
        !Array.isArray(result.gaps) ||
        !result.competencyScores ||
        !Array.isArray(result.roadmap) ||
        !result.interrogationFeedback
      )
        throw new Error("Invalid examiner structure");
      const competencyScores = {
        ...fb.competencyScores,
        ...result.competencyScores,
      };
      for (const key of Object.keys(competencyScores)) {
        const value = Number(competencyScores[key]);
        competencyScores[key] = Math.round(
          Math.max(0, Math.min(100, value <= 10 ? value * 10 : value))
        );
      }
      res.json({
        ...fb,
        ...result,
        competencyScores,
        demonstratedScore: Math.max(
          0,
          Math.min(100, Math.round(result.demonstratedScore))
        ),
        source: "MANUS AI EXAMINER",
      });
    } catch (e) {
      console.error("Examiner fallback:", e);
      res.json(fb);
    }
  });
  const careerIds = new Set([
    "ml-engineer", "ai-engineer", "data-scientist", "data-analyst",
    "frontend-developer", "backend-developer", "full-stack-developer",
    "cybersecurity-analyst", "cloud-devops-engineer", "ui-ux-designer",
  ]);
  function careerFallback(profile: any, careers: any[]) {
    const text = `${profile.skills} ${profile.interests} ${profile.preferredWork} ${profile.aspirations}`.toLowerCase();
    const terms: Record<string, string[]> = {
      "ml-engineer": ["python", "machine learning", "model", "statistics", "data", "pipeline"],
      "ai-engineer": ["ai", "artificial intelligence", "llm", "language model", "automation", "machine learning"],
      "data-scientist": ["statistics", "experiment", "research", "python", "model", "data"],
      "data-analyst": ["sql", "spreadsheet", "dashboard", "visualization", "business", "data"],
      "frontend-developer": ["html", "css", "javascript", "interface", "visual", "design", "user"],
      "backend-developer": ["api", "server", "database", "sql", "security", "systems"],
      "full-stack-developer": ["web", "javascript", "frontend", "backend", "api", "database"],
      "cybersecurity-analyst": ["security", "network", "investigation", "linux", "risk", "incident"],
      "cloud-devops-engineer": ["cloud", "linux", "automation", "infrastructure", "deployment", "operations"],
      "ui-ux-designer": ["design", "user", "research", "visual", "prototype", "accessibility"],
    };
    const target = profile.targetStatus === "known" ? profile.targetCareerId : "";
    const ranked = [...careers].sort((a, b) => {
      const score = (role: any) => (terms[role.id] || []).reduce((n, term) => n + (text.includes(term) ? 1 : 0), 0) + (role.id === target ? 100 : 0);
      return score(b) - score(a) || String(a.name).localeCompare(String(b.name));
    }).slice(0, 3);
    return {
      source: "FALLBACK — deterministic keyword guidance (AI unavailable)",
      recommendations: ranked.map((role: any) => ({
        careerId: role.id,
        matchExplanation: `This exploratory suggestion was selected by matching terms in your stated skills, interests, preferred work and aspirations to the role profile. It is a starting point for investigation, not a prediction.`,
        strengths: [profile.skills.trim().slice(0, 180) || "Your stated interests and learning goals"],
        skillsToDevelop: (role.technicalSkills || []).slice(0, 2),
        introductoryExercise: (role.prerequisites || []).slice(0, 1).join(" ") || `Read the ${role.name} profile and identify one unfamiliar skill to try.`,
        nextStep: `Explore the ${role.name} profile, then choose one beginner project and record what you learned.`,
      })),
    };
  }
  app.post("/api/career-match", async (req, res) => {
    const { profile, careers } = req.body || {};
    const fields = ["education", "currentYear", "skills", "interests", "preferredWork", "experienceLevel", "aspirations"];
    if (!profile || fields.some(k => typeof profile[k] !== "string" || !profile[k].trim() || profile[k].length > 1600) ||
        !Number.isInteger(profile.weeklyHours) || profile.weeklyHours < 1 || profile.weeklyHours > 80 ||
        !["known", "undecided"].includes(profile.targetStatus) ||
        (profile.targetStatus === "known" && !careerIds.has(profile.targetCareerId)) ||
        !Array.isArray(careers) || careers.length !== 10 ||
        careers.some((c: any) => !careerIds.has(c?.id) || typeof c?.name !== "string" || typeof c?.overview !== "string" ||
          !Array.isArray(c?.technicalSkills) || !Array.isArray(c?.prerequisites)) ||
        new Set(careers.map((c: any) => c.id)).size !== 10)
      return res.status(400).json({ error: "Complete the student profile and provide the ten valid career profiles." });
    const fallbackMatch = careerFallback(profile, careers);
    try {
      const models = await listLLMModels();
      if (!models.data.some(m => m.id === modelId)) throw new Error("Career matcher model unavailable");
      const completion = await invokeLLM({
        model: modelId,
        maxTokens: 1100,
        messages: [
          { role: "system", content: "You are a practical, exploratory career guide. Recommend exactly three distinct career IDs from the supplied ten profiles, personalized to the student's education, study stage, skills, interests, preferred work, experience, aspirations, weekly hours and target status. If a target is known, include it only when appropriate; do not simply repeat it three times. Do not invent qualifications, claim a validated aptitude test, predict job success, or give percentages. Explain fit using stated context, identify existing strengths without overstating evidence, give a small beginner exercise and a concrete next step. Return JSON with recommendations array; each item: careerId, matchExplanation, strengths (string array), skillsToDevelop (string array), introductoryExercise, nextStep." },
          { role: "user", content: JSON.stringify({ profile, careers }) },
        ],
      });
      const raw = completion.choices?.[0]?.message?.content;
      if (!raw || typeof raw !== "string") throw new Error("Empty career match result");
      const parsed = parseJson(raw);
      const list = parsed.recommendations;
      if (!Array.isArray(list) || list.length !== 3) throw new Error("Invalid recommendation count");
      const ids = new Set<string>();
      const valid = list.every((item: any) => {
        const good = careerIds.has(item?.careerId) && !ids.has(item.careerId) &&
          typeof item.matchExplanation === "string" && Array.isArray(item.strengths) &&
          item.strengths.length > 0 && item.strengths.every((x: unknown) => typeof x === "string") &&
          Array.isArray(item.skillsToDevelop) && item.skillsToDevelop.length > 0 && item.skillsToDevelop.every((x: unknown) => typeof x === "string") &&
          typeof item.introductoryExercise === "string" && typeof item.nextStep === "string";
        if (good) ids.add(item.careerId);
        return good;
      });
      if (!valid) throw new Error("Invalid career recommendation structure");
      res.json({ recommendations: list, source: "MANUS AI — exploratory guidance, not an aptitude test" });
    } catch (e) {
      console.error("Career match fallback:", e);
      res.json(fallbackMatch);
    }
  });
  function checkedRoleTrace(d: any) {
    const config = ROLE_CASES.find(item => item.id === d.caseId);
    if (!config || !Array.isArray(d.selectedEvidence) || d.selectedEvidence.length > 4 ||
        new Set(d.selectedEvidence).size !== d.selectedEvidence.length ||
        d.selectedEvidence.some((id: string) => !config.exhibits.some(exhibit => exhibit.id === id)) ||
        ["diagnosis", "reasoning", "nextAction"].some(k => typeof d[k] !== "string" || !d[k].trim() || d[k].length > 3000)) return null;
    return {
      config,
      trace: {
        caseId: config.id,
        role: config.role,
        scenario: config.incident,
        selectedEvidence: d.selectedEvidence,
        inspectionOrder: d.selectedEvidence.map((id: string) => config.exhibits.find(exhibit => exhibit.id === id)?.title),
        ignoredEvidence: config.exhibits.filter(exhibit => !d.selectedEvidence.includes(exhibit.id)).map(({ id, title }) => ({ id, title })),
        inspectionsRemaining: 4 - d.selectedEvidence.length,
        diagnosis: d.diagnosis,
        reasoning: d.reasoning,
        nextAction: d.nextAction,
      },
    };
  }
  function roleCaseFallbackQuestion(config: (typeof ROLE_CASES)[number], trace: any) {
    const missed = config.exhibits.filter(item => !trace.selectedEvidence.includes(item.id));
    const focus = missed[0];
    return {
      question: focus ? `You left ${focus.title} unopened. What specific observation in it would distinguish your diagnosis from a competing explanation?` : `What single validation would most strongly falsify your diagnosis before acting?`,
      rationale: `This follow-up tests the weakest supported part of your trace for ${config.role}.`,
      weakestDecision: focus ? `The ${focus.title} exhibit remains unseen.` : "The diagnosis needs a falsifiable check.",
      strategyAssessment: trace.selectedEvidence.length < 4 ? `Only ${trace.selectedEvidence.length} exhibits were inspected; the remaining evidence could change the conclusion.` : `All four inspections were used. Judge the conclusion against the specific evidence opened, not the unseen exhibits.`,
      source: "FALLBACK — deterministic case question (AI unavailable)",
    };
  }
  function roleCaseFallbackEvaluation(config: (typeof ROLE_CASES)[number], trace: any, answer: string) {
    const fs = config.id === "full-stack-developer";
    const decisive = fs ? ["frontend-state", "code-change", "network-trace"] : ["source-data", "sql-query", "dashboard-calc", "transform-history"];
    const relevant = decisive.filter(id => trace.selectedEvidence.includes(id));
    const goodDiagnosis = fs
      ? /append|state|client|frontend|duplicate|page|refresh/i.test(trace.diagnosis) && /replace|append|request|duplicate|state/i.test(trace.reasoning)
      : /gross|net|refund|measure|definition/i.test(trace.diagnosis) && /31,?200|842,?600|811,?400|refund|gross|net/i.test(trace.reasoning);
    const answerRelevant = fs ? /append|replace|dedup|request|state|page/i.test(answer) : /gross|net|refund|date|filter|coalesce|measure/i.test(answer);
    const written = [trace.diagnosis, trace.reasoning, trace.nextAction].filter((x: string) => x.trim().length >= 35).length;
    const score = Math.max(15, Math.min(90, 24 + relevant.length * 11 + written * 5 + (goodDiagnosis ? 15 : 0) + (answerRelevant ? 8 : 0)));
    const missed = decisive.filter(id => !trace.selectedEvidence.includes(id));
    const cause = fs
      ? "The evidence points to a client-state append on refresh: the same page was requested twice and appended twice, while API and database records remain unique."
      : "The totals use different measure definitions: $842,600 is gross captured value; subtracting $31,200 in refunds yields the dashboard's $811,400 net sales. The UTC date filters match.";
    return {
      demonstratedScore: score,
      strengths: relevant.length ? [`Inspected ${relevant.join(", ")} and used it to test the case explanation.`] : ["Recorded a trace and a testable explanation."],
      misunderstandings: goodDiagnosis ? [] : ["The written diagnosis does not yet establish the case's supported cause; distinguish observed evidence from a plausible guess."],
      missedEvidence: missed,
      weakDecisions: missed.length ? [`Decisive exhibits left unopened: ${missed.join(", ")}.`] : ["State the cross-layer or metric reconciliation explicitly before changing production/reporting behavior."],
      verdict: goodDiagnosis ? cause : "The trace is not yet sufficient to confirm a root cause. Inspect the source and compare competing explanations before making a change.",
      strategyAssessment: `Inspected in order: ${trace.selectedEvidence.join(" → ") || "none"}. Diagnosis ${goodDiagnosis ? "matches the decisive trace evidence" : "remains under-evidenced"}; examiner response ${answerRelevant ? "names a relevant control or reconciliation" : "needs a more specific validation"}.`,
      roadmap: config.roadmapGaps.map((gap, i) => ({ week: i + 1, gap, exercise: fs ? ["Trace one row from API response to rendered state and database key.", "Implement a refresh/filter reducer that replaces or deduplicates the active page.", "Add request-race, pagination contract and unique-row tests."][i] : ["Write a metric contract for gross, refunds and net sales.", "Reconcile SQL to the dashboard, including NULL refund treatment.", "Add date-boundary and reconciliation tests for the published measure."][i], criterion: fs ? ["A trace document identifies each layer and cites a reproduced record ID.", "Refreshing or repeating page one leaves each stable record ID exactly once.", "Automated tests cover duplicate requests, pagination and expected totals."][i] : ["A reviewer can distinguish gross captured, refunds and net sales from the definition.", "SQL and dashboard reconcile to $842,600 gross less $31,200 refunds = $811,400 net.", "Tests verify half-open UTC dates, NULL treatment and metric outputs."][i] })),
      portfolioProject: config.portfolioProject,
      source: "FALLBACK — deterministic evidence rubric (AI unavailable)",
    };
  }
  app.post("/api/case/interrogate", async (req, res) => {
    const checked = checkedRoleTrace(req.body || {});
    if (!checked) return res.status(400).json({ error: "Invalid role-case trace" });
    const { config, trace } = checked;
    const fallbackQuestion = roleCaseFallbackQuestion(config, trace);
    try {
      const models = await listLLMModels();
      if (!models.data.some(m => m.id === modelId)) throw new Error("Examiner model unavailable");
      const result = await invokeLLM({
        model: modelId, maxTokens: 520,
        messages: [
          { role: "system", content: `You are an exacting ${config.role} examiner. Ask exactly one concise Socratic question grounded only in the supplied ordered inspected exhibits, ignored exhibits and the student's diagnosis/reasoning. Do not reveal the answer or claim unseen evidence was read. Focus: ${config.diagnosticFocus} Return JSON with question, rationale, weakestDecision and strategyAssessment.` },
          { role: "user", content: JSON.stringify({ trace, inspectedExhibits: trace.selectedEvidence.map((id: string) => config.exhibits.find(item => item.id === id)), ignoredExhibits: trace.ignoredEvidence }) },
        ],
      });
      const raw = result.choices?.[0]?.message?.content;
      if (!raw || typeof raw !== "string") throw new Error("Empty role-case question");
      const parsed = parseJson(raw);
      if (typeof parsed.question !== "string" || !parsed.question.trim() || typeof parsed.rationale !== "string") throw new Error("Invalid role-case question");
      res.json({ ...fallbackQuestion, ...parsed, source: "MANUS AI EXAMINER" });
    } catch (error) { console.error("Role-case interrogation fallback:", error); res.json(fallbackQuestion); }
  });
  app.post("/api/case/evaluate", async (req, res) => {
    const d = req.body || {};
    const checked = checkedRoleTrace(d);
    if (!checked || typeof d.interrogationQuestion !== "string" || d.interrogationQuestion.length > 1200 ||
        typeof d.interrogationAnswer !== "string" || !d.interrogationAnswer.trim() || d.interrogationAnswer.length > 3000)
      return res.status(400).json({ error: "Invalid role-case evaluation request" });
    const { config, trace } = checked;
    const fallbackEvaluation = roleCaseFallbackEvaluation(config, trace, d.interrogationAnswer);
    try {
      const models = await listLLMModels();
      if (!models.data.some(m => m.id === modelId)) throw new Error("Examiner model unavailable");
      const result = await invokeLLM({
        model: modelId, maxTokens: 1500,
        messages: [
          { role: "system", content: `You are an exacting but constructive ${config.role} examiner. Evaluate only inspected evidence, the ordered trace, diagnosis, reasoning, next action and answer to your question. Distinguish evidence-supported reasoning from a lucky guess; do not give credit for unseen exhibits or unrelated skills. Cite exhibit IDs/actions for criticism. Case focus: ${config.diagnosticFocus} Return JSON with demonstratedScore integer 0-100, strengths string array, misunderstandings string array, missedEvidence array of exhibit IDs, weakDecisions string array, verdict string, strategyAssessment string, roadmap array of exactly three items with week (1-3), gap, exercise, criterion, and portfolioProject string. Make every item specific to this case; don't claim a broad career is validated by one simulation.` },
          { role: "user", content: JSON.stringify({ trace, inspectedExhibits: trace.selectedEvidence.map((id: string) => config.exhibits.find(item => item.id === id)), ignoredExhibits: trace.ignoredEvidence, interrogationQuestion: d.interrogationQuestion, interrogationAnswer: d.interrogationAnswer, suggestedRoadmapGaps: config.roadmapGaps, portfolioProject: config.portfolioProject }) },
        ],
      });
      const raw = result.choices?.[0]?.message?.content;
      if (!raw || typeof raw !== "string") throw new Error("Empty role-case evaluation");
      const parsed = parseJson(raw);
      const valid = Number.isFinite(parsed.demonstratedScore) && Array.isArray(parsed.strengths) && Array.isArray(parsed.misunderstandings) &&
        Array.isArray(parsed.missedEvidence) && parsed.missedEvidence.every((id: string) => config.exhibits.some(item => item.id === id)) &&
        Array.isArray(parsed.weakDecisions) && typeof parsed.verdict === "string" && typeof parsed.strategyAssessment === "string" &&
        Array.isArray(parsed.roadmap) && parsed.roadmap.length === 3 && parsed.roadmap.every((item: any, i: number) => item.week === i + 1 && typeof item.gap === "string" && typeof item.exercise === "string" && typeof item.criterion === "string");
      if (!valid) throw new Error("Invalid role-case evaluation structure");
      res.json({ ...fallbackEvaluation, ...parsed, demonstratedScore: Math.max(0, Math.min(100, Math.round(parsed.demonstratedScore))), source: "MANUS AI EXAMINER" });
    } catch (error) { console.error("Role-case evaluation fallback:", error); res.json(fallbackEvaluation); }
  });
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({ router: appRouter, createContext })
  );
  if (process.env.NODE_ENV === "development") await setupVite(app, server);
  else serveStatic(app);
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT");
  server.on("error", error => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () =>
    console.log(`Server listening on port ${port}`)
  );
}
startServer().catch(error => {
  console.error(error);
  process.exit(1);
});

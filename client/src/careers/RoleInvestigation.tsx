import { useEffect, useRef, useState } from "react";
import { ROLE_CASES } from "../../../shared/roleCases";
import type { RoleCaseConfig } from "../../../shared/roleCases";

type Stage = "intro" | "investigation" | "interrogation" | "verdict" | "history";
type ExaminerQuestion = { question: string; rationale: string; weakestDecision: string; strategyAssessment: string; source: string };
type Evaluation = { demonstratedScore: number; strengths: string[]; misunderstandings: string[]; missedEvidence: string[]; weakDecisions: string[]; verdict: string; strategyAssessment: string; roadmap: { week: number; gap: string; exercise: string; criterion: string }[]; portfolioProject: string; source: string };
type Attempt = { id: string; date: string; selected: string[]; diagnosis: string; reasoning: string; nextAction: string; question: ExaminerQuestion; answer: string; evaluation: Evaluation };
type Draft = { stage: Stage; selected: string[]; open: string | null; diagnosis: string; reasoning: string; nextAction: string; question: ExaminerQuestion | null; answer: string; result: Evaluation | null; error: string };
const blank: Draft = { stage: "intro", selected: [], open: null, diagnosis: "", reasoning: "", nextAction: "", question: null, answer: "", result: null, error: "" };
const keyFor = (id: string) => `exhibit-a-role-case-history-v1:${id}`;
const draftKeyFor = (id: string) => `exhibit-a-role-case-draft-v1:${id}`;
function read<T,>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function Question({ item }: { item: ExaminerQuestion }) {
  return <div className="trace-panel"><b>EXAMINER QUESTION / {item.source}</b><p>{item.question}</p><p>{item.rationale}</p><p>{item.strategyAssessment}</p></div>;
}

export default function RoleInvestigation({ caseId, onBack }: { caseId: RoleCaseConfig["id"]; onBack: () => void }) {
  const config = ROLE_CASES.find(item => item.id === caseId)!;
  const [draft, setDraft] = useState<Draft>(() => read(draftKeyFor(caseId), blank));
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [history, setHistory] = useState<Attempt[]>(() => read(keyFor(caseId), []));
  useEffect(() => { try { localStorage.setItem(draftKeyFor(caseId), JSON.stringify(draft)); } catch { /* local storage may be unavailable */ } }, [caseId, draft]);
  const update = (patch: Partial<Draft>) => setDraft(current => ({ ...current, ...patch }));
  const trace = {
    caseId: config.id,
    role: config.role,
    scenario: config.incident,
    selectedEvidence: draft.selected,
    inspectionOrder: draft.selected.map(id => config.exhibits.find(item => item.id === id)?.title || id),
    ignoredEvidence: config.exhibits.filter(item => !draft.selected.includes(item.id)).map(({ id, title }) => ({ id, title })),
    inspectionsRemaining: 4 - draft.selected.length,
    diagnosis: draft.diagnosis,
    reasoning: draft.reasoning,
    nextAction: draft.nextAction,
  };
  function inspect(id: string) {
    if (draft.selected.includes(id)) { update({ open: id }); return; }
    if (draft.selected.length >= 4) return;
    update({ selected: [...draft.selected, id], open: id });
  }
  function begin() { update({ ...blank, stage: "investigation" }); }
  async function askExaminer() {
    if (lock.current || !draft.selected.length || !draft.diagnosis.trim() || !draft.reasoning.trim() || !draft.nextAction.trim()) return;
    lock.current = true; setBusy(true); update({ error: "" });
    try {
      const r = await fetch("/api/case/interrogate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...trace, diagnosticFocus: config.diagnosticFocus }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Examiner unavailable");
      if (typeof data.question !== "string" || typeof data.source !== "string") throw new Error("Examiner returned an incomplete question");
      update({ question: data, answer: "", stage: "interrogation" });
    } catch (error) { update({ error: error instanceof Error ? error.message : "Could not create the examiner question." }); }
    finally { lock.current = false; setBusy(false); }
  }
  async function submitAnswer() {
    if (lock.current || !draft.question || !draft.answer.trim()) return;
    lock.current = true; setBusy(true); update({ error: "" });
    try {
      const r = await fetch("/api/case/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...trace, interrogationQuestion: draft.question.question, interrogationRationale: draft.question.rationale, interrogationAnswer: draft.answer, diagnosticFocus: config.diagnosticFocus, roadmapGaps: config.roadmapGaps, portfolioProject: config.portfolioProject }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Examiner unavailable");
      if (!Number.isFinite(data.demonstratedScore) || !Array.isArray(data.strengths) || !Array.isArray(data.roadmap) || !data.verdict) throw new Error("Examiner returned an incomplete evaluation");
      const evaluation: Evaluation = data;
      const attempt: Attempt = { id: crypto.randomUUID(), date: new Date().toISOString(), selected: draft.selected, diagnosis: draft.diagnosis, reasoning: draft.reasoning, nextAction: draft.nextAction, question: draft.question, answer: draft.answer, evaluation };
      const updated = [attempt, ...read<Attempt[]>(keyFor(caseId), [])].slice(0, 20);
      try { localStorage.setItem(keyFor(caseId), JSON.stringify(updated)); } catch { /* keep the current result visible */ }
      setHistory(updated); update({ result: evaluation, stage: "verdict" });
    } catch (error) { update({ error: error instanceof Error ? error.message : "Assessment failed." }); }
    finally { lock.current = false; setBusy(false); }
  }
  function retry() { update({ ...blank, stage: "investigation" }); }

  return (
    <main className="page role-case">
      <div className="case-navline"><button className="back-link" onClick={onBack}>← CASE FILES</button><button className="back-link" onClick={() => { setHistory(read(keyFor(caseId), [])); update({ stage: "history" }); }}>CASE HISTORY ({history.length})</button></div>
      <p className="eyebrow">INVESTIGATION ARENA / {config.role.toUpperCase()} / CASE {config.id === "full-stack-developer" ? "002" : "003"}</p>
      {draft.stage === "intro" && <>
        <h2>{config.title.split(" ").slice(0, -1).join(" ")}<br /><em>{config.title.split(" ").slice(-1)}</em></h2>
        <div className="incident"><span>INCIDENT BRIEF</span><p>{config.incident}</p></div>
        <div className="case-overview"><b>YOUR TASK</b><p>Inspect up to four of six exhibits. Record your diagnosis, reasoning and next action. The examiner will ask one question grounded in this exact trace before scoring the evidence.</p></div>
        <button className="cta" onClick={begin}>OPEN CASE FILE ↗</button>
      </>}
      {draft.stage === "investigation" && <>
        <div className="section-head"><div><p className="eyebrow">CASE / EVIDENCE LOCKER</p><h2>{config.role.toUpperCase()}</h2></div><div className="counter"><b>{4 - draft.selected.length}</b><span>INSPECTIONS<br />REMAINING</span></div></div>
        <div className="incident"><span>INCIDENT BRIEF</span><p>{config.incident}</p></div>
        <div className="investigation"><div className="exhibits"><div className="subhead">EVIDENCE LOCKER <span>{draft.selected.length}/4 OPENED</span></div>{config.exhibits.map((exhibit, index) => <button key={exhibit.id} className={`exhibit ${draft.selected.includes(exhibit.id) ? "inspected" : ""} ${draft.selected.length >= 4 && !draft.selected.includes(exhibit.id) ? "locked" : ""}`} onClick={() => inspect(exhibit.id)}><span className="num">0{index + 1}</span><span><b>{exhibit.title}</b><small>{draft.selected.includes(exhibit.id) ? "INSPECTED" : "SEALED EVIDENCE"}</small></span><span className="arrow">{draft.selected.includes(exhibit.id) ? "✓" : "↗"}</span></button>)}<div className="order">INSPECTION ORDER: {trace.inspectionOrder.join(" / ") || "NONE RECORDED"}</div></div>
          <div className="workbench">{draft.open ? <div className="dossier"><div className="dochead"><span>{config.exhibits.find(item => item.id === draft.open)?.type}</span><button onClick={() => update({ open: null })}>CLOSE ×</button></div><h3>{config.exhibits.find(item => item.id === draft.open)?.title}</h3><pre>{config.exhibits.find(item => item.id === draft.open)?.body}</pre><div className="docfoot">EXHIBIT / CONFIDENTIAL</div></div> : <div className="empty-evidence"><span>SELECT AN EXHIBIT</span><b>Evidence is not<br />self-explanatory.</b><p>Choose carefully. You can inspect four of six.</p></div>}
            <label className="field">YOUR DIAGNOSIS<textarea value={draft.diagnosis} onChange={event => update({ diagnosis: event.target.value })} placeholder="What is the most likely explanation? Cite inspected evidence." /></label>
            <label className="field">YOUR REASONING<textarea value={draft.reasoning} onChange={event => update({ reasoning: event.target.value })} placeholder="Connect the evidence. What supports or weakens your theory?" /></label>
            <label className="field">RECOMMENDED NEXT ACTION<textarea value={draft.nextAction} onChange={event => update({ nextAction: event.target.value })} placeholder="What would you verify or change next?" /></label>
            <button className="cta" disabled={busy || !draft.selected.length || !draft.diagnosis.trim() || !draft.reasoning.trim() || !draft.nextAction.trim()} onClick={askExaminer}>{busy ? "EXAMINER REVIEWING…" : "SUBMIT TRACE TO EXAMINER ↗"}</button>{draft.error && <p className="error" role="alert">{draft.error}</p>}
          </div></div>
      </>}
      {draft.stage === "interrogation" && draft.question && <>
        <p className="eyebrow">TARGETED INTERROGATION / {draft.question.source}</p><h2>DEFEND THE<br /><em>TRACE.</em></h2>
        <div className="trace-panel"><b>INSPECTION TRACE</b><p>OPENED IN ORDER: {trace.inspectionOrder.join(" → ")}</p><p>IGNORED: {trace.ignoredEvidence.map(x => x.title).join(" · ")} · {trace.inspectionsRemaining} REMAINING</p><p>DIAGNOSIS: {draft.diagnosis}</p><p>REASONING: {draft.reasoning}</p><p>STRATEGY: {draft.question.strategyAssessment}</p></div>
        <div className="interrogation-card"><small>ONE QUESTION / BASED ON YOUR EVIDENCE</small><h3>{draft.question.question}</h3><p>{draft.question.rationale}</p><label className="field">YOUR RESPONSE<textarea value={draft.answer} onChange={event => update({ answer: event.target.value })} placeholder="Answer with a specific exhibit, test, or reasoning step." /></label><button className="cta" disabled={busy || !draft.answer.trim()} onClick={submitAnswer}>{busy ? "EXAMINER SCORING…" : "SUBMIT FOR EVALUATION ↗"}</button>{draft.error && <p className="error" role="alert">{draft.error}</p>}</div>
      </>}
      {draft.stage === "verdict" && draft.result && <>
        <p className="eyebrow">EVIDENCE-BASED VERDICT / {draft.result.source}</p><h2>THE<br /><em>FINDING.</em></h2>
        <div className="scoreboard"><div><small>DEMONSTRATED SCORE</small><strong>{Math.round(draft.result.demonstratedScore)}<i>/100</i></strong><span>FROM THIS CASE ONLY</span></div><div className="minus">·</div><div className="diagnosis-note"><label>VERDICT</label><p>{draft.result.verdict}</p><label>TRACE ASSESSED</label><p>{draft.selected.map(id => config.exhibits.find(item => item.id === id)?.title || id).join(" · ")}</p></div></div>
        <div className="finding-grid"><section><h3 className="green">WHAT HELD UP</h3>{draft.result.strengths.map((x, i) => <p className="finding" key={i}>+ {x}</p>)}<h3 className="orange">WHERE THE CASE WEAKENED</h3>{[...draft.result.weakDecisions, ...draft.result.misunderstandings].map((x, i) => <p className="finding" key={i}>! {x}</p>)}</section><section><div className="trace-panel"><b>DIAGNOSIS & REASONING</b><p>{draft.diagnosis}</p><p>{draft.reasoning}</p><p>EXAMINER RESPONSE: {draft.answer}</p><p>STRATEGY: {draft.result.strategyAssessment}</p><p>MISSED EVIDENCE: {draft.result.missedEvidence.map(id => config.exhibits.find(item => item.id === id)?.title || id).join(" · ") || "None"}</p></div></section></div>
        <h3 className="orange">ROLE-SPECIFIC RECONSTRUCTION</h3><div className="weeks">{draft.result.roadmap.slice(0, 3).map((item, index) => <article className="week" key={index}><span>WEEK {String(item.week || index + 1).padStart(2, "0")} / {item.gap}</span><h3>{item.gap}</h3><p><b>EXERCISE</b>{item.exercise}</p><p><b>MEASURABLE COMPLETION</b>{item.criterion}</p></article>)}</div><div className="portfolio"><b>PORTFOLIO PROOF</b><p>{draft.result.portfolioProject || config.portfolioProject}</p></div><button className="cta" onClick={() => update({ stage: "history" })}>FILE THIS CASE ↗</button><button className="career-use role-retry" onClick={retry}>RETRY WITH A FRESH TRACE ↗</button>
      </>}
      {draft.stage === "history" && <>
        <p className="eyebrow">LOCAL ARCHIVE / {config.role.toUpperCase()}</p><h2>THE<br /><em>RECORD.</em></h2>
        {history.length ? <><div className="case-current"><small>LATEST ROLE-CASE SCORE</small><strong>{Math.round(history[0].evaluation.demonstratedScore)}<i>/100</i></strong><span>{new Date(history[0].date).toLocaleString()} · {history[0].evaluation.source}</span></div>{history.length > 1 && <div className="improvement"><b>CHANGE SINCE PREVIOUS ATTEMPT</b><span>{history[0].evaluation.demonstratedScore - history[1].evaluation.demonstratedScore >= 0 ? "+" : ""}{Math.round(history[0].evaluation.demonstratedScore - history[1].evaluation.demonstratedScore)} POINTS</span></div>}<div className="archive">{history.map((attempt, index) => <div key={attempt.id}><span>ATTEMPT {String(history.length - index).padStart(2, "0")}</span><b>{Math.round(attempt.evaluation.demonstratedScore)}/100</b><small>{new Date(attempt.date).toLocaleString()} · {attempt.evaluation.source}</small></div>)}</div></> : <div className="empty-evidence"><b>No completed attempts.</b><p>Completed {config.role} investigations are stored separately on this browser.</p></div>}
        <button className="cta" onClick={retry}>START A FRESH ATTEMPT ↗</button>
      </>}
    </main>
  );
}

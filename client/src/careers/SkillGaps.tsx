import { useState } from "react";
import { CAREER_PROFILES } from "./careerProfiles";
import type { CareerProfile } from "./types";

const PROFILE_KEY = "exhibit-a-student-profile-v1";
const CASE_KEY = "exhibit-a-cases-v1";
type EvidenceProfile = { skills?: string };
type SavedCase = { date?: string; evaluation?: { competencyScores?: Record<string, number> } };
type RoleAttempt = { selected: string[]; date?: string; evaluation?: { demonstratedScore?: number; source?: string; strengths?: string[]; verdict?: string } };
type Status = "DEMONSTRATED" | "CLAIMED / UNVERIFIED" | "NOT YET DEVELOPED";
const ROLE_EVIDENCE: Record<string, { label: string; decisive: string[] }> = {
  "full-stack-developer": { label: "Cross-layer API and client-state diagnosis", decisive: ["frontend-state", "code-change", "network-trace"] },
  "data-analyst": { label: "Gross-to-net revenue reconciliation", decisive: ["source-data", "sql-query", "dashboard-calc", "transform-history"] },
};
const words = (value: string) => value.toLowerCase().normalize("NFKD");
function readJson<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}
function claimSignals(skill: string): string[] {
  const dictionary: Record<string, string[]> = {
    python: ["python", "pandas", "numpy"], sql: ["sql", "postgres", "mysql", "bigquery"],
    statistics: ["statistics", "probability", "hypothesis", "regression"],
    "machine learning": ["machine learning", "scikit", "xgboost", "classification", "model training"],
    evaluation: ["evaluation", "validation", "cross-validation", "metrics", "auc"],
    data: ["data cleaning", "data analysis", "data visualization", "pandas", "spreadsheet"],
    javascript: ["javascript", "typescript", "react", "node.js"], html: ["html", "css", "frontend", "front-end"],
    backend: ["backend", "back-end", "api", "express", "fastapi"],
    security: ["cybersecurity", "security", "siem", "kql", "splunk", "wireshark"],
    cloud: ["cloud", "aws", "azure", "gcp", "terraform", "kubernetes", "docker"],
    design: ["figma", "ux", "ui", "user research", "prototyping", "accessibility"],
    communication: ["communication", "presentation", "stakeholder", "writing"],
  };
  const candidates = Object.entries(dictionary).filter(([key]) => words(skill).includes(key)).flatMap(([, aliases]) => aliases);
  const tokens = words(skill).match(/[a-z0-9+#.-]{4,}/g) || [];
  candidates.push(...tokens.filter(x => !["with", "from", "into", "using", "common", "basic", "appropriate", "including", "where", "when", "through", "their", "such", "plus"].includes(x)));
  return [...new Set(candidates)];
}
function evidenceKey(profile: CareerProfile, skill: string): string | undefined {
  if (profile.id !== "ml-engineer") return undefined;
  const s = words(skill);
  if (/evaluation|validation|generalization|metric|calibration|cross-validation/.test(s)) return "Model evaluation";
  if (/data|feature|missing|categorical|sql|pandas|numpy/.test(s)) return "Data investigation";
  if (/supervised|regression|classification|overfitting|regularization|learning/.test(s)) return "ML fundamentals";
  if (/problem-solving|problem solving/.test(s)) return "Problem-solving";
  if (/reasoning|technical/.test(s)) return "Technical reasoning";
  return undefined;
}
function getStatus(profile: CareerProfile, skill: string, claims: string, scores: Record<string, number>): { status: Status; score?: number; evidence?: string } {
  const key = evidenceKey(profile, skill);
  const score = key ? scores[key] : undefined;
  if (typeof score === "number" && score >= 60) return { status: "DEMONSTRATED", score, evidence: "ML Engineer case evaluation" };
  const claimed = claimSignals(skill).some(term => claims.includes(words(term)));
  return claimed
    ? { status: "CLAIMED / UNVERIFIED", score, evidence: score !== undefined ? "ML case attempted; demonstrated threshold not met" : "Student-entered profile only" }
    : { status: "NOT YET DEVELOPED", score, evidence: score !== undefined ? "ML case attempted; evidence does not meet demonstrated threshold" : "Not listed in student profile" };
}

export default function SkillGaps() {
  const [careerId, setCareerId] = useState(CAREER_PROFILES[0].id);
  const profile = CAREER_PROFILES.find(item => item.id === careerId) || CAREER_PROFILES[0];
  const student = readJson<EvidenceProfile>(PROFILE_KEY, {});
  const claims = words(student.skills || "");
  const savedCases = readJson<SavedCase[]>(CASE_KEY, []);
  const latest = savedCases[0];
  const scores = latest?.evaluation?.competencyScores || {};
  const mlCasePresent = Boolean(latest && Object.keys(scores).length);
  const roleAttempt = readJson<RoleAttempt[]>(`exhibit-a-role-case-history-v1:${profile.id}`, [])[0];
  const caseCompetency = ROLE_EVIDENCE[profile.id];
  const roleScore = roleAttempt?.evaluation?.demonstratedScore;
  const roleDemonstrated = Boolean(caseCompetency && typeof roleScore === "number" && roleScore >= 60 && caseCompetency.decisive.every(id => roleAttempt?.selected.includes(id)));

  return (
    <main className="page career-page">
      <p className="eyebrow">SKILL GAPS / EVIDENCE STATUS</p>
      <h2>CLAIM IS NOT<br /><em>PROOF.</em></h2>
      <p className="disclaimer">Self-reported skills stay unverified until a relevant assessment supplies evidence. Missing profile details are shown as not yet developed in this record—not as a claim that you cannot do the work. An investigation can demonstrate only the narrow competency it actually tests.</p>
      <div className="gap-toolbar">
        <label>CAREER PATH<select value={careerId} onChange={event => setCareerId(event.target.value)}>{CAREER_PROFILES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="gap-legend"><span className="status demonstrated">DEMONSTRATED</span><span className="status claimed">CLAIMED / UNVERIFIED</span><span className="status undeveloped">NOT YET DEVELOPED</span></div>
      </div>
      <div className="gap-case-note">{profile.id === "ml-engineer" && mlCasePresent ? `LATEST ML CASE EVIDENCE · ${new Date(latest.date || Date.now()).toLocaleDateString()} · SCORES BELOW 60 REMAIN UNVERIFIED` : profile.id === "ml-engineer" ? "NO COMPLETED ML INVESTIGATION ON THIS DEVICE" : roleAttempt ? "LATEST ROLE-SPECIFIC CASE IS SHOWN BELOW; IT IS NOT APPLIED TO UNRELATED COMPETENCIES" : caseCompetency ? "NO COMPLETED ROLE-SPECIFIC CASE ON THIS DEVICE" : "NO INVESTIGATION CASE FOR THIS ROLE YET — ML RESULTS ARE NOT APPLIED TO THIS ROLE"}</div>
      {caseCompetency && <article className="role-evidence-card"><div><b>CASE-LINKED COMPETENCY / NARROW SCOPE</b><h3>{caseCompetency.label}</h3><p>{roleAttempt?.evaluation?.verdict || "Complete the role investigation to collect evidence for this competency."}</p></div><div><span className={`status ${roleDemonstrated ? "demonstrated" : roleAttempt ? "claimed" : "undeveloped"}`}>{roleDemonstrated ? "DEMONSTRATED" : roleAttempt ? "CLAIMED / UNVERIFIED" : "NOT YET DEVELOPED"}</span>{typeof roleScore === "number" && <small>CASE RUBRIC {Math.round(roleScore)}/100</small>}</div></article>}
      <section className="gap-matrix" aria-label={`${profile.name} competency evidence`}>
        {profile.technicalSkills.map((skill, index) => {
          const result = getStatus(profile, skill, claims, scores);
          return <article className="gap-row" key={`${profile.id}-${index}`}>
            <span className="gap-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="gap-detail"><h3>{skill}</h3><small>{result.evidence}</small></div>
            <div className="gap-state"><span className={`status ${result.status === "DEMONSTRATED" ? "demonstrated" : result.status === "CLAIMED / UNVERIFIED" ? "claimed" : "undeveloped"}`}>{result.status}</span>{typeof result.score === "number" && <small>CASE RUBRIC {Math.round(result.score)}/100</small>}</div>
          </article>;
        })}
      </section>
      <p className="privacy-note">Student profile and case history are read from this browser's existing local storage. ML evidence is not applied to unrelated roles; added case evidence is limited to the directly tested competency shown above.</p>
    </main>
  );
}

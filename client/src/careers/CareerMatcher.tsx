import { useEffect, useState } from "react";
import type { CareerMatch, CareerProfile, StudentProfile } from "./types";

const PROFILE_KEY = "exhibit-a-student-profile-v1";
const MATCH_KEY = "exhibit-a-career-match-v1";
const emptyProfile: StudentProfile = {
  education: "",
  currentYear: "",
  skills: "",
  interests: "",
  preferredWork: "",
  experienceLevel: "",
  aspirations: "",
  weeklyHours: 5,
  targetStatus: "undecided",
  targetCareerId: "",
};
function readLocal<T,>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? { ...fallback as object, ...JSON.parse(value) } as T : fallback;
  } catch {
    return fallback;
  }
}
type Props = {
  profiles: CareerProfile[];
  targetCareerId?: string;
  onExplore: (careerId: string) => void;
};

export default function CareerMatcher({ profiles, targetCareerId, onExplore }: Props) {
  const [profile, setProfile] = useState<StudentProfile>(() => readLocal(PROFILE_KEY, emptyProfile));
  const [match, setMatch] = useState<CareerMatch | null>(() => {
    try {
      const saved = localStorage.getItem(MATCH_KEY);
      return saved ? JSON.parse(saved) as CareerMatch : null;
    } catch {
      return null;
    }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!targetCareerId) return;
    setProfile(current => ({ ...current, targetStatus: "known", targetCareerId }));
  }, [targetCareerId]);
  useEffect(() => {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* storage may be disabled */ }
  }, [profile]);

  function update<K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) {
    setProfile(current => ({ ...current, [key]: value }));
  }
  async function getRecommendations(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!profile.education.trim() || !profile.currentYear.trim() || !profile.skills.trim() ||
        !profile.interests.trim() || !profile.preferredWork.trim() || !profile.experienceLevel.trim() ||
        !profile.aspirations.trim() || profile.weeklyHours < 1 || profile.weeklyHours > 80 ||
        (profile.targetStatus === "known" && !profiles.some(item => item.id === profile.targetCareerId))) {
      setError("Complete each field and choose a valid target career, or select undecided.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/career-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          careers: profiles.map(({ id, name, overview, technicalSkills, prerequisites }) =>
            ({ id, name, overview, technicalSkills, prerequisites })),
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Career matching is unavailable.");
      const ids = new Set<string>();
      const valid = Array.isArray(data.recommendations) && data.recommendations.length === 3 &&
        data.recommendations.every((item: any) => {
          const validItem = typeof item?.careerId === "string" && profiles.some(role => role.id === item.careerId) &&
            !ids.has(item.careerId) && typeof item.matchExplanation === "string" && item.matchExplanation.trim() &&
            Array.isArray(item.strengths) && item.strengths.every((x: unknown) => typeof x === "string") &&
            Array.isArray(item.skillsToDevelop) && item.skillsToDevelop.every((x: unknown) => typeof x === "string") &&
            typeof item.introductoryExercise === "string" && typeof item.nextStep === "string";
          if (validItem) ids.add(item.careerId);
          return validItem;
        });
      if (!valid) throw new Error("The matcher returned an incomplete result. Please try again.");
      const result: CareerMatch = { recommendations: data.recommendations, source: String(data.source || "MANUS AI") };
      setMatch(result);
      try { localStorage.setItem(MATCH_KEY, JSON.stringify(result)); } catch { /* storage may be disabled */ }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Matcher unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page career-page">
      <p className="eyebrow">CAREER MATCHER / EXPLORATORY GUIDANCE</p>
      <h2>START WITH<br /><em>YOUR CONTEXT.</em></h2>
      <p className="disclaimer">These recommendations are exploratory prompts for investigation, not a validated aptitude test or a prediction of job success. No match percentages are used.</p>
      <div className="matcher-layout">
        <form className="matcher-form" onSubmit={getRecommendations}>
          <label className="matcher-field">EDUCATIONAL BACKGROUND
            <input required maxLength={240} value={profile.education} onChange={e => update("education", e.target.value)} placeholder="e.g. BSc Computer Science, self-taught, bootcamp" />
          </label>
          <label className="matcher-field">CURRENT YEAR / STUDY STAGE
            <input required maxLength={120} value={profile.currentYear} onChange={e => update("currentYear", e.target.value)} placeholder="e.g. Year 2, recent graduate, career changer" />
          </label>
          <label className="matcher-field">CURRENT EXPERIENCE LEVEL
            <select required value={profile.experienceLevel} onChange={e => update("experienceLevel", e.target.value)}>
              <option value="">Choose a level</option><option>New to technology</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Working professional</option>
            </select>
          </label>
          <label className="matcher-field">EXISTING SKILLS
            <textarea required maxLength={1500} value={profile.skills} onChange={e => update("skills", e.target.value)} placeholder="List languages, tools, coursework or practical skills." />
          </label>
          <label className="matcher-field">INTERESTS
            <textarea required maxLength={1000} value={profile.interests} onChange={e => update("interests", e.target.value)} placeholder="What topics or problems keep your attention?" />
          </label>
          <label className="matcher-field">PREFERRED TYPE OF WORK
            <textarea required maxLength={1000} value={profile.preferredWork} onChange={e => update("preferredWork", e.target.value)} placeholder="e.g. building interfaces, analyzing evidence, securing systems, collaborating with users" />
          </label>
          <label className="matcher-field">CAREER ASPIRATIONS
            <textarea required maxLength={1200} value={profile.aspirations} onChange={e => update("aspirations", e.target.value)} placeholder="What would you like your work and growth to look like?" />
          </label>
          <label className="matcher-field">STUDY HOURS PER WEEK
            <input required type="number" min={1} max={80} value={profile.weeklyHours} onChange={e => update("weeklyHours", Number(e.target.value))} />
          </label>
          <fieldset className="matcher-field target-choice">
            <legend>DO YOU HAVE A TARGET CAREER?</legend>
            <label><input type="radio" name="target" checked={profile.targetStatus === "known"} onChange={() => update("targetStatus", "known")} /> Yes, I have one</label>
            <label><input type="radio" name="target" checked={profile.targetStatus === "undecided"} onChange={() => { update("targetStatus", "undecided"); update("targetCareerId", ""); }} /> I'm undecided</label>
            {profile.targetStatus === "known" && <select aria-label="Target career" value={profile.targetCareerId} onChange={e => update("targetCareerId", e.target.value)}><option value="">Choose target career</option>{profiles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select>}
          </fieldset>
          <button className="cta" type="submit" disabled={busy}>{busy ? "MAPPING YOUR CONTEXT…" : "FIND THREE PATHS TO EXPLORE ↗"}</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
        <section className="match-results" aria-live="polite">
          <div className="subhead">THREE PATHS / NOT A SCORE</div>
          {match ? <>
            <p className="match-source">{match.source}</p>
            {match.recommendations.map((item, i) => {
              const career = profiles.find(role => role.id === item.careerId);
              if (!career) return null;
              return <article className="recommendation" key={item.careerId}>
                <span className="num">PATH 0{i + 1}</span>
                <h3>{career.name}</h3>
                <p>{item.matchExplanation}</p>
                <b>STRENGTHS TO BUILD ON</b><ul>{item.strengths.map((x, j) => <li key={j}>{x}</li>)}</ul>
                <b>SKILLS TO DEVELOP</b><ul>{item.skillsToDevelop.map((x, j) => <li key={j}>{x}</li>)}</ul>
                <p><b>INTRODUCTORY EXERCISE</b><br />{item.introductoryExercise}</p>
                <p><b>NEXT STEP</b><br />{item.nextStep}</p>
                <button className="career-use" type="button" onClick={() => onExplore(career.id)}>OPEN ROLE PROFILE ↗</button>
              </article>;
            })}
          </> : <div className="empty-evidence"><b>No path is pre-assigned.</b><p>Share your context to get three grounded starting points. Your profile remains in this browser.</p></div>}
        </section>
      </div>
    </main>
  );
}

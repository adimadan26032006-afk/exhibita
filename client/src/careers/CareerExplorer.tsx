import { useState } from "react";
import type { CareerProfile } from "./types";

type Props = {
  profiles: CareerProfile[];
  onUseCareer: (careerId: string) => void;
};

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="career-block">
      <h3>{title}</h3>
      <ul>
        {items.map((item, i) => (
          <li key={`${title}-${i}`}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function CareerExplorer({ profiles, onUseCareer }: Props) {
  const [selectedId, setSelectedId] = useState(profiles[0]?.id || "");
  const profile = profiles.find(item => item.id === selectedId) || profiles[0];

  if (!profile) return <main className="page"><p>No career profiles are available.</p></main>;

  return (
    <main className="page career-page">
      <p className="eyebrow">CAREER EXPLORER / TEN PATHS</p>
      <h2>
        FIND THE WORK
        <br />
        <em>BEHIND THE TITLE.</em>
      </h2>
      <p className="disclaimer">
        Compare the work, skills, tools and evidence each path actually asks for.
        Profiles describe common practice, not a promise of a particular job.
      </p>
      <div className="career-explorer-layout">
        <nav className="career-list" aria-label="Technology careers">
          {profiles.map((item, i) => (
            <button
              key={item.id}
              className={item.id === profile.id ? "career-choice active" : "career-choice"}
              aria-pressed={item.id === profile.id}
              onClick={() => setSelectedId(item.id)}
            >
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span>{item.name}</span>
              <span className="arrow">↗</span>
            </button>
          ))}
        </nav>
        <article className="career-profile">
          <div className="career-profile-head">
            <div>
              <p className="eyebrow">ROLE PROFILE / {profile.id.toUpperCase()}</p>
              <h3>{profile.name}</h3>
            </div>
            <button className="career-use" onClick={() => onUseCareer(profile.id)}>
              USE AS MY TARGET ↗
            </button>
          </div>
          <p className="career-overview">{profile.overview}</p>
          <div className="career-columns">
            <ListBlock title="WHAT THE WORK INVOLVES" items={profile.responsibilities} />
            <ListBlock title="TECHNICAL SKILLS" items={profile.technicalSkills} />
            <ListBlock title="WORKING WITH PEOPLE" items={profile.peopleSkills} />
            <ListBlock title="COMMON TOOLS" items={profile.tools} />
            <ListBlock title="PREREQUISITE KNOWLEDGE" items={profile.prerequisites} />
          </div>
          <section className="career-block career-levels">
            <h3>COMPETENCY PROGRESSION</h3>
            <div className="career-level-grid">
              {([
                ["BEGINNER", profile.levels.beginner],
                ["INTERMEDIATE", profile.levels.intermediate],
                ["ADVANCED", profile.levels.advanced],
              ] as const).map(([level, items]) => (
                <div className="career-level" key={level}>
                  <b>{level}</b>
                  <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
          <section className="career-block">
            <h3>EXAMPLE REAL-WORLD PROJECTS</h3>
            <div className="career-project-examples">
              {profile.projects.map(project => (
                <article key={project.title}>
                  <b>{project.title}</b>
                  <p>{project.problem}</p>
                  <small>STACK: {project.stack.join(" · ")}</small>
                  <small>PORTFOLIO PROOF: {project.portfolioProof}</small>
                </article>
              ))}
            </div>
          </section>
          <div className="career-columns">
            <ListBlock title="TYPICAL INTERVIEW TOPICS" items={profile.interviewTopics} />
            <ListBlock title="RELATED CAREER PATHS" items={profile.adjacentRoles} />
          </div>
          <section className="career-block career-resources">
            <h3>SUGGESTED LEARNING RESOURCES</h3>
            {profile.resources.map(resource => (
              <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer">
                <b>{resource.title} ↗</b>
                <span>{resource.why}</span>
              </a>
            ))}
          </section>
        </article>
      </div>
    </main>
  );
}

# EXHIBIT A — Implementation plan

Extend the existing React/TypeScript, Express and Vite app in four checkpointed phases. Preserve the current ML Engineer case, its trace, two-stage Manus AI examiner, four-exhibit limit, localStorage history and visual identity. Phase A adds a structured ten-role career catalogue and student matcher; Phase B adds explicit role competency evidence; Phase C generalizes the current investigation flow for two additional, genuinely different cases; Phase D adds role-specific projects, adaptive learning and opportunity preparation. Use the existing Manus built-in LLM helper for recommendations and assessment, validate model output, and clearly label deterministic fallback results. Persist student profile, goals, milestones and projects locally; keep the existing ML case history readable and never conflate one case with unrelated competencies. No authentication, database, paid service, external provider key or unnecessary dependency is required.

## Design

Reuse the established brutalist-editorial dossier. Principles: high-contrast restraint, evidence-first content, strong typographic hierarchy, functional controls. Palette: obsidian #090B09, warm paper #F4F2E9, acid lime #B8FF35, signal orange #FF713D, concrete #777777. Keep the app's asymmetric, ruled-panel layout and collapse columns at mobile widths. Retain numbered exhibit stamps, monospaced audit labels and visible evidence states. Interactions stay direct and stateful; avoid decorative motion. Use Anton/Archivo Black-like heavy headlines, Space Grotesk body and JetBrains Mono technical labels. Brand: evidence-first career discovery and readiness for technology learners; investigative, candid, practical. Voice: “Your resume makes claims. Let's examine the evidence.” / “Potential is cheap. Proof isn't.” Keep the existing EXHIBIT[A]. wordmark and acid lime signature color.

## Implementation by phase

**Phase A — explorer and matcher.** Add a structured, sourced profile for each specified role: actual work, responsibilities, technical and people skills, tools, prerequisites, three competency levels, example projects, interview topics, resources and adjacent roles. Present profiles through a reusable explorer rather than superficial cards. Add an onboarding form for education, year/experience level, skills, interests, preferred work, aspirations, weekly study hours and target-career status. Persist the profile and recommendations in versioned localStorage. A bounded `/api/career-match` call uses the existing Manus LLM integration and returns three unique role recommendations with explanation, strengths, missing skills, a practical exercise and next step—never a scientific percentage. Validate inputs, role IDs and response structure; label any deterministic fallback.

**Phase B — skill gaps.** Build each role's competency matrix from the catalogue. Distinguish DEMONSTRATED from CLAIMED / UNVERIFIED and NOT YET DEVELOPED; only mark a skill demonstrated when a relevant investigation result supplies evidence. Keep untested or unrelated capabilities explicitly unverified. Reuse Phase 2 ML attempt data for ML-relevant competencies.

**Phase C — investigation arena.** Preserve the original ML case content and interaction behavior. Generalize the exhibit/trace/evaluation configuration enough to add a distinct Full Stack Developer case about inconsistent production API data and a Data Analyst case about conflicting revenue totals. Each new case has six coherent exhibits of the requested evidence types, a four-inspection limit, written diagnosis/reasoning, one trace-grounded interrogation, answer-aware Manus AI evaluation, cited verdict and role-specific roadmap. Persist each role's attempts separately so retries do not overwrite other cases.

**Phase D — development tools.** Add beginner/intermediate/advanced projects for each career with problem, skills, stack, deliverables, difficulty and portfolio proof. Create adjustable roadmaps using goal, skills, demonstrated evidence, gaps, available weekly hours and target timeline; each item contains objective, activity, resource, time, criterion and gap addressed. Add progress milestones, completion state, project records, investigation attempts, interview topics/questions/practice, resume and portfolio advice, and preparation milestones. Provide the requested navigation areas as they become real rather than linking to placeholder screens.

## Structure

- `client/src/pages/Home.tsx`: preserve the existing ML investigation flow and add the top-level career navigation without unmounting in-progress investigations.
- `client/src/careers/careerProfiles.ts`: typed, sourced catalogue for the ten specified paths and later project/competency data.
- `client/src/careers/CareerExplorer.tsx`: accessible role list and detailed profile view.
- `client/src/careers/CareerMatcher.tsx`: onboarding, local profile persistence, AI recommendations and labeled fallback display.
- `client/src/careers/SkillGaps.tsx`, `ProjectLab.tsx`, `Roadmap.tsx` and `OpportunityPrep.tsx`: phase-specific reusable screens and local progress.
- `client/src/exhibit.css`: extend existing brand rules and responsive layouts; avoid dependencies.
- `server/_core/index.ts`: bounded, validated Manus AI career matching and reuse of existing investigation routes.
- `client/public/manus-routes.json`: keep the single-page route manifest accurate.

Student records remain on-device in namespaced/versioned localStorage keys. Keep all navigation within `/` unless later routing needs justify a route addition. After each phase, verify the preserved ML journey plus the new phase and push a canonical `main` checkpoint; do not publish unless asked.

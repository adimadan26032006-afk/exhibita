# EXHIBIT A.
### Potential is cheap. Proof isn't.

**An AI-powered technology career readiness platform.**

[Live Demo](https://exhibita-4rfxytcq.manus.space) · [GitHub Repository](https://github.com/adimadan26032006-afk/exhibita)

---
## Demo Video

[Watch EXHIBIT A — Product Walkthrough](https://youtu.be/36u6kliU6-o)

## Overview

Choosing a technology career is easy. Knowing whether you're actually prepared for it is harder.

Students often assess their abilities through self-reported skills, course completion and theoretical knowledge. But these indicators don't always reflect their ability to solve real-world problems.

**EXHIBIT A.** aims to bridge that gap.

It is an AI-powered career readiness platform that helps students explore technology careers, understand the competencies required, identify skill gaps and evaluate their practical problem-solving abilities.

The central idea is simple:

**Don't just claim your skills. Demonstrate them.**

## The Problem

Students frequently struggle with three questions:

- Which technology career is right for me?
- What skills am I missing for my desired career?
- Can I actually demonstrate the abilities that employers expect?

Traditional career guidance often focuses on job descriptions and learning resources without adequately evaluating practical competence.

EXHIBIT A. approaches career readiness as something that should be explored, assessed and demonstrated.

## Key Features

### 1. Career Explorer
Explore technology career paths and understand the skills, competencies and expectations associated with different roles.

### 2. Career Matcher
Discover potential career directions based on your interests, skills and profile.

### 3. Skill Gap Analysis
Identify the difference between your current capabilities and the competencies expected for your target career.

### 4. Investigation Arena
An interactive, evidence-based assessment experience where students investigate realistic technical scenarios instead of simply answering generic questions.

Students can:
- Inspect technical evidence.
- Form and submit diagnoses.
- Explain their reasoning.
- Respond to AI-generated follow-up questions.
- Receive evaluations based on demonstrated reasoning.

### 5. AI Examiner
An AI-powered examiner evaluates student responses, challenges incomplete reasoning and generates contextual follow-up questions.

### 6. Evidence-Based Findings
Receive competency-level evaluations, identify weaknesses and understand which abilities have and have not yet been demonstrated.

## Inside the Investigation Arena

The current release includes one fully functional investigation for the **ML Engineer** career path.

### Case 001 — The Generalization Gap

Students investigate a machine learning model reporting:

- 98% training accuracy
- 62% test accuracy

The objective is to identify the likely cause of poor generalization by inspecting technical evidence, including training/test metrics, data-splitting logic, feature pipelines and model configuration.

The investigation follows a structured process:

1. **Inspect:** Examine the available evidence.
2. **Diagnose:** Identify the likely technical issue.
3. **Interrogate:** Respond to an AI-generated follow-up question.
4. **Evaluate:** Receive an evidence-based assessment of the reasoning.
5. **Review:** Examine findings, competency scores and areas requiring improvement.

The examiner evaluates not just the initial answer, but also how students respond when their reasoning is challenged.

### Current Scope and Future Direction

Due to the limited hackathon development timeline, the Investigation Arena currently has one complete, playable ML Engineer investigation.

We deliberately prioritized depth over breadth: one fully implemented investigation with evidence inspection, AI interrogation, evaluation and competency-based feedback rather than multiple incomplete career-specific assessments.

**Future direction:** Extend the Investigation Arena across the other technology career paths supported by EXHIBIT A, with dedicated scenarios, technical evidence, challenges and AI examiner evaluations for each career.

Our long-term vision is to make practical, evidence-based investigation a core part of technology career readiness.

## Technology Stack

The project uses the following technologies:

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express
- **API Layer:** tRPC
- **Database / ORM:** Drizzle ORM
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI
- **Package Management:** pnpm

## Getting Started

### Prerequisites

- Node.js 22 or compatible version
- pnpm
- Required database and environment configuration

### Installation

Clone the repository:

```bash
git clone https://github.com/adimadan26032006-afk/exhibita.git
cd exhibita
```

Install dependencies:

```bash
pnpm install
```

Configure the required environment variables and database connection according to the project configuration.

### Run in Development

```bash
pnpm dev
```

### Build for Production

```bash
pnpm build
```

### Run Production Build

```bash
pnpm start
```

*Note: Additional environment configuration may be required depending on the services being run.*

## Demo

**Live Application:** https://exhibita-4rfxytcq.manus.space

**Product Walkthrough:** Demo recording to be added.

The walkthrough will demonstrate career discovery, skill assessment and the complete ML Engineer Investigation Arena workflow.

## Project Status

EXHIBIT A. is a hackathon MVP focused on making technology career readiness more practical, measurable and evidence-based.

The current implementation prioritizes a working career exploration experience and a complete AI-powered investigation workflow.

Future development will expand career-specific investigations and assessment capabilities.

---

## Our Philosophy

**Potential is cheap. Proof isn't.**

EXHIBIT A.

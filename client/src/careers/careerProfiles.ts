import type { CareerProfile } from "./types";

// Sourced learning links and role distinctions came from the completed ten-role
// research workflow. Competencies are illustrative progression markers, not credentials.
export const CAREER_PROFILES: CareerProfile[] = [
  {
    id: "ml-engineer", name: "ML Engineer",
    overview: "Turns data and model prototypes into reliable software: repeatable training and evaluation, model integration, inference services, and production quality. The role bridges model development and engineering; MLOps and data science overlap but have distinct centers of gravity.",
    responsibilities: ["Frame prediction tasks, objectives and metrics with domain partners.", "Prepare data; build leakage-aware preprocessing, training and evaluation pipelines.", "Package models into tested batch or API inference; integrate with application and data systems.", "Version artifacts, monitor service/model behavior, investigate drift and failures, and document release or rollback decisions."],
    technicalSkills: ["Python, SQL, pandas/NumPy and data-quality checks.", "Supervised learning, baselines, validation, leakage prevention, metrics, calibration and error analysis.", "Pipelines, tests, Git, APIs, containers, experiment tracking, deployment and monitoring.", "PyTorch/deep learning when appropriate; privacy, fairness and limitations analysis."],
    peopleSkills: ["Translate business needs to measurable tasks; explain model trade-offs and limitations.", "Coordinate interfaces and handoffs across data, product, software and platform teams.", "Use evidence-based skepticism, reproducible documentation and pragmatic judgment."],
    tools: ["Python, Jupyter, pandas, scikit-learn, PyTorch, SQL", "Git, pytest, FastAPI, Docker, MLflow, CI, cloud storage/serving and monitoring"],
    prerequisites: ["Basic Python, command line, Git and tabular SQL.", "Algebra, vectors, probability/statistics, model fitting, train/test separation and evaluation basics."],
    levels: { beginner: ["Inspect/validate data; train a baseline and explain split and metric.", "Use a preprocessing pipeline, spot leakage, write basic tests and document errors."], intermediate: ["Build repeatable training/evaluation and artifact workflows.", "Package tested inference; track experiments, measure service/model quality and explain trade-offs."], advanced: ["Design scalable training/serving and controlled release/rollback systems.", "Diagnose drift, subgroup errors, latency/cost; define monitoring, retraining and governance criteria."] },
    projects: [
      { title: "Reproducible tabular risk-scoring service", problem: "Predict a defined outcome from a licensed public dataset, showing the full path from checks and baseline to inference service.", stack: ["Python", "pandas", "scikit-learn", "FastAPI", "pytest", "Docker"], portfolioProof: "Repository with data provenance, leakage checks, baseline comparison, task-appropriate metrics, API examples, tests, run instructions and limitations." },
      { title: "Image model under distribution shift", problem: "Train/evaluate a manageable public image classifier and examine changed-input performance.", stack: ["Python", "PyTorch", "torchvision", "pytest"], portfolioProof: "Reproducible benchmark, error gallery, latency, shifted-input experiment and evidence-based alert/rollback proposal." }
    ],
    interviewTopics: ["Split design, leakage, imbalance, metrics, calibration and generalization.", "Feature pipelines, model comparison, error analysis and reproducibility.", "Serving/API design, monitoring, drift, rollout and cross-team ownership."],
    resources: [
      { title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course", why: "Free practical ML, evaluation, data and production modules with exercises." },
      { title: "scikit-learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html", why: "Primary guide to pipelines, preprocessing, model selection, evaluation and common pitfalls." },
      { title: "PyTorch Learn the Basics", url: "https://docs.pytorch.org/tutorials/beginner/basics/intro.html", why: "Official data, tensor, model training and save/load workflow." },
      { title: "AWS ML roles and responsibilities", url: "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/mlops02-bp01.html", why: "Distinguishes ML engineering, data science and MLOps responsibilities." }
    ],
    adjacentRoles: ["Data Scientist — statistics, experimentation and insight.", "Data Engineer — data ingestion, transformation and availability.", "MLOps Engineer — shared automation and platform infrastructure.", "Backend Engineer — general application services and systems."]
  },
  {
    id: "ai-engineer", name: "AI Engineer",
    overview: "Applies conventional ML and pretrained/foundation models to product features, owning data preparation, model/API selection, evaluation, application integration, deployment and monitoring. The mix of predictive ML and generative AI varies by team; the role is not simply prompt writing.",
    responsibilities: ["Convert product requests into measurable AI tasks and constraints.", "Prepare data and choose rules, ML, pretrained models, fine-tuning or retrieval based on evidence.", "Integrate, test, version, deploy and monitor inference; address quality, privacy, latency, cost and safety.", "Communicate limitations and operational risks with product, security and engineering partners."],
    technicalSkills: ["Python, SQL, APIs, testing and data handling.", "ML evaluation, splits, metrics, errors; deep-learning foundations and transfer learning.", "For generative AI: prompts/context, embeddings, retrieval/RAG, structured outputs and grounded evaluation.", "Versioning, serving, monitoring, privacy, bias and security basics."],
    peopleSkills: ["Clarify acceptance criteria and explain uncertainty.", "Choose simpler alternatives when appropriate; document experiments.", "Collaborate across product, data, platform, security and privacy."],
    tools: ["Python, scikit-learn, PyTorch, Hugging Face, SQL", "FastAPI, Docker, Git, tests, MLflow and vector index (when needed)"],
    prerequisites: ["Python, SQL, HTTP/JSON and basic software testing/Git.", "Foundational statistics, vectors/dot products, model splits/metrics and optimization intuition."],
    levels: { beginner: ["Build and evaluate a baseline classifier/API with validated inputs.", "Use a pretrained model on defined examples and describe privacy/bias risks."], intermediate: ["Build reproducible model workflows and benchmark adaptation against baselines.", "Create an evaluated, source-grounded retrieval prototype with tests and fallback."], advanced: ["Design scalable, monitored AI inference with quality, safety and cost controls.", "Lead evidence-based choices among custom models, hosted models, retrieval and simpler systems."] },
    projects: [
      { title: "Support-ticket triage API", problem: "Classify support tickets and provide a confidence-aware fallback for uncertain cases.", stack: ["Python", "pandas", "scikit-learn", "FastAPI", "pytest"], portfolioProof: "Licensed data, split rationale, baseline and model comparison, per-class metrics, API tests, Docker demo and limitations." },
      { title: "Source-grounded knowledge assistant", problem: "Answer from a small licensed document set with citations and abstention when sources do not support an answer.", stack: ["Python", "Transformers", "sentence-transformers", "FAISS/pgvector", "FastAPI"], portfolioProof: "Retrieval benchmark, grounding checks, failure/abstention examples, latency, configuration, demo and privacy notes." }
    ],
    interviewTopics: ["Select models/metrics and prevent leakage; analyze errors and uncertainty.", "RAG components, retrieval evaluation, grounded responses and abstention.", "API reliability, privacy/security, inference cost/latency and monitoring."],
    resources: [
      { title: "Google Cloud ML Engineer role and guide", url: "https://cloud.google.com/learn/certification/machine-learning-engineer", why: "Documented role scope across ML, data platforms, deployment, monitoring and collaboration." },
      { title: "Hugging Face LLM Course", url: "https://huggingface.co/learn/llm-course/en/chapter1/2", why: "Free practical introduction to Transformers and language-model workflows." },
      { title: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework", why: "Official framework for trustworthiness and AI risk practices." }
    ],
    adjacentRoles: ["ML Engineer — production software and model-serving systems.", "Data Scientist — analytical framing and statistical experimentation.", "Data Engineer — reliable data platforms.", "MLOps/Platform Engineer — shared deployment automation and infrastructure."]
  },
  {
    id: "data-scientist", name: "Data Scientist",
    overview: "Frames ambiguous questions as measurable analytical problems, prepares data, applies statistics and machine learning, and translates evidence into decisions. The role blends analysis, modeling and communication; it is neither only dashboard reporting nor automatically production engineering.",
    responsibilities: ["Clarify outcomes, measures and whether available data can answer the question.", "Clean/join data, explore patterns, design statistical analyses or experiments, and validate models.", "Communicate findings, uncertainty, caveats and recommendations; collaborate with domain and technical teams."],
    technicalSkills: ["SQL, Python (pandas, NumPy, scikit-learn) or R.", "Probability, inference, experiment design, regression/classification and causal reasoning limits.", "Exploratory analysis, leakage-aware validation, metric choice, visualization and reproducibility."],
    peopleSkills: ["Frame stakeholder questions and explain uncertainty plainly.", "Question data quality, bias and alternative explanations.", "Write actionable findings and collaborate across domain and engineering teams."],
    tools: ["Python/Jupyter, pandas, NumPy, scikit-learn, SQL", "R/RStudio, Matplotlib/Seaborn, Tableau/Power BI and Git"],
    prerequisites: ["Algebra, basic probability/statistics and interest in a domain.", "Introductory programming/debugging and relational tables/SQL."],
    levels: { beginner: ["Clean and summarize data; write basic SQL joins/aggregations.", "Fit a baseline model and explain a suitable holdout metric."], intermediate: ["Build reproducible pipelines; select validation and metrics for the task.", "Diagnose missingness, imbalance, leakage, overfit and subgroup errors."], advanced: ["Design robust observational/experimental analyses and communicate uncertainty.", "Assess calibration, robustness, fairness and deployment handoffs."] },
    projects: [
      { title: "Subscription churn analysis", problem: "Identify behaviors associated with churn and estimate risk to prioritize retention outreach.", stack: ["Python", "pandas", "SQL", "scikit-learn", "Jupyter"], portfolioProof: "Source, leakage-aware comparison, metric rationale, subgroup/error analysis, limitations and a one-page recommendation." },
      { title: "Bike-share demand forecast", problem: "Forecast hourly demand using historical trips, calendar and weather data.", stack: ["Python", "pandas", "SQL", "scikit-learn"], portfolioProof: "Time-based validation, seasonal-naive benchmark, forecast error plots, reproducible code and operational caveats." }
    ],
    interviewTopics: ["Question framing, SQL, data quality and analysis plan.", "Statistical inference, A/B testing, causal limits and uncertainty.", "Model splits, leakage, metrics, error analysis and communication."],
    resources: [
      { title: "O*NET Data Scientists", url: "https://www.onetonline.org/link/summary/15-2051.00", why: "Occupational tasks, work activities, knowledge and software categories." },
      { title: "Kaggle Learn", url: "https://www.kaggle.com/learn", why: "Practical short courses in Python, pandas, SQL, visualization and ML." },
      { title: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course", why: "Hands-on model, data, evaluation and fairness material." }
    ],
    adjacentRoles: ["Data Analyst — descriptive/diagnostic decision support.", "ML Engineer — production integration and scalability.", "Data Engineer — ingestion, storage and pipelines.", "Statistician — deeper study design and inference specialization."]
  },
  {
    id: "data-analyst", name: "Data Analyst",
    overview: "Turns business or operational data into reliable answers: clarifies measures, obtains and checks data, analyzes patterns and exceptions, then communicates findings. The center is descriptive/diagnostic decision support; advanced modeling and data-platform ownership may sit in adjacent roles.",
    responsibilities: ["Define question, decision context, metric definitions and data grain.", "Query, clean, join, validate and analyze data; produce reproducible reports, charts or dashboards.", "Explain assumptions, caveats and recommendations while protecting sensitive information."],
    technicalSkills: ["SQL filtering, joins, aggregations, CTEs and window functions.", "Spreadsheets, data cleaning, metric definitions and validation.", "Descriptive statistics, visualization, dashboard design and reproducible analysis."],
    peopleSkills: ["Listen and translate requests into answerable questions.", "Explain findings and caveats without overstating causality.", "Check details and align definitions with stakeholders."],
    tools: ["SQL/PostgreSQL/BigQuery, Excel or Google Sheets", "Power BI or Tableau; Python/pandas or R for repeatable analysis"],
    prerequisites: ["Basic arithmetic, percentages, tables, charts and spreadsheet use.", "Curiosity about organizational decisions and willingness to clarify definitions."],
    levels: { beginner: ["Summarize and chart a clean dataset; write basic SELECT/GROUP BY SQL.", "Explain grain, units, quality issues and one caveated finding."], intermediate: ["Join tables and verify cardinality/totals; document repeatable transformations.", "Build a dashboard and compare groups/time periods without unsupported causal claims."], advanced: ["Design robust multi-source metric workflows and quality checks.", "Use appropriate inference and improve shared reporting practices with privacy/accessibility review."] },
    projects: [
      { title: "Online-store sales and repeat-purchase analysis", problem: "Explain revenue by category, cohort and time, defining gross/net revenue and treatment of returns.", stack: ["SQL", "Excel/Sheets", "Power BI/Tableau"], portfolioProof: "Source/data dictionary, queries, metric definitions, dashboard, validation of counts/totals and actionable findings." },
      { title: "Transit on-time performance", problem: "Compare public transit punctuality by route, time and month with a defined lateness threshold.", stack: ["Python/pandas or SQL", "Spreadsheet", "Power BI/Tableau"], portfolioProof: "Reproducible analysis, source link, missing-data caveats, charts and evidence-based recommendation." }
    ],
    interviewTopics: ["Metric definitions, question framing, SQL joins/NULLs/aggregation grain.", "Data cleaning, duplicate/missing values and reconciliation.", "Chart choice, statistics basics, project walkthrough and causal caveats."],
    resources: [
      { title: "Google Data Analytics Certificate", url: "https://grow.google/certificates/data-analytics/", why: "Curriculum overview for analysis workflow, visualization and tools." },
      { title: "Microsoft Learn: Power BI", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi", why: "Official data preparation, modeling, visualization and reporting learning." },
      { title: "SQLBolt", url: "https://sqlbolt.com/", why: "Interactive SQL lessons and exercises." }
    ],
    adjacentRoles: ["BI Analyst — recurring performance reporting and dashboards.", "Data Scientist — statistical modeling and experimentation.", "Data Engineer — data infrastructure and pipelines.", "Business Analyst — business process and requirements focus."]
  },
  {
    id: "frontend-developer", name: "Frontend Developer",
    overview: "Builds browser-facing websites and application interfaces: semantic content, responsive presentation and interactive flows. Translates requirements/design into accessible, reliable behavior, consumes APIs, and tests across browsers. Backend owns server services; UX/UI design primarily specifies and evaluates experience.",
    responsibilities: ["Implement responsive interfaces and reusable components.", "Connect client flows to APIs and represent loading, empty, error and success states.", "Test accessibility and browser behavior; debug layout, network and performance issues with teammates."],
    technicalSkills: ["Semantic HTML, CSS layout/responsiveness and JavaScript/TypeScript.", "Component/state framework patterns, API integration and form validation.", "Keyboard/accessibility, browser testing, performance measurement and Git."],
    peopleSkills: ["Clarify user needs and edge cases with design/product.", "Communicate trade-offs and give/receive actionable reviews.", "Debug methodically and coordinate dependencies."],
    tools: ["VS Code, Git/GitHub, browser developer tools", "Node/npm, Vite, React, Vitest/Playwright; Lighthouse as an aid"],
    prerequisites: ["Basic file management, editor/terminal and technical documentation.", "Acquire HTML/CSS/JavaScript and browser/request fundamentals."],
    levels: { beginner: ["Build semantic responsive pages, forms and simple JS interaction.", "Use browser tools/Git and check keyboard, focus, contrast and mobile layout."], intermediate: ["Build component-driven views with API loading/error states and tests.", "Debug responsive behavior and measure performance before optimizing."], advanced: ["Design maintainable UI architecture and component APIs.", "Lead complex accessibility, performance and cross-team release quality from measured evidence."] },
    projects: [
      { title: "Accessible event registration", problem: "Create a responsive event listing and keyboard-accessible registration flow with clear validation.", stack: ["HTML", "CSS", "JavaScript", "Git"], portfolioProof: "Live demo/source, viewport screenshots, keyboard walkthrough, form states and accessibility notes." },
      { title: "API-powered product finder", problem: "Let users search/filter a changing catalog and understand loading, empty and failure states.", stack: ["React", "TypeScript", "CSS", "JSON API", "Vitest/Playwright"], portfolioProof: "Demo/repository with working interactions, responsive states, representative journey tests and API assumptions." }
    ],
    interviewTopics: ["Semantic HTML, CSS cascade/layout and responsive design.", "JavaScript async/events, component state and API request states.", "Accessibility, testing, browser debugging and measured performance."],
    resources: [
      { title: "MDN Learn web development", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", why: "Structured HTML, CSS, JavaScript and practice curriculum." },
      { title: "W3C WCAG 2.2", url: "https://www.w3.org/TR/WCAG22/", why: "Normative accessibility criteria and guidance." },
      { title: "React Learn", url: "https://react.dev/learn", why: "Official components, events, lists, props and state learning." },
      { title: "web.dev Learn Performance", url: "https://web.dev/learn/performance/", why: "Practical web performance measurement and optimization." }
    ],
    adjacentRoles: ["UI/UX Designer — research and interface specification.", "Backend Developer — server APIs and persistence.", "Full Stack Developer — client and server scope.", "Accessibility Specialist — deeper evaluation and remediation."]
  },
  {
    id: "backend-developer", name: "Backend Developer",
    overview: "Builds server-side software that handles requests, applies business rules, manages persistence and returns appropriate responses. Focuses on APIs, data, security and service behavior rather than browser UI or infrastructure operations alone.",
    responsibilities: ["Implement endpoints and validate requests/permissions/business rules.", "Design schemas and queries; persist data safely and integrate services.", "Test, debug, document and improve security, performance and reliability."],
    technicalSkills: ["HTTP/JSON, REST-style APIs, server framework and input/error handling.", "SQL, relational modeling, constraints, indexes and transactions.", "Authentication/authorization, unit/integration tests, logs, Git and basic concurrency."],
    peopleSkills: ["Clarify requirements and explain service trade-offs.", "Document interfaces and collaborate with frontend, QA, product and operations.", "Review code constructively and follow incidents through."],
    tools: ["Node.js/Express or Python/FastAPI; PostgreSQL", "curl/Postman, OpenAPI, Git, test runner, CI and Docker"],
    prerequisites: ["Programming fundamentals and command line/Git.", "Basic client-server HTTP/JSON, tables/keys and SQL."],
    levels: { beginner: ["Build small HTTP endpoints and CRUD with parameterized SQL.", "Validate inputs, return useful errors and write basic tests."], intermediate: ["Design documented API/schema/migrations and enforce user authorization.", "Use transactions/indexes and add integration tests, logs and CI."], advanced: ["Design service/data boundaries and reason about consistency, retries and concurrency.", "Improve measured latency/reliability and plan secure migrations, observability and recovery."] },
    projects: [
      { title: "Inventory and order API", problem: "Manage products and accept orders without overselling stock.", stack: ["Express or Django REST", "PostgreSQL", "OpenAPI", "Docker"], portfolioProof: "Schema, API docs, request samples and tests for validation, authorization, orders and insufficient stock." },
      { title: "Appointment booking service", problem: "Book/cancel provider time slots without double-booking.", stack: ["FastAPI or Express", "PostgreSQL", "OpenAPI", "Integration tests"], portfolioProof: "Schema/migrations and tests proving overlapping bookings and unauthorized changes are rejected." }
    ],
    interviewTopics: ["HTTP and API contracts; validation and authorization.", "SQL schema, joins, indexes, transactions and query behavior.", "Testing, concurrency/idempotency, service failure and security."],
    resources: [
      { title: "MDN server-side programming", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction", why: "Request handling, validation, data access and server/client distinction." },
      { title: "PostgreSQL SQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial-sql.html", why: "Official introduction to SQL and relational operations." },
      { title: "OWASP API Security Top 10", url: "https://owasp.org/API-Security/editions/2023/en/0x11-t10/", why: "Concrete API security risks and controls." },
      { title: "OpenAPI Specification", url: "https://spec.openapis.org/oas/latest.html", why: "Primary API contract description standard." }
    ],
    adjacentRoles: ["Frontend Developer — browser UI and client-side behavior.", "Full Stack Developer — spans both interface and server layers.", "API/Integration Developer — service contracts and connections.", "Data Engineer — ingestion/analytics pipelines."]
  },
  {
    id: "full-stack-developer", name: "Full Stack Developer",
    overview: "Delivers features across browser interfaces, server-side business logic and data access. Full-stack means working across boundaries, not equal mastery of every layer or replacement for frontend, backend, security and infrastructure specialists.",
    responsibilities: ["Build accessible responsive client interfaces and client state.", "Implement APIs, validation, business logic, database schemas and access controls.", "Test/debug across layers, document and deploy changes with attention to privacy, performance and security."],
    technicalSkills: ["HTML/CSS/JS/TypeScript and React component/state patterns.", "HTTP/JSON APIs, Node/Express or similar, SQL, migrations and transactions.", "Authentication/authorization, testing across layers, Git, CI and deployment basics."],
    peopleSkills: ["Clarify end-user needs and acceptance criteria.", "Communicate cross-layer dependencies and uncertainty.", "Collaborate through reviews, documentation and systematic debugging."],
    tools: ["React, Node.js/Express, PostgreSQL, HTML/CSS", "Git, browser devtools, curl/Postman, tests, Docker, CI"],
    prerequisites: ["Basic programming, command line and Git.", "Intro HTML/CSS/JS, HTTP/JSON and relational data concepts."],
    levels: { beginner: ["Build responsive pages and simple interactive forms.", "Explain browser-server requests and perform basic SQL CRUD."], intermediate: ["Connect UI to validated API routes and relational persistence.", "Add authz, migrations, unit/integration/E2E tests and repeatable deployment."], advanced: ["Design secure cross-layer boundaries, data constraints and failure behavior.", "Measure performance across browser/network/server/database and lead reliable releases."] },
    projects: [
      { title: "Appointment booking and staff scheduling", problem: "Let clients reserve/cancel slots and staff manage availability without conflicts.", stack: ["React", "Node", "Express", "PostgreSQL", "tests"], portfolioProof: "Live demo, schema/API docs, staff/client flows and tests for double-booking and authorization." },
      { title: "Community equipment-lending catalog", problem: "Search shared inventory and track member request/return workflows.", stack: ["React", "Node", "Express", "PostgreSQL"], portfolioProof: "Demo with search, role-based workflow, tests for unavailable inventory and access control." }
    ],
    interviewTopics: ["Trace a feature from UI through API to persistence.", "HTTP, SQL, authn/authz, testing and deployment config.", "Accessibility, security, performance and cross-layer debugging."],
    resources: [
      { title: "MDN Learn web development", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", why: "Beginner-to-comfortable frontend learning path." },
      { title: "The Odin Project Full Stack JavaScript", url: "https://www.theodinproject.com/paths/full-stack-javascript", why: "Project-based HTML/CSS, JS, React, databases and Express path." },
      { title: "PostgreSQL Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", why: "Official relational and SQL introduction." },
      { title: "web.dev Learn Accessibility", url: "https://web.dev/learn/accessibility/", why: "Practical semantics, keyboard, focus, forms and accessibility checks." }
    ],
    adjacentRoles: ["Frontend Developer — client presentation and interaction.", "Backend Developer — APIs, business logic and persistence.", "DevOps/Platform Engineer — deployment and operations platform.", "QA Automation Engineer — test strategy and automated verification."]
  },
  {
    id: "cybersecurity-analyst", name: "Cybersecurity Analyst",
    overview: "Uses security alerts, endpoint/network telemetry and logs to separate suspicious activity from benign events, establish likely scope and recommend action under approved procedures. It is evidence-focused and distinct from specialist incident response, threat intelligence, vulnerability management and security engineering.",
    responsibilities: ["Monitor and triage SIEM, endpoint, identity, firewall and network alerts.", "Correlate evidence, investigate indicators/assets, record timelines and assess likely impact.", "Escalate under playbooks, tune detections and communicate findings with uncertainty and evidence."],
    technicalSkills: ["TCP/IP, DNS, HTTP/S and Windows/Linux logs.", "SIEM query/search, timestamp correlation, aggregation and basic scripting.", "PCAP/flow basics, detection validation, ATT&CK behavior mapping and incident documentation."],
    peopleSkills: ["Write reproducible concise incident handoffs.", "Separate observation from hypothesis and communicate uncertainty.", "Prioritize under pressure and follow authorization/privacy procedures."],
    tools: ["Sentinel/KQL, Splunk/SPL or Elastic/Kibana; EDR/identity telemetry", "Wireshark, Zeek, Sysmon, ATT&CK and case tracking"],
    prerequisites: ["Operating systems, processes, permissions and command line.", "Networking basics, authentication, security concepts and reading structured logs."],
    levels: { beginner: ["Filter sample auth/endpoint logs and explain what they do not prove.", "Triage a simple alert and record facts, timestamps and unanswered questions."], intermediate: ["Correlate identity, endpoint and network evidence into a timeline.", "Write SIEM queries, validate detections and recommend proportionate escalation."], advanced: ["Lead cross-source hunts, test alternatives and identify telemetry gaps.", "Improve detection coverage/playbooks while tracking false positives and uncertainty."] },
    projects: [
      { title: "Authentication anomaly triage", problem: "Investigate failed logins followed by an unusual success using public/synthetic logs.", stack: ["Sample auth logs", "KQL/SPL", "Python/spreadsheet", "ATT&CK"], portfolioProof: "Reproducible query, expected-result tests, timeline and triage note with evidence and uncertainty." },
      { title: "PCAP and host-log investigation", problem: "Analyze an authorized training capture with endpoint/DNS logs and recommend next steps.", stack: ["Training PCAP", "Wireshark", "Zeek", "Python"], portfolioProof: "Lawful source, reproducible filters, timeline, annotated evidence and limitations." }
    ],
    interviewTopics: ["Alert triage and cross-source event timeline.", "DNS/network/log interpretation and SIEM query assumptions.", "False positives, evidence handling, escalation and ATT&CK mapping limits."],
    resources: [
      { title: "CISA Cyber Defense Analyst profile", url: "https://www.cisa.gov/careers/work-rolescyber-defense-analyst", why: "Official tasks, knowledge, skills and role scope." },
      { title: "Microsoft Learn: KQL for Sentinel", url: "https://learn.microsoft.com/en-us/training/paths/sc-200-utilize-kql-for-azure-sentinel/", why: "Hands-on security-log querying and analysis." },
      { title: "MITRE ATT&CK Enterprise", url: "https://attack.mitre.org/matrices/enterprise/", why: "Primary behavior reference; mapping is not proof an event occurred." },
      { title: "CISA Introduction to Log Management", url: "https://www.cisa.gov/resources-tools/training/ss110-introduction-log-management", why: "Log analysis foundations and incident-response context." }
    ],
    adjacentRoles: ["Incident Responder — coordinated containment and recovery.", "Threat Intelligence Analyst — external campaign/adversary analysis.", "Vulnerability Analyst — weakness assessment and remediation priority.", "Security Engineer — builds/operates controls and systems."]
  },
  {
    id: "cloud-devops-engineer", name: "Cloud / DevOps Engineer",
    overview: "Builds cloud foundations and delivery systems that help teams release software safely and repeatably. Bridges development and operations through infrastructure automation, CI/CD, observability, security and incident readiness; not exclusively application development, cloud architecture or SRE.",
    responsibilities: ["Provision cloud resources using reviewed infrastructure as code.", "Build CI/CD for tests, artifacts, releases and rollback; package/run containers.", "Monitor operations, improve security/recovery and troubleshoot incidents with service teams."],
    technicalSkills: ["Linux, Bash/Python, Git and networking/DNS/TLS.", "Terraform/IaC, cloud IAM/networking, CI/CD, containers and Kubernetes basics.", "Observability, alerts, incident response, rollback, backup and cost/security practices."],
    peopleSkills: ["Clear runbooks, handoffs and change documentation.", "Calm impact-focused incident communication.", "Blameless learning and collaborative enablement across teams."],
    tools: ["AWS/Azure/GCP, Terraform, GitHub Actions/GitLab CI", "Linux, Docker/Kubernetes, Prometheus/Grafana and cloud monitoring"],
    prerequisites: ["Terminal, operating systems, processes and files.", "TCP/IP, DNS, HTTP/TLS, Git and basic scripting/security."],
    levels: { beginner: ["Use Linux shell, inspect logs and build/run a container.", "Run CI and provision a small cloud resource with reviewed Terraform."], intermediate: ["Build environment-aware pipeline with tests, protected secrets and rollback.", "Deploy Kubernetes workloads with probes, IAM, alerts and runbooks."], advanced: ["Design secure self-service platform and resilient release/recovery patterns.", "Improve reliability, delivery and cost using incident and service evidence."] },
    projects: [
      { title: "IaC-backed web service with rollback", problem: "Replace manual environment setup and release with repeatable provision and delivery.", stack: ["Cloud", "Terraform", "Docker", "GitHub Actions"], portfolioProof: "Architecture, sanitized plans, CI evidence, tested rollback and cost-safe teardown instructions." },
      { title: "Observable Kubernetes service", problem: "Deploy a container with health-based recovery and diagnose a simulated outage.", stack: ["Kubernetes/kind", "Docker", "Helm", "Prometheus", "Grafana"], portfolioProof: "Manifests, CI, dashboard, runbook and incident evidence from failure through verified recovery." }
    ],
    interviewTopics: ["DNS/TCP/TLS/load balancers and Linux troubleshooting.", "CI/CD, Terraform state/drift, IAM and secret handling.", "SLO signals, incident response, rollback and recovery testing."],
    resources: [
      { title: "Google Cloud DevOps capabilities", url: "https://docs.cloud.google.com/architecture/devops", why: "Technical, process and cultural CI/CD, infrastructure, observability and security overview." },
      { title: "AWS Operational Excellence", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/operational-excellence.html", why: "Operations as code, metrics, response and continuous improvement." },
      { title: "Terraform documentation", url: "https://developer.hashicorp.com/terraform/docs", why: "Official infrastructure-as-code concepts and usage." },
      { title: "Kubernetes concepts", url: "https://kubernetes.io/docs/concepts/overview/", why: "Official workloads, rollout, scaling and self-healing foundations." }
    ],
    adjacentRoles: ["SRE — service reliability, SLOs and reliability engineering.", "Cloud Engineer — cloud architecture and infrastructure.", "Platform Engineer — internal developer platform/self-service.", "Security/DevSecOps Engineer — specialist security controls."]
  },
  {
    id: "ui-ux-designer", name: "UI/UX Designer",
    overview: "Improves digital-product experiences by understanding needs and designing usable, coherent interfaces. The combined title may include UX research/workflows and UI visual systems; the balance varies. Designers prototype, evaluate accessibility/usability and collaborate through implementation rather than necessarily owning shipped code.",
    responsibilities: ["Clarify users, needs, constraints and success criteria with product partners.", "Plan research; map journeys, information architecture, flows and prototypes.", "Design responsive screens/states, apply reusable components, test usability/accessibility and support handoff."],
    technicalSkills: ["Research planning/interviews, task-based usability testing and synthesis.", "Information architecture, interaction patterns, visual hierarchy, responsive UI and prototyping.", "Accessibility (keyboard/focus/labels/contrast), design systems and evidence-based iteration."],
    peopleSkills: ["Listen without leading participants and show empathy grounded in evidence.", "Explain rationale/edge cases and collaborate with product, engineering and research.", "Accept critique and iterate when evidence challenges assumptions."],
    tools: ["Figma and FigJam; sketches and prototype tools", "WCAG 2.2 references, contrast/keyboard checks, research notes and issue trackers"],
    prerequisites: ["Basic digital product literacy, visual hierarchy and curiosity about user tasks.", "Intro accessibility awareness, neutral observation and willingness to learn design tools."],
    levels: { beginner: ["Map one task, create wireframes and clickable prototype.", "Run a small neutral usability test and report observed friction without statistical claims."], intermediate: ["Plan research around a decision; turn observations into flows and tested iterations.", "Design responsive states/components and specify keyboard/accessibility behavior."], advanced: ["Lead product experience strategy and mixed-method evidence.", "Evolve design systems and cross-team quality from discovery through post-launch review."] },
    projects: [
      { title: "Accessible appointment booking flow", problem: "Reduce confusion around availability, long forms and recovery on phone and desktop.", stack: ["Figma", "FigJam", "WCAG guidance", "Usability script"], portfolioProof: "Research plan, anonymized observations, tested prototype, accessibility decisions, iteration evidence and limitations." },
      { title: "Community food-pantry discovery", problem: "Help people understand eligibility, hours, stock uncertainty and pickup without excess data disclosure.", stack: ["Figma", "Journey maps", "Research notes", "WCAG"], portfolioProof: "Task flows, tested prototype, responsive/privacy annotations and observed outcomes separated from assumptions." }
    ],
    interviewTopics: ["Portfolio case: contribution, research evidence, constraints and iteration.", "Usability test planning, task flows, design alternatives and evidence quality.", "Responsive/accessibility states, handoff, feedback and product trade-offs."],
    resources: [
      { title: "W3C UX Designer responsibilities", url: "https://www.w3.org/WAI/planning/arrm/user-experience/", why: "Accessibility tasks tied to UX activities; guidance, not a conformance checklist." },
      { title: "W3C WCAG 2 Overview", url: "https://www.w3.org/WAI/standards-guidelines/wcag/", why: "Official accessibility principles and WCAG 2.2 references." },
      { title: "Figma Help: Design and prototype", url: "https://help.figma.com/hc/en-us/categories/360002051613-Design-and-prototype", why: "Official tutorials and design/prototyping documentation." },
      { title: "Nielsen Norman Group: Usability 101", url: "https://www.nngroup.com/articles/usability-101-introduction-to-usability/", why: "Practical usability qualities and representative-task evaluation." }
    ],
    adjacentRoles: ["UX Researcher — research practice and evidence synthesis.", "UI/Visual Designer — visual language and polished assets.", "Product Designer — broader product area ownership.", "UX Engineer/Frontend Developer — coded interface implementation."]
  }
];

export const CAREER_SUMMARIES = CAREER_PROFILES.map(({ id, name, overview, technicalSkills, prerequisites }) => ({ id, name, overview, technicalSkills, prerequisites }));

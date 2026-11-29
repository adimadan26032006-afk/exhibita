export type CareerLevel = {
  beginner: string[];
  intermediate: string[];
  advanced: string[];
};

export type CareerProject = {
  title: string;
  problem: string;
  stack: string[];
  portfolioProof: string;
};

export type CareerResource = {
  title: string;
  url: string;
  why: string;
};

export type CareerProfile = {
  id: string;
  name: string;
  overview: string;
  responsibilities: string[];
  technicalSkills: string[];
  peopleSkills: string[];
  tools: string[];
  prerequisites: string[];
  levels: CareerLevel;
  projects: CareerProject[];
  interviewTopics: string[];
  resources: CareerResource[];
  adjacentRoles: string[];
};

export type StudentProfile = {
  education: string;
  currentYear: string;
  skills: string;
  interests: string;
  preferredWork: string;
  experienceLevel: string;
  aspirations: string;
  weeklyHours: number;
  targetStatus: "known" | "undecided";
  targetCareerId: string;
};

export type CareerRecommendation = {
  careerId: string;
  matchExplanation: string;
  strengths: string[];
  skillsToDevelop: string[];
  introductoryExercise: string;
  nextStep: string;
};

export type CareerMatch = {
  recommendations: CareerRecommendation[];
  source: string;
};

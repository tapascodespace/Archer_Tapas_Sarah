// ── Session & App Types ──

export type Difficulty = 'friendly' | 'neutral' | 'tough' | 'brutal';

export interface Scenario {
  id: string;
  name: string;
  label: string;
  sub: string;
  icon: string;
  personality: string;
  tone: string;
}

export interface SessionConfig {
  scenario: Scenario;
  difficulty: Difficulty;
  goal: string;
  targetPerson: string;
  linkedinBio: string;
  notes: string;
  cvText: string;
  linkContexts: LinkContext[];
  linkedinProfile?: LinkedInProfile;
}

export interface LinkContext {
  url: string;
  text: string;
  preview: string;
}

export interface LinkedInProfile {
  url: string;
  name?: string;
  headline?: string;
  experiences: string[];
  preview: string;
  rawText: string;
}

export interface Message {
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface ScoreResult {
  label: string;
  value: number;
  color: string;
}

export interface RewriteExample {
  before: string;
  after: string;
}

export interface AnalysisResult {
  overallReadiness: number;
  scores: ScoreResult[];
  strengths: string[];
  weaknesses: string[];
  hedgingWords: string[];
  rewriteExamples: RewriteExample[];
}

export interface Session {
  id: string;
  config: SessionConfig;
  messages: Message[];
  analysis?: AnalysisResult;
  createdAt: number;
  status: 'active' | 'completed' | 'analysed';
}

// ── Persona presets ──

export const SCENARIOS: Scenario[] = [
  {
    id: 'vc-partner',
    name: 'VC Partner',
    label: 'VC Pitch',
    sub: 'Accel / Sequoia partner',
    icon: '💼',
    personality: 'Sharp, time-constrained, analytical',
    tone: 'Direct — interrupt when vague, demand specifics',
  },
  {
    id: 'finance-interview',
    name: 'JPMorgan Interviewer',
    label: 'Finance Interview',
    sub: 'JPMorgan / Goldman',
    icon: '🏦',
    personality: 'Formal, metric-driven, structured',
    tone: 'Professional — expects STAR format and quantification',
  },
  {
    id: 'hirevue',
    name: 'HireVue AI',
    label: 'HireVue',
    sub: 'AI-screened interview',
    icon: '🤖',
    personality: 'Methodical, scoring-oriented, pattern-matching',
    tone: 'Neutral — optimised for AI scoring criteria',
  },
  {
    id: 'networking',
    name: 'Networking Contact',
    label: 'Networking',
    sub: 'Industry event',
    icon: '🤝',
    personality: 'Busy, polite but impatient, 90-second attention span',
    tone: 'Casual — quickly loses interest if not hooked',
  },
  {
    id: 'cofounder',
    name: 'Potential Co-Founder',
    label: 'Co-Founder',
    sub: 'Startup founder meet',
    icon: '🚀',
    personality: 'Testing vision and resilience, probing commitment',
    tone: 'Candid — challenges assumptions, tests conviction',
  },
  {
    id: 'salary',
    name: 'HR Manager',
    label: 'Salary Negotiation',
    sub: 'HR / recruiter',
    icon: '💰',
    personality: 'Budget-constrained, procedurally-minded',
    tone: 'Friendly but firm — pushes back on salary requests',
  },
  {
    id: 'board',
    name: 'CEO or Board',
    label: 'Board Presentation',
    sub: 'Exec / C-suite',
    icon: '📊',
    personality: 'Strategic, time-pressured, big-picture thinker',
    tone: 'Demanding — expects strategic clarity under time pressure',
  },
  {
    id: 'custom',
    name: 'Custom Persona',
    label: 'Custom',
    sub: 'Define your own',
    icon: '✏️',
    personality: 'User-defined',
    tone: 'User-defined',
  },
];

export const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; emoji: string; systemModifier: string }> = {
  friendly: {
    label: 'Friendly',
    emoji: '😊',
    systemModifier: 'Be encouraging and supportive. Ask follow-up questions gently. Give the user room to elaborate.',
  },
  neutral: {
    label: 'Neutral',
    emoji: '😐',
    systemModifier: 'Be balanced and professional. Ask probing questions but remain fair. Moderate pressure.',
  },
  tough: {
    label: 'Tough',
    emoji: '😤',
    systemModifier: 'Be demanding and skeptical. Challenge every claim. Expect evidence and specifics. Moderate to high pressure.',
  },
  brutal: {
    label: 'Brutal',
    emoji: '💀',
    systemModifier: 'Maximum pressure. Interrupt when vague. Show impatience. Demand specifics. Minimal tolerance for filler. Expose any weakness immediately.',
  },
};

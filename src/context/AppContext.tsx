'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  Difficulty,
  Scenario,
  SessionConfig,
  Message,
  AnalysisResult,
  SCENARIOS,
  LinkedInProfile,
} from '@/types';

interface AppState {
  // Theme
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Step navigation
  currentStep: number;
  goStep: (step: number) => void;

  // Scenario selection
  selectedScenario: Scenario;
  setSelectedScenario: (s: Scenario) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;

  // Context inputs
  goal: string;
  setGoal: (g: string) => void;
  targetPerson: string;
  setTargetPerson: (t: string) => void;
  linkedinBio: string;
  setLinkedinBio: (l: string) => void;
  linkedinProfile: LinkedInProfile | null; // Expose LinkedIn profile
  setLinkedinProfile: (p: LinkedInProfile | null) => void; // Expose LinkedIn profile setter
  linkUrls: string;
  setLinkUrls: React.Dispatch<React.SetStateAction<string>>;
  linkContexts: { url: string; text: string; preview: string }[];
  setLinkContexts: React.Dispatch<React.SetStateAction<{ url: string; text: string; preview: string }[]>>;
  notes: string;
  setNotes: (n: string) => void;
  cvText: string;
  setCvText: (c: string) => void;

  // Session
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  messages: Message[];
  addMessage: (msg: Message) => void;
  clearMessages: () => void;

  // Analysis
  analysis: AnalysisResult | null;
  setAnalysis: (a: AnalysisResult | null) => void;

  // Loading states
  isProcessing: boolean;
  setIsProcessing: (b: boolean) => void;
  isAnalysing: boolean;
  setIsAnalysing: (b: boolean) => void;

  // Build session config
  getSessionConfig: () => SessionConfig;

  // Reset everything
  resetSession: () => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(SCENARIOS[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>('neutral');
  const [goal, setGoal] = useState('');
  const [targetPerson, setTargetPerson] = useState('');
  const [linkedinBio, setLinkedinBio] = useState('');
  const [linkedinProfile, setLinkedinProfile] = useState<LinkedInProfile | null>(null);
  const [linkUrls, setLinkUrls] = useState('');
  const [linkContexts, setLinkContexts] = useState<{ url: string; text: string; preview: string }[]>([]);
  const [notes, setNotes] = useState('');
  const [cvText, setCvText] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalysing, setIsAnalysing] = useState(false);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      return next;
    });
  }, []);

  const goStep = useCallback((step: number) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addMessage = useCallback((msg: Message) => {
    setMessages(prev => [...prev, msg]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const getSessionConfig = useCallback((): SessionConfig => ({
    scenario: selectedScenario,
    difficulty,
    goal,
    targetPerson,
    linkedinBio,
    linkedinProfile: linkedinProfile || undefined,
    linkContexts,
    notes,
    cvText,
  }), [selectedScenario, difficulty, goal, targetPerson, linkedinBio, linkContexts, notes, cvText, linkedinProfile]);

  const resetSession = useCallback(() => {
    setCurrentStep(1);
    setSelectedScenario(SCENARIOS[0]);
    setDifficulty('neutral');
    setGoal('');
    setTargetPerson('');
    setLinkedinBio('');
    setLinkedinProfile(null);
    setLinkUrls('');
    setLinkContexts([]);
    setNotes('');
    setCvText('');
    setSessionId(null);
    setMessages([]);
    setAnalysis(null);
    setIsProcessing(false);
    setIsAnalysing(false);
  }, []);

  const value: AppState = {
    theme, toggleTheme,
    currentStep, goStep,
    selectedScenario, setSelectedScenario,
    difficulty, setDifficulty,
    goal, setGoal,
    targetPerson, setTargetPerson,
    linkedinBio, setLinkedinBio,
    linkedinProfile, setLinkedinProfile,
    linkUrls, setLinkUrls,
    linkContexts, setLinkContexts,
    notes, setNotes,
    cvText, setCvText,
    sessionId, setSessionId,
    messages, addMessage, clearMessages,
    analysis, setAnalysis,
    isProcessing, setIsProcessing,
    isAnalysing, setIsAnalysing,
    getSessionConfig,
    resetSession,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

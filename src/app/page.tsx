'use client';

import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import StepTracker from '@/components/StepTracker';
import ScenarioPanel from '@/components/ScenarioPanel';
import ContextPanel from '@/components/ContextPanel';
import RehearsalPanel from '@/components/RehearsalPanel';
import ResultsPanel from '@/components/ResultsPanel';

export default function Home() {
  return (
    <>
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="app">
        <Navbar />
        <Hero />
        <StepTracker />

        <ScenarioPanel />
        <ContextPanel />
        <RehearsalPanel />
        <ResultsPanel />
      </div>

      <footer>
        Social Overthinker · Built with Gemini AI · Speech-to-Text · Text-to-Speech · Next.js
      </footer>
    </>
  );
}

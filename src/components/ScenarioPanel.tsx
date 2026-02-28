'use client';

import { useApp } from '@/context/AppContext';
import { SCENARIOS, DIFFICULTY_CONFIG, Difficulty, Scenario } from '@/types';

export default function ScenarioPanel() {
  const {
    currentStep,
    selectedScenario,
    setSelectedScenario,
    difficulty,
    setDifficulty,
    goStep,
  } = useApp();

  if (currentStep !== 1) return null;

  return (
    <div className="panel active">
      <div className="panel-title">Choose your scenario</div>
      <div className="panel-desc">
        Who are you preparing to speak to? Each mode activates a distinct AI persona.
      </div>

      <div className="scenario-grid">
        {SCENARIOS.map((s: Scenario) => (
          <div
            key={s.id}
            className={`scenario-card ${selectedScenario.id === s.id ? 'selected' : ''}`}
            onClick={() => setSelectedScenario(s)}
          >
            <div className="scenario-icon">{s.icon}</div>
            <div className="scenario-name">{s.label}</div>
            <div className="scenario-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="field">
        <label>Difficulty Mode</label>
        <div className="difficulty-track">
          {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((d) => {
            const cfg = DIFFICULTY_CONFIG[d];
            return (
              <div
                key={d}
                className={`diff-btn ${difficulty === d ? `active ${d}` : ''}`}
                onClick={() => setDifficulty(d)}
              >
                {cfg.emoji} {cfg.label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="btn-row">
        <button className="btn btn-primary" onClick={() => goStep(2)}>
          Continue →
        </button>
      </div>
    </div>
  );
}

'use client';

import { useApp } from '@/context/AppContext';

const stepLabels = ['Scenario', 'Context', 'Rehearsal', 'Results'];

export default function StepTracker() {
  const { currentStep, goStep } = useApp();

  return (
    <div className="steps-track">
      {stepLabels.map((label, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === currentStep;
        const isDone = stepNum < currentStep;

        return (
          <div key={stepNum} style={{ display: 'contents' }}>
            <div
              className={`step-node ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => {
                // Only allow going back, not forward
                if (stepNum < currentStep) goStep(stepNum);
              }}
            >
              <div className="step-circle">
                {isDone ? '✓' : `0${stepNum}`}
              </div>
              <div className="step-label">{label}</div>
            </div>
            {i < stepLabels.length - 1 && (
              <div className={`step-line ${stepNum < currentStep ? 'done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

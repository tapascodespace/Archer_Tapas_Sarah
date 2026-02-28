'use client';

import { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';

export default function ResultsPanel() {
  const {
    currentStep,
    analysis,
    isAnalysing,
    goStep,
    resetSession,
    clearMessages,
  } = useApp();

  const barsAnimated = useRef(false);

  useEffect(() => {
    if (currentStep === 4 && analysis && !barsAnimated.current) {
      barsAnimated.current = true;
      // Animate score bars after a short delay
      setTimeout(() => {
        document.querySelectorAll<HTMLElement>('.score-bar-fill').forEach((bar) => {
          const target = bar.getAttribute('data-target');
          if (target) bar.style.width = target + '%';
        });
      }, 300);

      // Animate readiness ring
      setTimeout(() => {
        const ringFill = document.getElementById('ring-fill');
        if (ringFill) {
          const circumference = 2 * Math.PI * 68;
          const offset = circumference * (1 - analysis.overallReadiness / 100);
          ringFill.style.strokeDashoffset = String(offset);
        }
      }, 200);
    }

    if (currentStep !== 4) {
      barsAnimated.current = false;
    }
  }, [currentStep, analysis]);

  if (currentStep !== 4) return null;

  if (isAnalysing) {
    return (
      <div className="panel active">
        <div className="panel-title">Analysing your performance...</div>
        <div className="panel-desc">
          Gemini is reviewing your transcript and generating detailed feedback.
        </div>
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
          <div style={{ marginTop: 16, color: 'var(--muted)', fontSize: 13 }}>
            This usually takes 5–10 seconds...
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="panel active">
        <div className="panel-title">No analysis available</div>
        <div className="panel-desc">
          Start a rehearsal session first to get performance feedback.
        </div>
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => { resetSession(); goStep(1); }}>
            ↩ Start New Rehearsal
          </button>
        </div>
      </div>
    );
  }

  const getScoreClass = (value: number) =>
    value >= 75 ? 'score-high' : value >= 60 ? 'score-mid' : 'score-low';

  return (
    <div className="panel active">
      <div className="panel-title">Performance Analysis</div>
      <div className="panel-desc">
        Gemini has analysed your conversation across 5 dimensions.
      </div>

      {/* Readiness Ring */}
      <div className="readiness-ring">
        <svg width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <circle
            id="ring-fill"
            cx="80" cy="80" r="68"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="10"
            strokeDasharray={String(2 * Math.PI * 68)}
            strokeDashoffset={String(2 * Math.PI * 68)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(.16, 1, .3, 1)' }}
          />
        </svg>
        <div className="readiness-text">
          <div className="readiness-pct">{analysis.overallReadiness}%</div>
          <div className="readiness-sub">Readiness</div>
        </div>
      </div>

      {/* Score Cards */}
      <div className="scores-grid">
        {analysis.scores.map((score, i) => (
          <div key={score.label} className="score-card slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="score-label">{score.label}</div>
            <div className={`score-number ${getScoreClass(score.value)}`}>{score.value}</div>
            <div className="score-bar-wrap">
              <div
                className="score-bar-fill"
                style={{ width: '0%', background: score.color }}
                data-target={score.value}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Weaknesses */}
      {analysis.weaknesses.length > 0 && (
        <div className="feedback-section">
          <div className="feedback-title">⚠️ Areas to Improve</div>
          {analysis.weaknesses.map((w, i) => (
            <div key={i} className="feedback-item">{w}</div>
          ))}
          {analysis.hedgingWords.length > 0 && (
            <div className="feedback-item">
              <span className="chip">Hedging Language</span>{' '}
              Detected:{' '}
              <strong style={{ color: 'var(--accent3)' }}>
                {analysis.hedgingWords.map(w => `"${w}"`).join(', ')}
              </strong>{' '}
              — {analysis.hedgingWords.length} instance{analysis.hedgingWords.length !== 1 ? 's' : ''}.{' '}
              Replace with direct declarative statements.
            </div>
          )}
        </div>
      )}

      {/* Strengths */}
      {analysis.strengths.length > 0 && (
        <div className="feedback-section">
          <div className="feedback-title">✅ Strengths</div>
          {analysis.strengths.map((s, i) => (
            <div key={i} className="feedback-item">
              <span className="chip chip-green">Strength</span>{' '}
              {s}
            </div>
          ))}
        </div>
      )}

      {/* Rewrite Examples */}
      {analysis.rewriteExamples.length > 0 && (
        <div className="feedback-section">
          <div className="feedback-title">📝 Suggested Rewrites</div>
          {analysis.rewriteExamples.map((rw, i) => (
            <div key={i} className="rewrite-block">
              <div className="rewrite-before">
                <span className="rewrite-label">❌ You said</span>
                &ldquo;{rw.before}&rdquo;
              </div>
              <div className="rewrite-after">
                <span className="rewrite-label">✅ Say instead</span>
                &ldquo;{rw.after}&rdquo;
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="btn-row" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => { resetSession(); goStep(1); }}>
          ↩ New Rehearsal
        </button>
        <button className="btn btn-primary" onClick={() => { clearMessages(); goStep(3); }}>
          🔁 Retry Same Scenario
        </button>
      </div>
    </div>
  );
}

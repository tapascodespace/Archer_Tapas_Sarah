'use client';

import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  return (
    <nav>
      <div className="logo">
        <div className="logo-icon" aria-hidden>🏹</div>
        <div>
          Archer
          <span className="logo-sub">Voice Rehearsal Engine</span>
        </div>
      </div>
      <div className="nav-right">
        <div className="nav-badge">
          <div className="nav-badge-dot"></div>
          Powered by Gemini AI
        </div>
        <div className="nav-badge alt">
          <div className="nav-badge-dot alt"></div>
          Powered by ElevenLabs
        </div>
        <ThemeToggle />
      </div>
    </nav>
  );
}

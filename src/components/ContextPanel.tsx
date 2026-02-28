'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function ContextPanel({ forceVisible = false, inlineMode = false }: { forceVisible?: boolean; inlineMode?: boolean }) {
  const {
    currentStep,
    goal, setGoal,
    targetPerson, setTargetPerson,
    linkedinBio, setLinkedinBio,
    linkedinProfile, setLinkedinProfile,
    linkUrls, setLinkUrls,
    linkContexts, setLinkContexts,
    notes, setNotes,
    cvText, setCvText,
    goStep,
    setSessionId,
    clearMessages,
    setAnalysis,
  } = useApp();

  const [isScraping, setIsScraping] = useState(false);
  const [scrapeMessage, setScrapeMessage] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [linkedinStatus, setLinkedinStatus] = useState('');
  const [isLinkedinLoading, setIsLinkedinLoading] = useState(false);

  if (!forceVisible && currentStep !== 2) return null;

  const handleStartRehearsal = async () => {
    // Create a session on the backend
    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal,
          targetPerson,
          linkedinBio,
          linkContexts,
          notes,
          cvText,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSessionId(data.sessionId);
      }
    } catch {
      // If backend isn't running, still allow frontend flow
      setSessionId('local-' + Date.now());
    }
    clearMessages();
    setAnalysis(null);
    goStep(3);
  };

  const handleScrapeLinks = async () => {
    const urls = linkUrls
      .split(/\s|,/)
      .map(u => u.trim())
      .filter(Boolean);

    if (urls.length === 0) {
      setScrapeMessage('Add at least one URL to scrape.');
      return;
    }

    setIsScraping(true);
    setScrapeMessage('');

    const results: { url: string; text: string; preview: string }[] = [];

    for (const url of urls) {
      try {
        const res = await fetch('/api/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Failed to scrape ${url}`);
        }

        const data = await res.json();
        results.push({ url: data.url, text: data.text, preview: data.preview });
      } catch (err: any) {
        setScrapeMessage(prev => prev ? `${prev}\n${url}: ${err.message}` : `${url}: ${err.message}`);
      }
    }

    if (results.length) {
      setLinkContexts(results);
      setScrapeMessage(`Loaded ${results.length} source${results.length > 1 ? 's' : ''}.`);
    }

    setIsScraping(false);
  };

  const handleFetchLinkedIn = async () => {
    const primaryUrl = linkedinUrl.trim() || linkUrls.split(/\s|,/).map(u => u.trim()).find(u => u.includes('linkedin.com')) || '';

    if (!primaryUrl) {
      setLinkedinStatus('Add a LinkedIn profile URL first.');
      return;
    }

    setIsLinkedinLoading(true);
    setLinkedinStatus('');

    try {
      const res = await fetch('/api/linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: primaryUrl }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to fetch LinkedIn');
      }

      const data = await res.json();
      const profile = data.profile;

      setLinkedinProfile(profile);

      setLinkUrls((prev: string) => {
        if (!prev.includes(profile.url)) {
          return `${profile.url}${prev ? `\n${prev}` : ''}`;
        }
        return prev;
      });

      if (profile?.name && !targetPerson) {
        setTargetPerson(profile.name);
      }

      if ((profile?.headline || (profile?.experiences?.length))) {
        const bio = [profile.headline, ...(profile.experiences || [])]
          .filter(Boolean)
          .join(' • ');
        setLinkedinBio(bio);
      }

      setLinkContexts(prev => {
        const filtered = prev.filter(p => p.url !== profile.url);
        return [...filtered, { url: profile.url, text: data.text, preview: profile.preview || data.preview }];
      });

      setLinkedinStatus('LinkedIn details extracted.');
    } catch (err: any) {
      setLinkedinStatus(err?.message || 'LinkedIn fetch failed');
    } finally {
      setIsLinkedinLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      setCvText(text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="panel active">
      <div className="panel-title">Set the context</div>
      <div className="panel-desc">
        The more you give, the more tailored your AI persona becomes.
      </div>

      <div className="field">
        <label>LinkedIn Profile (auto-extract)</label>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="https://www.linkedin.com/in/example"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            style={{ flex: '1 1 320px' }}
          />
          <button className="btn btn-secondary" onClick={handleFetchLinkedIn} disabled={isLinkedinLoading}>
            {isLinkedinLoading ? 'Fetching…' : 'Fetch LinkedIn'}
          </button>
        </div>
        {linkedinStatus && (
          <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--muted)' }}>{linkedinStatus}</div>
        )}
        {linkedinProfile && (
          <div className="extract-card">
            <div className="extract-title">{linkedinProfile.name || 'Name not detected'}</div>
            <div className="extract-sub">{linkedinProfile.headline || 'Headline unavailable'}</div>
            {linkedinProfile.experiences && linkedinProfile.experiences.length > 0 && (
              <ul className="extract-list">
                {linkedinProfile.experiences.slice(0, 4).map((exp, idx) => (
                  <li key={idx}>{exp}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="field">
        <label>Your Goal</label>
        <textarea
          rows={3}
          placeholder="e.g. Secure a Series A term sheet, get the job offer, agree on equity split..."
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />
      </div>

      <div className="field">
        <label>Target Person / Company (prefilled)</label>
        <input
          type="text"
          placeholder="e.g. Sarah Chen, Partner at Accel / Goldman Sachs TMT team..."
          value={targetPerson}
          onChange={(e) => setTargetPerson(e.target.value)}
        />
      </div>

      <div className="field">
        <label>Role / Headline (prefilled)</label>
        <textarea
          rows={3}
          placeholder="We’ll pull their headline and recent roles from LinkedIn. Edit or add nuance."
          value={linkedinBio}
          onChange={(e) => setLinkedinBio(e.target.value)}
        />
      </div>

      <div className="field">
        <label>Research Links (auto-scrape)</label>
        <textarea
          rows={3}
          placeholder="Paste 1-3 URLs (LinkedIn, news, blogs, JD) separated by space or newline"
          value={linkUrls}
          onChange={(e) => setLinkUrls(e.target.value)}
        />
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button className="btn btn-secondary" onClick={handleScrapeLinks} disabled={isScraping}>
            {isScraping ? 'Scraping…' : 'Fetch context from links'}
          </button>
          {scrapeMessage && (
            <div style={{ fontSize: '12px', color: 'var(--muted)', whiteSpace: 'pre-line' }}>{scrapeMessage}</div>
          )}
        </div>
        {linkContexts.length > 0 && (
          <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--muted)' }}>
            {linkContexts.map((ctx) => (
              <div key={ctx.url} style={{ marginBottom: '8px', padding: '10px', border: '1px solid var(--border)', borderRadius: '10px' }}>
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>{ctx.url}</div>
                <div style={{ marginTop: '4px', lineHeight: 1.5 }}>{ctx.preview}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="upload-zone" onClick={() => document.getElementById('cvInput')?.click()}>
        <input
          type="file"
          id="cvInput"
          style={{ display: 'none' }}
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileUpload}
        />
        <div className="upload-icon">📄</div>
        <div>
          Upload your CV / Resume{' '}
          <span style={{ color: 'var(--muted)' }}>(optional)</span>
        </div>
        <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted)' }}>
          {cvText ? '✅ File loaded' : 'TXT format — AI will extract relevant highlights'}
        </div>
      </div>

      <div className="field" style={{ marginTop: '24px' }}>
        <label>Additional Notes</label>
        <textarea
          rows={2}
          placeholder="Anything else to brief the AI on..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {!inlineMode && (
        <div className="btn-row">
          <button className="btn btn-ghost" onClick={() => goStep(1)}>
            ← Back
          </button>
          <button className="btn btn-primary" onClick={handleStartRehearsal}>
            Start Rehearsal →
          </button>
        </div>
      )}
    </div>
  );
}

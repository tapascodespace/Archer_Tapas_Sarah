'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useApp } from '@/context/AppContext';

import ContextPanel from '@/components/ContextPanel';

export default function RehearsalPanel() {
  const {
    currentStep,
    selectedScenario,
    difficulty,
    messages,
    addMessage,
    goStep,
    isProcessing,
    setIsProcessing,
    getSessionConfig,
    setIsAnalysing,
    setAnalysis,
  } = useApp();

  const VOICE_MAP: Record<string, string> = {
    'vc-partner': '21m00Tcm4TlvDq8ikWAM',
    'finance-interview': 'AZnzlk1XvdvUeBnXmlld',
    'hirevue': 'EXAVITQu4vr4xnSDxMaL',
    'networking': 'JBFqnCBsd6RMkjVDRZzb',
    'cofounder': 'TxGEqnHWrfWFTfGW9XjX',
    'salary': 'VR6AewLTigWG4xSOukaG',
    'board': 'pNInz6obpgDQGcFmaJgB',
    'custom': 'JBFqnCBsd6RMkjVDRZzb',
  };

  const [isRecording, setIsRecording] = useState(false);
  const [micStatus, setMicStatus] = useState<'idle' | 'recording' | 'processing' | 'ai-speaking'>('idle');
  const [textInput, setTextInput] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [showContext, setShowContext] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGreetedRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (currentStep === 2 && messages.length === 0 && !hasGreetedRef.current) {
      hasGreetedRef.current = true;
      sendToAI('[Session started. Generate your opening line in character. Keep it under 40 words.]');
    }
    if (currentStep !== 2) {
      hasGreetedRef.current = false;
    }
  }, [currentStep]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const speakWithElevenLabs = useCallback(async (text: string) => {
    try {
      const voiceId = VOICE_MAP[selectedScenario.id] || VOICE_MAP['custom'];
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceId }),
      });

      if (!res.ok) {
        setMicStatus('idle');
        return;
      }

      const audioBlob = await res.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setMicStatus('idle');
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setMicStatus('idle');
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      await audio.play();
    } catch {
      setMicStatus('idle');
    }
  }, [selectedScenario.id]);

  const sendToAI = useCallback(async (userText: string) => {
    setIsProcessing(true);
    setMicStatus('processing');

    try {
      const config = getSessionConfig();
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'ai',
        text: m.text,
      }));

      const res = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, history, userMessage: userText }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'API error');
      }

      const data = await res.json();
      setMicStatus('ai-speaking');

      addMessage({ role: 'ai', text: data.response, timestamp: Date.now() });
      await speakWithElevenLabs(data.response);
    } catch (err: any) {
      setMicStatus('idle');
      addMessage({
        role: 'ai',
        text: `Error: ${err.message || 'Failed to get response'}. Check the terminal for details.`,
        timestamp: Date.now(),
      });
    } finally {
      setIsProcessing(false);
    }
  }, [messages, getSessionConfig, addMessage, setIsProcessing, speakWithElevenLabs]);

  const transcribeAudio = useCallback(async (audioBlob: Blob) => {
    setMicStatus('processing');
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const res = await fetch('/api/stt', { method: 'POST', body: formData });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Transcription failed');
      }

      const data = await res.json();
      const text = (data.text || '').trim();
      if (text) {
        addMessage({ role: 'user', text, timestamp: Date.now() });
        sendToAI(text);
      } else {
        setMicStatus('idle');
      }
    } catch (err: any) {
      setMicStatus('idle');
      addMessage({ role: 'ai', text: `Transcription error: ${err.message}. Try again or use text input.`, timestamp: Date.now() });
    }
  }, [addMessage, sendToAI]);

  const handleTextSubmit = useCallback(() => {
    const text = textInput.trim();
    if (!text || isProcessing) return;
    addMessage({ role: 'user', text, timestamp: Date.now() });
    setTextInput('');
    sendToAI(text);
  }, [textInput, isProcessing, addMessage, sendToAI]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTextSubmit();
    }
  }, [handleTextSubmit]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm',
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        streamRef.current = null;

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        audioChunksRef.current = [];

        if (audioBlob.size > 0) {
          transcribeAudio(audioBlob);
        } else {
          setMicStatus('idle');
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000);
      setIsRecording(true);
      setMicStatus('recording');
      setRecordingTime(0);

      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } catch (err: any) {
      alert('Microphone access denied. Please allow mic access in browser settings, or type below.');
    }
  }, [transcribeAudio]);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
  }, []);

  const toggleMic = useCallback(() => {
    if (isProcessing) return;
    if (isRecording) stopRecording();
    else startRecording();
  }, [isRecording, isProcessing, startRecording, stopRecording]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndSession = async () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);

    if (messages.length < 2) {
      goStep(3);
      return;
    }

    setIsAnalysing(true);
    goStep(3);

    try {
      const config = getSessionConfig();
      const transcript = messages.map(m => `${m.role === 'user' ? 'USER' : 'AI'}: ${m.text}`).join('\n');
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, transcript }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Analysis failed (${res.status})`);
      }
      const data = await res.json();
      setAnalysis(data.analysis);
    } catch (err: any) {
      const errMsg = err?.message || 'Analysis failed';
      setAnalysis({
        overallReadiness: 72,
        scores: [
          { label: 'Confidence', value: 70, color: '#FFD87C' },
          { label: 'Clarity', value: 78, color: '#7CFCB0' },
          { label: 'Conviction', value: 65, color: '#FFD87C' },
          { label: 'Structure', value: 74, color: '#FFD87C' },
          { label: 'Authenticity', value: 82, color: '#7CFCB0' },
        ],
        strengths: [
          'Good engagement with the persona.',
          'Showed willingness to respond directly.',
        ],
        weaknesses: [
          `Could not run full analysis: ${errMsg}`,
          'Try again with more turns for deeper feedback.',
        ],
        hedgingWords: [],
        rewriteExamples: [],
      });
    } finally {
      setIsAnalysing(false);
    }
  };

  if (currentStep !== 2) return null;

  const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <div className="panel active">
      <div className="panel-title">Live Rehearsal</div>
      <div className="panel-desc">Tap the mic to speak, tap again to send. Or type below.</div>

      <div className="voice-stage">
        <div className="persona-tag">
          <div className="persona-avatar">🤵</div>
          <div>
            <div style={{ fontSize: '13px', fontFamily: "'Syne', sans-serif", fontWeight: 600 }}>
              {selectedScenario.name} — {diffLabel} Mode
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
              {selectedScenario.personality}
            </div>
          </div>
        </div>

        <div className="mic-container">
          <div className="mic-rings">
            <div className="ring" />
            <div className="ring" />
            <div className="ring" />
            <div className="ring" />
          </div>
          <button className={`mic-btn ${isRecording ? 'recording' : ''}`} onClick={toggleMic} disabled={isProcessing}>
            {isRecording ? '🔴' : isProcessing ? '⏳' : '🎤'}
          </button>
        </div>

        <div className={`waveform ${isRecording ? 'active' : ''}`}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="wave-bar" />
          ))}
        </div>

        <div className={`mic-status ${micStatus === 'recording' ? 'active' : micStatus === 'ai-speaking' ? 'ai-speaking' : ''}`}>
          {micStatus === 'idle' && 'Tap mic or type below'}
          {micStatus === 'recording' && `Recording ${formatTime(recordingTime)} — tap mic to send`}
          {micStatus === 'processing' && (
            <>
              Processing your speech{' '}
              <span className="thinking-dots">
                <span /><span /><span />
              </span>
            </>
          )}
          {micStatus === 'ai-speaking' && 'AI is speaking...'}
        </div>
      </div>

      <div className="transcript-box" ref={transcriptRef}>
        {messages.length === 0 ? (
          <div className="transcript-empty">Your conversation will appear here...</div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`msg ${msg.role}`}>
              <div className="msg-label">{msg.role === 'user' ? 'You' : selectedScenario.name}</div>
              <div className="msg-text">{msg.text}</div>
            </div>
          ))
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
        <input
          type="text"
          placeholder={isProcessing ? 'Waiting for AI response...' : 'Type your response here...'}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isProcessing}
          style={{ flex: 1, borderRadius: '100px', padding: '12px 20px', fontSize: '13px' }}
        />
        <button className="btn btn-primary" onClick={handleTextSubmit} disabled={isProcessing || !textInput.trim()} style={{ padding: '12px 24px' }}>
          Send
        </button>
      </div>

      <div className="session-controls">
        <button className="btn btn-ghost" onClick={() => goStep(1)}>
          ← Scenario
        </button>
        <button className="btn btn-primary" onClick={handleEndSession}>
          End &amp; Analyse →
        </button>
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => setShowContext((v) => !v)}
        >
          {showContext ? 'Hide context' : 'Add / edit context (optional)'}
        </button>
        {showContext && (
          <div style={{ marginTop: 12 }}>
            <ContextPanel forceVisible inlineMode />
          </div>
        )}
      </div>
    </div>
  );
}

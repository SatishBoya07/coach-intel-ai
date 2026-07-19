'use client';

import { useState } from 'react';
import { SAMPLE_CONVERSATION } from '@/lib/constants';

export default function InputScreen({ onSubmit, isLoading }) {
  const [transcript, setTranscript] = useState('');
  const [isLiveMode, setIsLiveMode] = useState(false);

  const handleLoadSample = () => {
    setTranscript(SAMPLE_CONVERSATION);
  };

  const handleSubmit = () => {
    if (!transcript.trim()) return;
    onSubmit(transcript, isLiveMode);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl animate-fade-in-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 mb-4 shadow-lg shadow-indigo-900/30">
            <span className="text-2xl">🧠</span>
          </div>
          <h1 className="text-2xl font-bold text-[#e4e7ec] tracking-tight">
            Client Intelligence Platform
          </h1>
          <p className="text-sm text-[#8b92a8] mt-2 max-w-md mx-auto">
            Paste a client-coach chat transcript to extract structured, evidence-grounded intelligence with AI analysis.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-[#2d3348] bg-[#1a1d27] p-6 shadow-xl">
          {/* Mode Toggle */}
          <div className="flex items-center justify-between mb-4">
            <label className="text-xs font-semibold text-[#8b92a8] uppercase tracking-wider">Mode</label>
            <div className="flex items-center gap-3 bg-[#0f1117] rounded-lg p-1 border border-[#2d3348]">
              <button
                onClick={() => setIsLiveMode(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer
                  ${!isLiveMode
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-[#8b92a8] hover:text-[#c4c9db]'
                  }`}
                id="verified-mode-btn"
              >
                ✅ Verified Mode
              </button>
              <button
                onClick={() => setIsLiveMode(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer
                  ${isLiveMode
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-[#8b92a8] hover:text-[#c4c9db]'
                  }`}
                id="live-mode-btn"
              >
                ⚡ Live API
              </button>
            </div>
          </div>

          {!isLiveMode && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-indigo-950/30 border border-indigo-800/30 text-xs text-indigo-300">
              Verified Mode: uses a manually verified sample analysis — no API key needed.
            </div>
          )}

          {/* Textarea */}
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Paste your client-coach chat transcript here..."
            className="w-full h-56 px-4 py-3 text-sm bg-[#0f1117] border border-[#2d3348] rounded-lg text-[#e4e7ec] placeholder:text-[#555b70] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 resize-y font-mono leading-relaxed"
            id="transcript-input"
          />

          {/* Actions */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleSubmit}
              disabled={isLoading || !transcript.trim()}
              className="flex-1 px-4 py-2.5 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-900/30 animate-pulse-glow cursor-pointer"
              id="analyze-btn"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                '🔍 Analyze Transcript'
              )}
            </button>
            <button
              onClick={handleLoadSample}
              className="px-4 py-2.5 text-sm font-medium bg-[#242836] text-[#8b92a8] rounded-lg hover:bg-[#2d3348] hover:text-[#c4c9db] border border-[#2d3348] transition-all cursor-pointer"
              id="load-sample-btn"
            >
              📋 Load Sample
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

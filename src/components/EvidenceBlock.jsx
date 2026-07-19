'use client';

import { useState } from 'react';

export default function EvidenceBlock({ evidence = [], warnings = [] }) {
  const [expanded, setExpanded] = useState(false);

  if (evidence.length === 0 && warnings.length === 0) return null;

  return (
    <div className="mt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-xs font-medium text-[#8b92a8] hover:text-[#c4c9db] transition-colors cursor-pointer group"
        id="evidence-toggle"
      >
        <svg
          className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="group-hover:underline">
          Evidence ({evidence.length} quote{evidence.length !== 1 ? 's' : ''})
        </span>
        {warnings.length > 0 && (
          <span className="text-amber-400 text-[10px] font-semibold">
            {warnings.length} warning{warnings.length !== 1 ? 's' : ''}
          </span>
        )}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
          {/* Warnings */}
          {warnings.map((warning, idx) => (
            <div
              key={`warning-${idx}`}
              className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-300 text-xs"
            >
              <span className="mt-0.5 shrink-0">⚠</span>
              <span>{warning}</span>
            </div>
          ))}

          {/* Evidence quotes */}
          {evidence.map((quote, idx) => (
            <div
              key={`quote-${idx}`}
              className="relative pl-4 pr-3 py-2 text-xs text-[#b0b6c8] bg-[#1e2230] rounded-lg border-l-2 border-indigo-500/50 italic leading-relaxed"
            >
              <span className="text-indigo-400 font-bold not-italic mr-1">"</span>
              {quote}
              <span className="text-indigo-400 font-bold not-italic ml-1">"</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import StatusBadge from './StatusBadge';
import EvidenceBlock from './EvidenceBlock';
import ReviewControls from './ReviewControls';

export default function RiskFlagsCard({ flags, guardrailResults, reviewState, onReview }) {
  if (!flags || flags.length === 0) return null;

  return (
    <div
      className="animate-fade-in-up rounded-xl border-2 border-red-700/60 bg-gradient-to-br from-red-950/40 via-[#1a1d27] to-[#1a1d27] shadow-lg shadow-red-950/20"
      id="risk-flags-card"
    >
      <div className="p-5">
        {/* Header with alert icon */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-red-900/50 border border-red-700/40">
            <span className="text-xl">🚨</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-red-300 tracking-tight">
              Risk / Attention Flags
            </h2>
            <p className="text-[11px] text-red-400/70 mt-0.5">
              {flags.length} flag{flags.length !== 1 ? 's' : ''} requiring coach attention
            </p>
          </div>
        </div>

        {/* Flag items */}
        <div className="space-y-3">
          {flags.map((flag, idx) => {
            const guardrail = guardrailResults?.[idx] || {};
            const status = guardrail.correctedStatus || flag.status;
            const warnings = guardrail.warnings || [];

            return (
              <div
                key={idx}
                className="p-3 rounded-lg bg-red-950/20 border border-red-800/30 hover:border-red-700/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 flex-1">
                    <span className="text-red-400/70 mt-0.5 shrink-0 text-sm">▸</span>
                    <p className="text-sm text-red-100/90 leading-relaxed">{flag.item}</p>
                  </div>
                  <StatusBadge status={status} small />
                </div>
                <div className="ml-5">
                  <EvidenceBlock evidence={flag.evidence || []} warnings={warnings} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Review controls */}
        <ReviewControls
          sectionKey="risk_attention_flags"
          reviewState={reviewState}
          onReview={onReview}
        />
      </div>
    </div>
  );
}

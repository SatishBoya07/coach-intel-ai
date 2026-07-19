'use client';

import { useState } from 'react';
import StatusBadge from './StatusBadge';
import EvidenceBlock from './EvidenceBlock';
import ReviewControls from './ReviewControls';

export default function ListSectionCard({
  title,
  items,
  sectionKey,
  guardrailResults,
  reviewState,
  onReview,
  icon,
}) {
  return (
    <div
      className={`card-stagger animate-fade-in-up opacity-0 rounded-xl border transition-all duration-300 hover:border-[#3d4460]
        ${reviewState?.[sectionKey]?.action === 'approved' ? 'border-emerald-800/50 bg-[#1a1d27]/80' : ''}
        ${reviewState?.[sectionKey]?.action === 'rejected' ? 'border-red-800/50 bg-[#1a1d27]/80' : ''}
        ${reviewState?.[sectionKey]?.action === 'edited' ? 'border-blue-800/50 bg-[#1a1d27]/80' : ''}
        ${!reviewState?.[sectionKey] ? 'border-[#2d3348] bg-[#1a1d27]' : ''}
      `}
      id={`section-card-${sectionKey}`}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-4">
          {icon && <span className="text-lg">{icon}</span>}
          <h3 className="text-sm font-semibold text-[#e4e7ec] tracking-tight">{title}</h3>
        </div>

        {/* Items */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const guardrail = guardrailResults?.[idx] || {};
            const status = guardrail.correctedStatus || item.status;
            const warnings = guardrail.warnings || [];

            return (
              <div
                key={idx}
                className="pl-4 py-2 border-l-2 border-[#2d3348] hover:border-indigo-500/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-[#b0b6c8] leading-relaxed flex-1">{item.item}</p>
                  <StatusBadge status={status} small />
                </div>
                <EvidenceBlock evidence={item.evidence || []} warnings={warnings} />
              </div>
            );
          })}
        </div>

        {/* Review controls */}
        <ReviewControls
          sectionKey={sectionKey}
          reviewState={reviewState}
          onReview={onReview}
        />
      </div>
    </div>
  );
}

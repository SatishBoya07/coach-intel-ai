'use client';

import { useState } from 'react';
import StatusBadge from './StatusBadge';
import EvidenceBlock from './EvidenceBlock';
import ReviewControls from './ReviewControls';

export default function SectionCard({
  title,
  field,
  sectionKey,
  guardrailResult,
  reviewState,
  onReview,
  onEditValue,
  icon,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedValue, setEditedValue] = useState(field.value || '');

  const status = guardrailResult?.correctedStatus || field.status;
  const warnings = guardrailResult?.warnings || [];
  const currentReview = reviewState?.[sectionKey];

  const handleSaveEdit = () => {
    onEditValue(sectionKey, editedValue);
    onReview(sectionKey, { action: 'edited', editedValue });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedValue(field.value || '');
    setIsEditing(false);
  };

  // Enable editing when review action is "edit"
  const handleReview = (key, review) => {
    if (review.action === 'edited' && !isEditing) {
      setIsEditing(true);
    }
    onReview(key, review);
  };

  return (
    <div
      className={`card-stagger animate-fade-in-up opacity-0 rounded-xl border transition-all duration-300 hover:border-[#3d4460]
        ${currentReview?.action === 'approved' ? 'border-emerald-800/50 bg-[#1a1d27]/80' : ''}
        ${currentReview?.action === 'rejected' ? 'border-red-800/50 bg-[#1a1d27]/80' : ''}
        ${currentReview?.action === 'edited' ? 'border-blue-800/50 bg-[#1a1d27]/80' : ''}
        ${!currentReview ? 'border-[#2d3348] bg-[#1a1d27]' : ''}
      `}
      id={`section-card-${sectionKey}`}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            {icon && <span className="text-lg">{icon}</span>}
            <h3 className="text-sm font-semibold text-[#e4e7ec] tracking-tight">{title}</h3>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Value */}
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={editedValue}
              onChange={(e) => setEditedValue(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#0f1117] border border-blue-700/50 rounded-lg text-[#e4e7ec] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-y min-h-[80px]"
              rows={3}
              id={`edit-textarea-${sectionKey}`}
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="px-3 py-1 text-xs font-medium bg-[#242836] text-[#8b92a8] rounded-lg hover:bg-[#2d3348] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#b0b6c8] leading-relaxed">{field.value}</p>
        )}

        {/* Confidence note */}
        {field.confidence_note && (
          <p className="mt-2 text-xs text-[#6b7294] italic">
            ℹ {field.confidence_note}
          </p>
        )}

        {/* Evidence */}
        <EvidenceBlock evidence={field.evidence || []} warnings={warnings} />

        {/* Review controls */}
        <ReviewControls
          sectionKey={sectionKey}
          reviewState={reviewState}
          onReview={handleReview}
        />
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';

export default function ReviewControls({ sectionKey, reviewState, onReview }) {
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const currentReview = reviewState?.[sectionKey];
  const currentAction = currentReview?.action;

  const handleApprove = () => {
    onReview(sectionKey, { action: 'approved' });
    setShowRejectInput(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    onReview(sectionKey, { action: 'edited' });
    setShowRejectInput(false);
  };

  const handleReject = () => {
    if (showRejectInput && rejectReason.trim()) {
      onReview(sectionKey, { action: 'rejected', reason: rejectReason.trim() });
      setShowRejectInput(false);
      setRejectReason('');
    } else {
      setShowRejectInput(true);
    }
  };

  const handleCancelReject = () => {
    setShowRejectInput(false);
    setRejectReason('');
  };

  return (
    <div className="mt-4 pt-3 border-t border-[#2d3348]">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] uppercase tracking-wider text-[#8b92a8] font-semibold mr-1">Review:</span>

        {/* Approve button */}
        <button
          onClick={handleApprove}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 cursor-pointer
            ${currentAction === 'approved'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'bg-[#242836] text-[#8b92a8] hover:bg-emerald-900/40 hover:text-emerald-300 border border-[#2d3348] hover:border-emerald-700'
            }`}
          id={`approve-${sectionKey}`}
        >
          ✓ Approve
        </button>

        {/* Edit button */}
        <button
          onClick={handleEdit}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 cursor-pointer
            ${currentAction === 'edited'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
              : 'bg-[#242836] text-[#8b92a8] hover:bg-blue-900/40 hover:text-blue-300 border border-[#2d3348] hover:border-blue-700'
            }`}
          id={`edit-${sectionKey}`}
        >
          ✎ Edit
        </button>

        {/* Reject button */}
        <button
          onClick={handleReject}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 cursor-pointer
            ${currentAction === 'rejected'
              ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
              : 'bg-[#242836] text-[#8b92a8] hover:bg-red-900/40 hover:text-red-300 border border-[#2d3348] hover:border-red-700'
            }`}
          id={`reject-${sectionKey}`}
        >
          ✕ Reject
        </button>

        {/* Current status indicator */}
        {currentAction && (
          <span className={`text-[10px] font-semibold uppercase ml-2
            ${currentAction === 'approved' ? 'text-emerald-400' : ''}
            ${currentAction === 'edited' ? 'text-blue-400' : ''}
            ${currentAction === 'rejected' ? 'text-red-400' : ''}
          `}>
            {currentAction === 'approved' && '● Approved'}
            {currentAction === 'edited' && '● Edited'}
            {currentAction === 'rejected' && `● Rejected: ${currentReview.reason || ''}`}
          </span>
        )}
      </div>

      {/* Reject reason input */}
      {showRejectInput && currentAction !== 'rejected' && (
        <div className="mt-2 flex items-center gap-2 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
          <input
            type="text"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleReject()}
            placeholder="Reason for rejection (required)..."
            className="flex-1 px-3 py-1.5 text-xs bg-[#1a1d27] border border-red-800/50 rounded-lg text-[#e4e7ec] placeholder:text-[#555b70] focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/30"
            autoFocus
            id={`reject-reason-${sectionKey}`}
          />
          <button
            onClick={handleReject}
            disabled={!rejectReason.trim()}
            className="px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Confirm
          </button>
          <button
            onClick={handleCancelReject}
            className="px-3 py-1.5 text-xs font-medium bg-[#242836] text-[#8b92a8] rounded-lg hover:bg-[#2d3348] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

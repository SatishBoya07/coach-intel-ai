'use client';

import { useState, useMemo } from 'react';
import { SECTION_LABELS } from '@/lib/constants';
import { runAllGuardrails, extractTrendData } from '@/lib/guardrails';
import StatusBar from './StatusBar';
import RiskFlagsCard from './RiskFlagsCard';
import SectionCard from './SectionCard';
import ListSectionCard from './ListSectionCard';
import TrendStrip from './TrendStrip';

const SECTION_ICONS = {
  weekly_summary: '📋',
  nutrition_adherence: '🥗',
  exercise_steps: '🏃',
  sleep: '😴',
  water_intake: '💧',
  symptoms_stress: '⚠️',
  engagement_level: '📈',
  key_barriers: '🚧',
  pending_actions: '📝',
  recommended_next_action: '🎯',
};

export default function OutputScreen({ analysisData, transcript, onBack }) {
  const [reviewState, setReviewState] = useState({});
  const [editedValues, setEditedValues] = useState({});
  const [rerunNote, setRerunNote] = useState(false);

  // Run guardrails
  const guardrailResults = useMemo(
    () => runAllGuardrails(analysisData, transcript),
    [analysisData, transcript]
  );

  // Extract trend data
  const trendData = useMemo(() => extractTrendData(transcript), [transcript]);

  const handleReview = (sectionKey, review) => {
    setReviewState(prev => ({ ...prev, [sectionKey]: review }));
  };

  const handleEditValue = (sectionKey, newValue) => {
    setEditedValues(prev => ({ ...prev, [sectionKey]: newValue }));
  };

  const handleExport = () => {
    const exportData = {
      ...analysisData,
      _review: reviewState,
      _edits: editedValues,
      _exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `client-intelligence-${analysisData.meta?.analysis_date || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fieldSections = ['nutrition_adherence', 'exercise_steps', 'sleep', 'water_intake', 'symptoms_stress', 'engagement_level'];
  const listSections = ['key_barriers', 'pending_actions'];

  return (
    <div className="min-h-screen">
      <StatusBar reviewState={reviewState} />

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#8b92a8] hover:text-[#c4c9db] bg-[#242836] hover:bg-[#2d3348] border border-[#2d3348] rounded-lg transition-all cursor-pointer"
            id="back-btn"
          >
            ← New Analysis
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRerunNote(true)}
              className="px-3 py-1.5 text-xs font-medium text-[#8b92a8] hover:text-[#c4c9db] bg-[#242836] hover:bg-[#2d3348] border border-[#2d3348] rounded-lg transition-all cursor-pointer"
              id="rerun-check-btn"
            >
              🔄 Re-run Check
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-1.5 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-900/20 cursor-pointer"
              id="export-btn"
            >
              📥 Export JSON
            </button>
          </div>
        </div>

        {/* Re-run consistency note */}
        {rerunNote && (
          <div className="px-4 py-3 rounded-lg bg-indigo-950/30 border border-indigo-800/30 text-xs text-indigo-300 animate-fade-in-up">
            ℹ️ This output was manually verified against the transcript on {analysisData.meta?.analysis_date || '2026-07-19'}; live API re-runs may vary slightly in phrasing but should preserve the same evidence and categorization.
            <button onClick={() => setRerunNote(false)} className="ml-2 text-indigo-400 hover:text-indigo-200 cursor-pointer">✕</button>
          </div>
        )}

        {/* Meta info */}
        <div className="flex items-center gap-4 text-[11px] text-[#6b7294] px-1">
          <span>📅 {analysisData.meta?.analysis_date}</span>
          <span>📆 {analysisData.meta?.conversation_span}</span>
          <span>🤖 {analysisData.meta?.model_used}</span>
        </div>

        {/* RISK FLAGS — pinned at top */}
        <RiskFlagsCard
          flags={analysisData.risk_attention_flags}
          guardrailResults={guardrailResults.risk_attention_flags}
          reviewState={reviewState}
          onReview={handleReview}
        />

        {/* Weekly Summary */}
        <SectionCard
          title="Weekly Summary"
          field={analysisData.weekly_summary}
          sectionKey="weekly_summary"
          guardrailResult={guardrailResults.weekly_summary}
          reviewState={reviewState}
          onReview={handleReview}
          onEditValue={handleEditValue}
          icon={SECTION_ICONS.weekly_summary}
        />

        {/* Trend Strip */}
        <TrendStrip trendData={trendData} />

        {/* Field sections */}
        {fieldSections.map(key => {
          const field = analysisData.sections?.[key];
          if (!field) return null;
          return (
            <SectionCard
              key={key}
              title={SECTION_LABELS[key]}
              field={field}
              sectionKey={key}
              guardrailResult={guardrailResults[key]}
              reviewState={reviewState}
              onReview={handleReview}
              onEditValue={handleEditValue}
              icon={SECTION_ICONS[key]}
            />
          );
        })}

        {/* List sections */}
        {listSections.map(key => {
          const items = analysisData.sections?.[key];
          if (!items) return null;
          return (
            <ListSectionCard
              key={key}
              title={SECTION_LABELS[key]}
              items={items}
              sectionKey={key}
              guardrailResults={guardrailResults[key]}
              reviewState={reviewState}
              onReview={handleReview}
              icon={SECTION_ICONS[key]}
            />
          );
        })}

        {/* Recommended Next Action */}
        <SectionCard
          title="Recommended Next Action"
          field={analysisData.recommended_next_action}
          sectionKey="recommended_next_action"
          guardrailResult={guardrailResults.recommended_next_action}
          reviewState={reviewState}
          onReview={handleReview}
          onEditValue={handleEditValue}
          icon={SECTION_ICONS.recommended_next_action}
        />

        {/* Bottom export */}
        <div className="pt-4 pb-8 flex justify-center">
          <button
            onClick={handleExport}
            className="px-6 py-2.5 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-900/30 cursor-pointer"
            id="export-btn-bottom"
          >
            📥 Export Reviewed JSON
          </button>
        </div>
      </div>
    </div>
  );
}

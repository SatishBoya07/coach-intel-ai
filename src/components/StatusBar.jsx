'use client';

export default function StatusBar({ reviewState }) {
  const reviews = Object.values(reviewState || {});
  const approved = reviews.filter(r => r.action === 'approved').length;
  const edited = reviews.filter(r => r.action === 'edited').length;
  const rejected = reviews.filter(r => r.action === 'rejected').length;
  const total = reviews.length;

  return (
    <div className="sticky top-0 z-30 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#2d3348] px-4 py-3" id="status-bar">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="text-emerald-400">{approved} Approved</span>
          <span className="text-[#2d3348]">·</span>
          <span className="text-blue-400">{edited} Edited</span>
          <span className="text-[#2d3348]">·</span>
          <span className="text-red-400">{rejected} Rejected</span>
          {total > 0 && (
            <>
              <span className="text-[#2d3348]">·</span>
              <span className="text-[#8b92a8]">{total} / 11 reviewed</span>
            </>
          )}
        </div>
        <div className="w-32 h-1.5 bg-[#242836] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(total / 11) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

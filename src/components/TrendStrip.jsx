'use client';

export default function TrendStrip({ trendData }) {
  if (!trendData) return null;

  const metrics = [
    { key: 'steps', label: 'Steps', unit: '', color: '#6366f1', maxRef: 10000 },
    { key: 'sleep', label: 'Sleep (hrs)', unit: 'h', color: '#8b5cf6', maxRef: 9 },
    { key: 'water', label: 'Water (L)', unit: 'L', color: '#06b6d4', maxRef: 5 },
  ];

  return (
    <div className="animate-fade-in-up rounded-xl border border-[#2d3348] bg-[#1a1d27] p-5" id="trend-strip">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="text-lg">📊</span>
        <h3 className="text-sm font-semibold text-[#e4e7ec] tracking-tight">Trend Strip</h3>
        <span className="text-[10px] text-[#6b7294] ml-1">(only days with reported numbers)</span>
      </div>

      <div className="space-y-4">
        {metrics.map(({ key, label, unit, color, maxRef }) => {
          const data = trendData[key] || [];
          const values = data.filter(d => d.value !== null);
          if (values.length === 0) {
            return (
              <div key={key} className="flex items-center gap-3">
                <span className="text-xs text-[#8b92a8] w-24 shrink-0">{label}</span>
                <span className="text-xs text-[#555b70] italic">No data reported</span>
              </div>
            );
          }

          const maxVal = Math.max(...values.map(d => d.value), maxRef);

          return (
            <div key={key}>
              <span className="text-xs text-[#8b92a8] font-medium">{label}</span>
              <div className="flex items-end gap-1 mt-1.5 h-10">
                {data.map((d, idx) => {
                  const prev = idx > 0 ? data[idx - 1]?.value : null;
                  let barColor = color;
                  if (d.value !== null && prev !== null) {
                    if (d.value > prev) barColor = '#22c55e';
                    else if (d.value < prev) barColor = '#ef4444';
                  }

                  if (d.value === null) {
                    return (
                      <div key={d.day} className="flex flex-col items-center" style={{ width: '36px' }}>
                        <div className="w-5 h-full flex items-end justify-center">
                          <div className="w-5 h-1 rounded bg-[#2d3348]" title={`Day ${d.day}: no data`} />
                        </div>
                        <span className="text-[9px] text-[#555b70] mt-1">D{d.day}</span>
                      </div>
                    );
                  }

                  const height = Math.max((d.value / maxVal) * 36, 4);
                  return (
                    <div key={d.day} className="flex flex-col items-center" style={{ width: '36px' }}>
                      <div className="w-5 flex items-end justify-center" style={{ height: '36px' }}>
                        <div
                          className="w-5 rounded-t transition-all duration-500"
                          style={{ height: `${height}px`, backgroundColor: barColor }}
                          title={`Day ${d.day}: ${d.value}${unit}`}
                        />
                      </div>
                      <span className="text-[9px] text-[#8b92a8] mt-1 font-medium">{d.value}{unit}</span>
                      <span className="text-[9px] text-[#555b70]">D{d.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

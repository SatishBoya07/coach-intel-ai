'use client';

import { STATUS_CONFIG } from '@/lib/constants';

export default function StatusBadge({ status, small = false }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.missing_data;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide uppercase whitespace-nowrap
        ${small ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'}
        ${config.bg} ${config.text} border ${config.border}`}
    >
      <span className={`inline-block rounded-full ${small ? 'w-1.5 h-1.5' : 'w-2 h-2'} ${config.dot}`} />
      {config.label}
    </span>
  );
}

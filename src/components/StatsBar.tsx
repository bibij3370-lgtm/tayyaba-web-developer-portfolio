import React from 'react';
import { Code2, MonitorSmartphone, Sparkles, UserCheck } from 'lucide-react';
import { STATS, type StatMetric } from '../data/portfolioData';

function StatIcon({ iconKey }: { iconKey: StatMetric['iconKey'] }) {
  const iconClass = 'w-5 h-5 text-[#E5D3A8] shrink-0';
  switch (iconKey) {
    case 'projects':
      return <Code2 className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'responsive':
      return <MonitorSmartphone className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'creative':
      return <Sparkles className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'client':
      return <UserCheck className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
  }
}

export function StatsBar() {
  return (
    <section
      aria-label="Key Highlights"
      className="bg-[#6F7463] text-[#F5F0E8] border-y border-[#585D4E]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-7">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 lg:gap-0 lg:divide-x lg:divide-[#F5F0E8]/20">
          {STATS.map((stat) => (
            <div
              key={stat.id}
              className="flex items-center justify-start lg:justify-center gap-3.5 px-2 lg:px-6"
            >
              <div className="w-10 h-10 rounded-full border border-[#E5D3A8]/35 flex items-center justify-center shrink-0">
                <StatIcon iconKey={stat.iconKey} />
              </div>
              <div>
                <p className="font-serif-display text-2xl sm:text-[1.75rem] font-medium leading-none tracking-tight text-[#FAF7F0] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#E9E4D8]/90">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

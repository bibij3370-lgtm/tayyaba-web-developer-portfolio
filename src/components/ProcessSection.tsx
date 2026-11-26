import React from 'react';
import { Code2, Compass, Layers, PenTool, Rocket } from 'lucide-react';
import { PROCESS_STEPS, type ProcessStep } from '../data/portfolioData';

function ProcessIcon({ iconKey }: { iconKey: ProcessStep['iconKey'] }) {
  const props = {
    className: 'w-5 h-5 text-[#4E5344]',
    strokeWidth: 1.5,
    'aria-hidden': true as const,
  };
  switch (iconKey) {
    case 'discover':
      return <Compass {...props} />;
    case 'plan':
      return <Layers {...props} />;
    case 'design':
      return <PenTool {...props} />;
    case 'develop':
      return <Code2 {...props} />;
    case 'deliver':
      return <Rocket {...props} />;
  }
}

export function ProcessSection() {
  return (
    <section
      id="process"
      className="py-16 sm:py-20 lg:py-24 border-b border-[#282B23]/10"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Centered Header with Flanking Lines (matching reference) */}
        <div className="flex items-center justify-center gap-5 mb-14">
          <span className="hidden sm:block h-[1px] w-20 bg-[#282B23]/20" aria-hidden="true" />
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal tracking-[0.04em] uppercase text-[#282B23] text-center">
            My Development Process
          </h2>
          <span className="hidden sm:block h-[1px] w-20 bg-[#282B23]/20" aria-hidden="true" />
        </div>

        {/* Horizontal 5-Step Process Grid */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
          {/* Desktop Connecting Line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[10%] right-[10%] h-[1px] bg-[#282B23]/12 pointer-events-none"
          />

          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative flex flex-col items-center text-center px-3"
            >
              <span className="text-[11px] font-medium tracking-[0.18em] text-[#9E824D] tabular-nums mb-2">
                {item.step}
              </span>

              <div className="relative z-10 w-16 h-16 rounded-full bg-[#FBF8F3] border border-[#282B23]/15 flex items-center justify-center shadow-[0_6px_16px_rgba(40,43,35,0.05)]">
                <ProcessIcon iconKey={item.iconKey} />
              </div>

              <h3 className="mt-5 text-xs font-semibold tracking-[0.18em] uppercase text-[#282B23]">
                {item.step} — {item.title}
              </h3>

              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#585C50] max-w-[230px]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

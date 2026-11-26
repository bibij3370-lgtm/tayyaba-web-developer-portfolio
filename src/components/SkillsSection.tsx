import React from 'react';
import {
  Atom,
  Braces,
  Code2,
  Cpu,
  FileCode2,
  Gauge,
  GitBranch,
  Github,
  Layers,
  LayoutGrid,
  MonitorSmartphone,
  Wind,
} from 'lucide-react';
import { SKILLS, type SkillItem } from '../data/portfolioData';

function SkillMedallionIcon({ iconKey }: { iconKey: SkillItem['iconKey'] }) {
  const props = { className: 'w-5 h-5', strokeWidth: 1.6, 'aria-hidden': true as const };
  switch (iconKey) {
    case 'html':
      return <FileCode2 {...props} />;
    case 'css':
      return <Code2 {...props} />;
    case 'js':
      return <Braces {...props} />;
    case 'react':
      return <Atom {...props} />;
    case 'nextjs':
      return <Cpu {...props} />;
    case 'tailwind':
      return <Wind {...props} />;
    case 'bootstrap':
      return <Layers {...props} />;
    case 'git':
      return <GitBranch {...props} />;
    case 'github':
      return <Github {...props} />;
    case 'responsive':
      return <MonitorSmartphone {...props} />;
    case 'ui':
      return <LayoutGrid {...props} />;
    case 'performance':
      return <Gauge {...props} />;
  }
}

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="py-16 sm:py-20 bg-[#EFEAE0] border-b border-[#282B23]/10"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#6B705F] mb-2">
              Technical Stack
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal tracking-[0.04em] uppercase text-[#282B23]">
              Skills &amp; Technologies
            </h2>
          </div>
          <p className="text-sm text-[#585C50] max-w-md">
            Core frontend languages, frameworks, and web craft disciplines used
            to build fast, accessible interfaces.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-8">
          {SKILLS.map((skill) => (
            <div
              key={skill.id}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative w-16 h-16 rounded-full bg-[#4E5344] text-[#F5F0E8] flex items-center justify-center shadow-[0_8px_20px_rgba(40,43,35,0.1)] ring-1 ring-[#B79C66]/45 ring-offset-4 ring-offset-[#EFEAE0] transition-transform duration-200 group-hover:-translate-y-1 group-hover:bg-[#3B3F33]">
                <SkillMedallionIcon iconKey={skill.iconKey} />
              </div>

              <h3 className="mt-4 text-xs font-medium tracking-[0.14em] uppercase text-[#282B23]">
                {skill.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#6B705F]">
                {skill.category}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

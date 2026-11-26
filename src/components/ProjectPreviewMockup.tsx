import React, { useState } from 'react';
import type { PortfolioProject } from '../types/portfolio';

interface ProjectPreviewMockupProps {
  project: PortfolioProject;
  size?: 'card' | 'modal';
}

export function ProjectPreviewMockup({
  project,
  size = 'card',
}: ProjectPreviewMockupProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.image_url && !imgFailed) {
    return (
      <img
        src={project.image_url}
        alt={`${project.title} preview mockup`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }

  const toneMap = {
    olive: {
      canvas: 'bg-[#767B6A]',
      browserBg: 'bg-[#F7F3EC]',
      accent: 'bg-[#5A5F4F]',
      softAccent: 'bg-[#D7CCB6]',
    },
    charcoal: {
      canvas: 'bg-[#3B3F35]',
      browserBg: 'bg-[#F5F1EA]',
      accent: 'bg-[#2C2F27]',
      softAccent: 'bg-[#C4B087]',
    },
    sand: {
      canvas: 'bg-[#D8CFC0]',
      browserBg: 'bg-[#FAF7F2]',
      accent: 'bg-[#6F7463]',
      softAccent: 'bg-[#B79C66]',
    },
    stone: {
      canvas: 'bg-[#B9B3A4]',
      browserBg: 'bg-[#F8F5EE]',
      accent: 'bg-[#4E5344]',
      softAccent: 'bg-[#D3C4A3]',
    },
  };

  const toneStyles = toneMap[project.accent_tone] || toneMap.olive;
  const isModal = size === 'modal';

  return (
    <div
      className={`w-full h-full ${toneStyles.canvas} p-4 sm:p-5 flex items-center justify-center overflow-hidden select-none`}
    >
      <div
        className={`w-full ${
          isModal ? 'max-w-[540px] h-[270px] sm:h-[310px]' : 'h-full'
        } ${toneStyles.browserBg} rounded-t-md shadow-[0_14px_30px_rgba(20,22,18,0.18)] border border-black/10 overflow-hidden flex flex-col transition-transform duration-300 group-hover:-translate-y-0.5`}
      >
        <div className="h-5 px-2.5 border-b border-black/8 flex items-center justify-between bg-white/60 shrink-0">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B79C66]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F7463]/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#282B23]/25" />
          </div>
          <span className="text-[8px] tracking-[0.14em] uppercase text-[#585C50] truncate max-w-[180px]">
            {project.title}
          </span>
          <span className="w-4" aria-hidden="true" />
        </div>

        <div className="flex-1 p-3 sm:p-4 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between border-b border-black/8 pb-2">
            <span className="font-serif-display text-[11px] font-semibold tracking-wide text-[#282B23] truncate">
              {project.title}
            </span>
            <div className="flex items-center gap-2 text-[7px] uppercase tracking-[0.14em] text-[#585C50]">
              <span>Work</span>
              <span>About</span>
              <span>Contact</span>
            </div>
          </div>

          {project.mockup_variant === 'dashboard' || project.mockup_variant === 'webapp' ? (
            <div className="flex-1 grid grid-cols-12 gap-2.5 pt-2.5">
              <div className="col-span-3 bg-[#EDE7DC] p-2 rounded-xs flex flex-col gap-1.5">
                <div className={`h-2 w-10 ${toneStyles.accent} rounded-xs`} />
                <div className="h-1.5 w-8 bg-black/15 rounded-xs" />
                <div className="h-1.5 w-9 bg-black/10 rounded-xs" />
                <div className="h-1.5 w-7 bg-black/10 rounded-xs" />
              </div>
              <div className="col-span-9 flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="bg-white p-1.5 border border-black/8">
                    <div className="text-[7px] text-[#6F7463] uppercase">Active</div>
                    <div className="font-serif-display text-xs font-semibold text-[#282B23]">24</div>
                  </div>
                  <div className="bg-white p-1.5 border border-black/8">
                    <div className="text-[7px] text-[#6F7463] uppercase">Tasks</div>
                    <div className="font-serif-display text-xs font-semibold text-[#282B23]">98%</div>
                  </div>
                  <div className="bg-white p-1.5 border border-black/8">
                    <div className="text-[7px] text-[#6F7463] uppercase">Uptime</div>
                    <div className="font-serif-display text-xs font-semibold text-[#282B23]">1.2s</div>
                  </div>
                </div>
                <div className="flex-1 bg-white border border-black/8 p-2 flex items-end gap-1.5">
                  <div className="w-1/6 h-[45%] bg-[#D7CCB6]" />
                  <div className="w-1/6 h-[70%] bg-[#6F7463]" />
                  <div className="w-1/6 h-[55%] bg-[#B79C66]" />
                  <div className="w-1/6 h-[88%] bg-[#4E5344]" />
                  <div className="w-1/6 h-[65%] bg-[#6F7463]" />
                  <div className="w-1/6 h-[80%] bg-[#B79C66]" />
                </div>
              </div>
            </div>
          ) : project.mockup_variant === 'fashion' ||
            project.mockup_variant === 'photography' ||
            project.mockup_variant === 'product' ? (
            <div className="flex-1 grid grid-cols-12 gap-2.5 pt-2.5 items-stretch">
              <div className="col-span-5 flex flex-col justify-center gap-1.5">
                <span className="text-[7px] tracking-[0.18em] uppercase text-[#9E824D]">
                  {project.category}
                </span>
                <div className="font-serif-display text-sm leading-tight text-[#282B23]">
                  {project.title}
                </div>
                <div className="h-1 w-10 bg-[#B79C66]/60" />
                <div className={`mt-1 w-14 h-4 ${toneStyles.accent} flex items-center justify-center`}>
                  <span className="text-[6px] tracking-[0.14em] uppercase text-white">
                    Explore
                  </span>
                </div>
              </div>
              <div className="col-span-7 grid grid-cols-2 gap-1.5">
                <div className={`${toneStyles.softAccent} rounded-t-full border border-[#B79C66]/40`} />
                <div className="bg-[#E6DFD2] border border-black/8 flex flex-col justify-end p-1.5">
                  <div className="h-1.5 w-8 bg-black/20 mb-1" />
                  <div className="h-1 w-5 bg-black/15" />
                </div>
              </div>
            </div>
          ) : project.mockup_variant === 'news' || project.mockup_variant === 'blog' ? (
            <div className="flex-1 flex flex-col justify-between pt-2.5 gap-2">
              <div className="border-b border-black/10 pb-1.5 flex items-baseline justify-between">
                <span className="font-serif-display text-sm font-semibold text-[#282B23]">
                  Editorial Issue · Vol. IV
                </span>
                <span className="text-[7px] uppercase tracking-[0.14em] text-[#6F7463]">
                  Featured
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 flex-1">
                <div className="col-span-2 bg-[#EDE7DC] p-2 flex flex-col justify-end">
                  <div className="h-1.5 w-3/4 bg-[#282B23]/75 mb-1" />
                  <div className="h-1 w-1/2 bg-[#282B23]/35" />
                </div>
                <div className="col-span-1 flex flex-col gap-1.5">
                  <div className="flex-1 bg-white border border-black/8 p-1.5" />
                  <div className="flex-1 bg-white border border-black/8 p-1.5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 grid grid-cols-12 gap-2.5 pt-2.5">
              <div className="col-span-7 flex flex-col justify-center gap-1.5">
                <span className="text-[7px] uppercase tracking-[0.16em] text-[#6F7463]">
                  {project.category}
                </span>
                <p className="font-serif-display text-[15px] leading-[1.15] text-[#282B23]">
                  {project.title}
                </p>
                <div className="space-y-1 pt-0.5">
                  <div className="h-1 w-full bg-black/15" />
                  <div className="h-1 w-4/5 bg-black/10" />
                </div>
                <div className="pt-1 flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 text-[6px] tracking-[0.14em] uppercase text-white ${toneStyles.accent}`}>
                    Get Started
                  </span>
                  <span className="px-2 py-0.5 text-[6px] tracking-[0.14em] uppercase border border-black/20 text-[#282B23]">
                    Details
                  </span>
                </div>
              </div>
              <div className="col-span-5 flex flex-col gap-1.5">
                <div className={`flex-1 ${toneStyles.softAccent} rounded-t-2xl border border-black/8`} />
                <div className="h-4 bg-[#EDE7DC] border border-black/8 flex items-center px-1.5 justify-between">
                  <span className="h-1 w-6 bg-black/25" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B79C66]" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

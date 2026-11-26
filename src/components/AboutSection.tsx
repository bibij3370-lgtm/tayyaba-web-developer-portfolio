import React, { useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { FourPointStar } from './OrnamentIcons';

export function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      className="py-16 sm:py-20 lg:py-24 border-b border-[#282B23]/10"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: About Copy & Handwritten Signature */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-5">
              <h2 className="font-serif-display text-3xl sm:text-4xl font-normal tracking-[0.04em] uppercase text-[#282B23]">
                About Me
              </h2>
              <FourPointStar className="w-4 h-4 text-[#B79C66]" />
              <span className="h-[1px] flex-1 bg-[#282B23]/12 ml-2" aria-hidden="true" />
            </div>

            <p className="text-base sm:text-[17px] leading-[1.85] text-[#4B4F43] max-w-2xl">
              {PROFILE.aboutBio}
            </p>

            {/* Quick editorial focus markers as clean unboxed typographic metadata */}
            <div className="mt-7 pt-6 border-t border-[#282B23]/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium tracking-[0.14em] uppercase text-[#6B705F]">
              <span>Responsive Design</span>
              <span aria-hidden="true" className="text-[#B79C66]">
                ·
              </span>
              <span>Clean Code</span>
              <span aria-hidden="true" className="text-[#B79C66]">
                ·
              </span>
              <span>Modern Web Technologies</span>
            </div>

            {/* Handwritten Signature */}
            <div className="mt-8">
              <p
                className="font-script text-[2.75rem] sm:text-[3.25rem] leading-none text-[#9E824D] select-none"
                aria-label="Signature: Tayyaba"
              >
                {PROFILE.name}
              </p>
            </div>
          </div>

          {/* Right Column: Arch-Shaped Aesthetic Workspace Photograph */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[330px] sm:max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-t-full border border-[#B79C66]/65 pointer-events-none"
              />
              <div className="relative aspect-[3/4] w-full rounded-t-full overflow-hidden bg-[#DDD5C7] shadow-[0_18px_40px_rgba(40,43,35,0.08)]">
                {!imageError ? (
                  <img
                    src={PROFILE.aboutImageUrl}
                    alt="Sunlit minimalist coding desk with laptop, notebook, and ceramic vase"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#D5CCBC] text-[#4E5344] p-6 text-center">
                    <span className="font-serif-display text-3xl">Studio Desk</span>
                    <span className="mt-2 text-xs tracking-[0.18em] uppercase">
                      Clean Code &amp; Craft
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

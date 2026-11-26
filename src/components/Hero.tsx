import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { CircularEditorialStamp, FourPointStar } from './OrnamentIcons';

export function Hero() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="home"
      className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20 overflow-hidden"
    >
      {/* Subtle decorative corner hairline + gold four-point star */}
      <div
        aria-hidden="true"
        className="hidden lg:flex items-center gap-4 absolute top-8 right-10 text-[#B79C66]"
      >
        <span className="w-20 h-[1px] bg-[#B79C66]/60" />
        <FourPointStar className="w-4 h-4" />
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Typographic Hierarchy */}
          <div className="lg:col-span-6 xl:col-span-6 relative z-10">
            <p className="font-script text-3xl sm:text-4xl text-[#9E824D] mb-2 select-none">
              {PROFILE.greeting}
            </p>

            <h1 className="font-serif-display text-[3.5rem] sm:text-[4.75rem] xl:text-[5.5rem] font-normal uppercase leading-[0.94] tracking-[0.02em] text-[#282B23] text-balance">
              {PROFILE.name}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#B79C66]" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-medium tracking-[0.28em] uppercase text-[#6B705F]">
                {PROFILE.profession}
              </p>
            </div>

            <p className="mt-6 text-base sm:text-[17px] leading-[1.7] text-[#53574B] max-w-[30rem]">
              {PROFILE.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#3B3F33] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
              >
                <span>View My Work</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#282B23]/25 text-[#282B23] text-xs font-medium tracking-[0.18em] uppercase hover:border-[#6F7463] hover:bg-[#EDE7DC] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
              >
                <span>Let&apos;s Talk</span>
              </a>
            </div>
          </div>

          {/* Right Column: Arch-Shaped Portrait Frame with Gold Rings */}
          <div className="lg:col-span-6 xl:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[400px] sm:max-w-[430px] pt-4 pr-3 sm:pr-6">
              {/* Decorative fine gold geometric rings */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-8 bottom-12 w-24 h-24 rounded-full border border-[#B79C66]/45 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-4 bottom-16 w-24 h-24 rounded-full border border-[#6F7463]/20 pointer-events-none"
              />

              {/* Outer fine gold arch frame offset */}
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2.5 sm:-inset-3 rounded-t-full border border-[#B79C66]/70 pointer-events-none"
                />

                {/* Main Arch Container */}
                <div className="relative aspect-[3/4] w-full rounded-t-full overflow-hidden bg-[#B5B9A9] shadow-[0_20px_50px_rgba(40,43,35,0.08)]">
                  {!imageError ? (
                    <img
                      src={PROFILE.heroImageUrl}
                      alt="Tayyaba — Web Developer portrait"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#9EA491] to-[#6F7463] text-[#F5F0E8] p-8 text-center">
                      <span className="font-serif-display text-6xl">T</span>
                      <span className="mt-2 text-xs tracking-[0.2em] uppercase opacity-85">
                        Tayyaba · Web Developer
                      </span>
                    </div>
                  )}
                </div>

                {/* Circular design badge anchored at right edge of arch */}
                <CircularEditorialStamp className="hidden sm:flex absolute -right-5 top-[34%] z-20" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

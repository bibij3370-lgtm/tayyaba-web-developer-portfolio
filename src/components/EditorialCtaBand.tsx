import React from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { buildMailtoHref } from '../utils/portfolioLogic';

export function EditorialCtaBand() {
  const mailtoHref = buildMailtoHref(PROFILE.email);

  return (
    <section
      aria-label="Collaboration Call to Action"
      className="bg-[#6B705F] text-[#F5F0E8] py-14 sm:py-16 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Side: Editorial Quote Accent */}
          <div className="lg:col-span-5 lg:pr-10 lg:border-r lg:border-[#F5F0E8]/20">
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="font-serif-display text-6xl sm:text-7xl leading-[0.7] text-[#E3CF9D] select-none shrink-0 mt-1"
              >
                &ldquo;
              </span>
              <div>
                <p className="font-serif-display text-xl sm:text-2xl italic leading-relaxed text-[#FAF7F0]">
                  Thoughtful code and clean visual hierarchy turn an everyday
                  website into a memorable digital home.
                </p>
                <p className="mt-4 text-[11px] font-medium tracking-[0.2em] uppercase text-[#E3CF9D]">
                  — {PROFILE.name}, {PROFILE.profession}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: CTA Headline & Direct Email Action */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
            <div
              aria-hidden="true"
              className="w-16 h-16 rounded-full border border-[#E3CF9D]/55 flex items-center justify-center shrink-0 text-[#E3CF9D]"
            >
              <Mail className="w-6 h-6" strokeWidth={1.4} />
            </div>

            <div>
              <h2 className="font-serif-display text-3xl sm:text-[2.25rem] font-normal leading-tight text-[#FAF7F0] text-balance">
                Let&apos;s build something amazing together.
              </h2>

              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#E9E4D8]/90 max-w-xl">
                Have a website idea, project, or collaboration in mind? I&apos;d
                love to hear about it.
              </p>

              <div className="mt-6">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#F5F0E8] text-[#282B23] text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#E5D3A8] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F0E8]"
                >
                  <span>Contact Me</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

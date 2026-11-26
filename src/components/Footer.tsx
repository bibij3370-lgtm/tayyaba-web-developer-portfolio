import React from 'react';
import { Github, Globe, Linkedin, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { formatWhatsAppUrl } from '../utils/portfolioLogic';
import { MonogramT } from './OrnamentIcons';

export function Footer() {
  const whatsappUrl = formatWhatsAppUrl(PROFILE.phone);

  return (
    <footer className="bg-[#EFEAE0]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Left: T Logo + Tagline */}
          <div className="flex items-center gap-5">
            <a
              href="#home"
              aria-label="Back to top"
              className="text-[#282B23] hover:text-[#6F7463] transition-colors shrink-0"
            >
              <MonogramT className="w-9 h-9" />
            </a>
            <span className="h-9 w-[1px] bg-[#282B23]/15" aria-hidden="true" />
            <p className="text-xs sm:text-sm tracking-[0.06em] uppercase text-[#4B4F43] max-w-xs leading-relaxed">
              {PROFILE.tagline}
            </p>
          </div>

          {/* Center: Direct Email & Phone */}
          <div className="flex flex-col gap-2 text-sm text-[#4B4F43]">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2.5 hover:text-[#282B23] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#9E824D]" aria-hidden="true" />
              <span>{PROFILE.email}</span>
            </a>
            <a
              href={`tel:${PROFILE.phone}`}
              className="inline-flex items-center gap-2.5 hover:text-[#282B23] transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#9E824D]" aria-hidden="true" />
              <span>{PROFILE.phone}</span>
            </a>
          </div>

          {/* Right: Social Media Icon Links */}
          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="w-10 h-10 rounded-full border border-[#282B23]/20 flex items-center justify-center text-[#4B4F43] hover:bg-[#4E5344] hover:text-[#F5F0E8] hover:border-[#4E5344] transition-colors"
            >
              <Github className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="w-10 h-10 rounded-full border border-[#282B23]/20 flex items-center justify-center text-[#4B4F43] hover:bg-[#4E5344] hover:text-[#F5F0E8] hover:border-[#4E5344] transition-colors"
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Chat"
              className="w-10 h-10 rounded-full border border-[#282B23]/20 flex items-center justify-center text-[#4B4F43] hover:bg-[#4E5344] hover:text-[#F5F0E8] hover:border-[#4E5344] transition-colors"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Send Email"
              className="w-10 h-10 rounded-full border border-[#282B23]/20 flex items-center justify-center text-[#4B4F43] hover:bg-[#4E5344] hover:text-[#F5F0E8] hover:border-[#4E5344] transition-colors"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Olive Copyright Strip */}
      <div className="bg-[#6B705F] text-[#F5F0E8] py-3.5 px-5 sm:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] tracking-[0.14em] uppercase">
          <p>{PROFILE.copyright}</p>
          <div className="flex items-center gap-6 text-[#E9E4D8]/90">
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

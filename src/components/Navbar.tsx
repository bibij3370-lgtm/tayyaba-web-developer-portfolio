import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MonogramT } from './OrnamentIcons';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Process', href: '#process' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E8]/92 backdrop-blur-md border-b border-[#282B23]/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single stylized T monogram brand */}
        <a
          href="#home"
          aria-label="Tayyaba Home"
          className="inline-flex items-center text-[#262921] hover:text-[#6F7463] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F7463]"
        >
          <MonogramT className="w-8 h-8" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-[13px] font-medium tracking-[0.14em] uppercase text-[#4B4F43] hover:text-[#262921] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#B79C66] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F7463]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Contact action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-[12px] font-medium tracking-[0.14em] uppercase text-[#262921] border border-[#282B23]/25 hover:border-[#6F7463] hover:bg-[#6F7463] hover:text-[#F5F0E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F7463]"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#262921] border border-[#282B23]/15 hover:bg-[#EDE7DC] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F7463]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#282B23]/10 bg-[#F5F0E8] px-6 py-4"
        >
          <ul className="flex flex-col divide-y divide-[#282B23]/10">
            {[...NAV_LINKS, { label: 'Contact', href: '#contact' }].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={handleLinkClick}
                  className="flex items-center justify-between py-3 text-sm font-medium tracking-[0.14em] uppercase text-[#262921] hover:text-[#6F7463] transition-colors"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true" className="text-[#B79C66]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

import React from 'react';

export function FourPointStar({
  className = 'w-4 h-4 text-[#B79C66]',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.5C12.35 7.45 16.55 11.65 22.5 12C16.55 12.35 12.35 16.55 12 22.5C11.65 16.55 7.45 12.35 1.5 12C7.45 11.65 11.65 7.45 12 1.5Z" />
    </svg>
  );
}

export function MonogramT({
  className = 'w-8 h-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M11 11.5H33M11 11.5C11 13.8 9.8 15.2 8.2 15.8M33 11.5C33 13.8 34.2 15.2 35.8 15.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M22 11.5V34.5M18 34.5H26"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="33.5" cy="31" r="1.5" fill="#B79C66" />
    </svg>
  );
}

export function CircularEditorialStamp({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center w-28 h-28 rounded-full bg-[#F5F0E8]/92 backdrop-blur-xs border border-[#B79C66]/65 shadow-sm ${className}`}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-1.5 rounded-full border border-[#B79C66]/35" />
        <div className="px-3 text-center">
          <p className="text-[9px] font-medium tracking-[0.2em] uppercase text-[#4E5344] leading-[1.45]">
            Clean Code
            <br />
            Makes Ideas
            <br />
            Real
          </p>
          <FourPointStar className="w-2.5 h-2.5 text-[#B79C66] mx-auto mt-1" />
        </div>
      </div>
    </div>
  );
}

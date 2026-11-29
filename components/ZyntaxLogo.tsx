import React from "react";

export function ZyntaxLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="zyntaxGrad" x1="10" y1="90" x2="90" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D9BF0" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#A5F3FC" />
        </linearGradient>
      </defs>

      {/* Dark Background & Rounded Gradient Frame */}
      <rect x="6" y="6" width="88" height="88" rx="18" fill="#050811" stroke="url(#zyntaxGrad)" strokeWidth="5" />

      {/* Top Circuit Line & Node */}
      <line x1="28" y1="22" x2="64" y2="22" stroke="url(#zyntaxGrad)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="67" cy="22" r="5" fill="#A5F3FC" />

      {/* Main Upper Z Stroke & Lower-Left Node */}
      <path
        d="M22 36H56L26 67"
        stroke="url(#zyntaxGrad)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="69" r="4.5" fill="#38BDF8" />

      {/* Main Lower Z Stroke & Upper-Right Node */}
      <path
        d="M78 26L44 63H78"
        stroke="url(#zyntaxGrad)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="24" r="5" fill="#A5F3FC" />

      {/* Right Small Circuit Pin */}
      <line x1="74" y1="50" x2="82" y2="50" stroke="url(#zyntaxGrad)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="84" cy="50" r="4.5" fill="#A5F3FC" />

      {/* Bottom Circuit Line & Left Node */}
      <circle cx="33" cy="78" r="5" fill="#38BDF8" />
      <line x1="36" y1="78" x2="72" y2="78" stroke="url(#zyntaxGrad)" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

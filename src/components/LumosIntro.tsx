import React, { useEffect, useRef, useState } from 'react';

interface LumosIntroProps {
  onComplete: () => void;
}

const AUTO_EXIT_MS = 4200;
const WORDMARK = ['L', 'U', 'M', 'O', 'S'];

export const LumosIntro: React.FC<LumosIntroProps> = ({ onComplete }) => {
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  const handleExit = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 850);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      handleExit();
    }, AUTO_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#070709] overflow-hidden select-none transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting
          ? 'opacity-0 scale-[1.06] blur-md pointer-events-none'
          : 'opacity-100 scale-100 blur-0'
      }`}
    >
      {/* Subtle luxury warm radial vignette (no flashy beams or harsh flares) */}
      <div
        className="pointer-events-none absolute inset-0 ae-ambient-halo"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(212, 175, 55, 0.11) 0%, rgba(168, 128, 72, 0.035) 30%, rgba(7, 7, 9, 0) 64%)',
        }}
      />

      {/* Ultra-fine cinematic film grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.6) 0.5px, transparent 0.5px)',
          backgroundSize: '3px 3px',
        }}
      />

      {/* Center Editorial Motion Graphics Composition */}
      <div className="relative z-10 flex flex-col items-center px-6">
        {/* Precision SVG Crest (AE Trim-Paths + Fine-Art Botanical Engraving) */}
        <div className="relative w-[205px] h-[230px] sm:w-[232px] sm:h-[260px] flex items-center justify-center">
          <svg
            viewBox="0 0 240 268"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible"
            aria-label="Lumos Events Crest"
          >
            <defs>
              {/* Animated specular gold gradient gliding strictly INSIDE the vector strokes */}
              <linearGradient
                id="aeStrokeGold"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#a68134" />
                <stop offset="35%" stopColor="#f5e2ad">
                  <animate
                    attributeName="offset"
                    values="0.1;0.75;0.35"
                    dur="3.6s"
                    repeatCount="1"
                  />
                </stop>
                <stop offset="50%" stopColor="#fff7dc">
                  <animate
                    attributeName="offset"
                    values="0.22;0.88;0.5"
                    dur="3.6s"
                    repeatCount="1"
                  />
                </stop>
                <stop offset="70%" stopColor="#c79e47" />
                <stop offset="100%" stopColor="#8d6a27" />
              </linearGradient>

              <linearGradient id="aeStrokeSoft" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ebd8a7" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#9c7a38" stopOpacity="0.48" />
              </linearGradient>

              <linearGradient id="aeBotanicalSage" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b2c4a6" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#6f8465" stopOpacity="0.7" />
              </linearGradient>

              <linearGradient id="aeBotanicalBlush" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f1cbb5" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#c4826a" stopOpacity="0.75" />
              </linearGradient>

              <filter id="softGoldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Architectural Baseline expanding cleanly from center */}
            <line
              x1="22"
              y1="246"
              x2="218"
              y2="246"
              stroke="url(#aeStrokeSoft)"
              strokeWidth="0.9"
              className="ae-baseline"
              style={{ transformOrigin: '120px 246px' }}
            />

            {/* Nested Triple Architectural Arch (AE Trim Paths with staggered expo-out) */}
            <path
              d="M 32 246 L 32 120 A 88 88 0 0 1 208 120 L 208 246"
              stroke="url(#aeStrokeGold)"
              strokeWidth="1.45"
              strokeLinecap="round"
              filter="url(#softGoldGlow)"
              className="ae-arch-1"
            />
            <path
              d="M 46 246 L 46 122 A 74 74 0 0 1 194 122 L 194 246"
              stroke="url(#aeStrokeSoft)"
              strokeWidth="1.05"
              strokeLinecap="round"
              className="ae-arch-2"
            />
            <path
              d="M 60 246 L 60 124 A 60 60 0 0 1 180 124 L 180 246"
              stroke="url(#aeStrokeSoft)"
              strokeWidth="0.8"
              strokeOpacity="0.6"
              strokeLinecap="round"
              className="ae-arch-3"
            />

            {/* FINE-ART BOTANICAL LINE ENGRAVING — Upper-Left Arch Flourish */}
            <g strokeLinecap="round" strokeLinejoin="round">
              {/* Flowing main branch hugging upper-left curve */}
              <path
                d="M 35 104 C 38 76, 56 50, 86 38"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="1.1"
                className="ae-botanical"
              />
              {/* Delicate veined leaves along branch */}
              <path
                d="M 42 82 C 30 76, 26 65, 32 56 C 41 60, 46 70, 42 82 Z"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="0.95"
                fill="rgba(149, 172, 137, 0.08)"
                className="ae-botanical"
              />
              <path
                d="M 55 62 C 50 49, 54 38, 64 33 C 68 44, 65 55, 55 62 Z"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="0.95"
                fill="rgba(149, 172, 137, 0.08)"
                className="ae-botanical"
              />
              <path
                d="M 71 46 C 77 35, 88 30, 98 33 C 91 42, 81 47, 71 46 Z"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="0.9"
                fill="rgba(149, 172, 137, 0.07)"
                className="ae-botanical-delay"
              />
              {/* Hand-drawn multi-petal rose/peony line blossom */}
              <path
                d="M 50 69 C 43 63, 44 52, 52 50 C 59 48, 65 55, 62 63 C 59 71, 49 74, 44 68 C 39 62, 42 51, 50 47"
                stroke="url(#aeBotanicalBlush)"
                strokeWidth="1.05"
                fill="rgba(218, 155, 132, 0.09)"
                className="ae-botanical-delay"
              />
              <path
                d="M 66 53 C 62 49, 64 42, 69 42 C 74 42, 76 48, 72 52 C 69 55, 64 54, 63 50"
                stroke="url(#aeStrokeGold)"
                strokeWidth="0.95"
                className="ae-botanical-delay"
              />
            </g>

            {/* FINE-ART BOTANICAL LINE ENGRAVING — Lower-Right Arch Flourish */}
            <g strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M 206 216 C 198 198, 196 176, 203 154"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="1.1"
                className="ae-botanical"
              />
              <path
                d="M 199 194 C 210 189, 218 180, 216 170 C 206 172, 198 182, 199 194 Z"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="0.95"
                fill="rgba(149, 172, 137, 0.08)"
                className="ae-botanical"
              />
              <path
                d="M 198 173 C 188 166, 184 155, 188 145 C 197 151, 201 162, 198 173 Z"
                stroke="url(#aeBotanicalSage)"
                strokeWidth="0.9"
                fill="rgba(149, 172, 137, 0.07)"
                className="ae-botanical-delay"
              />
              <path
                d="M 197 196 C 191 191, 193 182, 199 181 C 205 180, 209 186, 206 193 C 203 199, 195 200, 191 195"
                stroke="url(#aeBotanicalBlush)"
                strokeWidth="1.0"
                fill="rgba(218, 155, 132, 0.09)"
                className="ae-botanical-delay"
              />
            </g>
          </svg>

          {/* Centered Classical Editorial Serif "L" Monogram */}
          <div className="absolute inset-0 flex items-center justify-center pt-8 pointer-events-none">
            <span
              className="font-editorial font-normal text-[84px] sm:text-[98px] leading-none text-[#f4ead8] ae-monogram"
              style={{ textShadow: '0 6px 28px rgba(0, 0, 0, 0.65)' }}
            >
              L
            </span>
          </div>
        </div>

        {/* Kinetic Letter-by-Letter Masked Wordmark: L U M O S */}
        <div className="mt-5 overflow-hidden">
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-[58px] font-normal text-[#f5ede0] leading-none ae-wordmark-track">
            {WORDMARK.map((char, idx) => (
              <span
                key={idx}
                className="ae-glyph"
                style={{ animationDelay: `${1.08 + idx * 0.075}s` }}
              >
                {char}
              </span>
            ))}
          </h1>
        </div>

        {/* Symmetrical Hairline Rules: — EVENTS — */}
        <div className="mt-3.5 flex items-center gap-4">
          <span className="h-[1px] w-11 sm:w-16 bg-gradient-to-r from-transparent to-[#cfa65a]/80 origin-right ae-rule" />
          <span className="text-[11px] sm:text-xs font-light tracking-[0.54em] pl-[0.54em] uppercase text-[#dfc78e] ae-sub">
            EVENTS
          </span>
          <span className="h-[1px] w-11 sm:w-16 bg-gradient-to-l from-transparent to-[#cfa65a]/80 origin-left ae-rule" />
        </div>

        {/* Origin Metadata */}
        <p className="mt-6 text-[10px] tracking-[0.36em] uppercase text-[#8f8779] ae-meta">
          Est. 2020 &nbsp;·&nbsp; Kerala &nbsp;·&nbsp; 3D Design Studio
        </p>
      </div>

      {/* Minimal Skip Button */}
      <button
        onClick={handleExit}
        className="fixed top-6 right-7 z-20 text-[10px] uppercase tracking-[0.32em] text-white/40 hover:text-[#e8d3a2] transition-colors duration-300 cursor-pointer"
      >
        Skip
      </button>

      {/* Ultra-thin hairline timeline indicator */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-24 h-[1px] bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[#cfa65a]/80"
          style={{
            animation: `aeBaseline ${AUTO_EXIT_MS}ms linear forwards`,
            transformOrigin: 'left center',
          }}
        />
      </div>
    </div>
  );
};

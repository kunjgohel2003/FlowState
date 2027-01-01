export function FlowStateLoader() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[var(--bg)] px-6 text-[var(--ink)] select-none">
      {/* Ambient aura glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-500/15 blur-3xl dark:bg-violet-600/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl dark:bg-indigo-500/15"
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Orbital centerpiece */}
        <div className="relative flex h-36 w-36 items-center justify-center">
          {/* Sonar ripple rings */}
          <span
            aria-hidden="true"
            className="fs-ripple absolute h-24 w-24 rounded-full border border-violet-500/40 dark:border-violet-400/40"
          />
          <span
            aria-hidden="true"
            className="fs-ripple-delayed absolute h-24 w-24 rounded-full border border-indigo-400/35 dark:border-sky-400/35"
          />

          {/* Outer counter-rotating dashed ring */}
          <svg
            aria-hidden="true"
            viewBox="0 0 144 144"
            className="fs-orbit-ccw absolute inset-0 h-full w-full"
          >
            <circle
              cx="72"
              cy="72"
              r="66"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="6 10"
              className="text-violet-500/25 dark:text-violet-300/25"
            />
          </svg>

          {/* Inner rotating gradient arc */}
          <svg
            aria-hidden="true"
            viewBox="0 0 144 144"
            className="fs-orbit-cw absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="fs-loader-arc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
                <stop offset="55%" stopColor="#8b5cf6" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="1" />
              </linearGradient>
            </defs>
            <circle
              cx="72"
              cy="72"
              r="54"
              fill="none"
              stroke="url(#fs-loader-arc)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="110 230"
            />
            <circle cx="126" cy="72" r="3" fill="#93c5fd" />
          </svg>

          {/* Floating FlowState Emblem */}
          <div className="fs-loader-float relative grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-[#a78bfa]/40 bg-[#0f1020] shadow-[0_14px_38px_rgba(124,58,237,0.35)]">
            <svg viewBox="0 0 64 64" fill="none" className="h-14 w-14">
              <defs>
                <linearGradient id="ld-fs-wave" x1="6" y1="44" x2="54" y2="10" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6d28d9" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#93c5fd" />
                </linearGradient>
                <linearGradient id="ld-fs-glow" x1="18" y1="42" x2="56" y2="12" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d="M5 36 C9 36, 11 23, 15 23 C19 23, 20 45, 24 45 C28 45, 29 19, 34 19 C39 19, 39 45, 45 45 C50 45, 51 35, 44 29 L38 25"
                stroke="url(#ld-fs-wave)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.28"
              />
              <path
                d="M5 36 C9 36, 11 23, 15 23 C19 23, 20 45, 24 45 C28 45, 29 19, 34 19 C38 19, 37 32, 34 35 C37 35, 44 28, 51 17"
                stroke="url(#ld-fs-wave)"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="fs-wave-draw"
              />
              <path
                d="M8 36 C11 36, 13 26, 15.5 26 C18 26, 20.5 42, 23.8 42 C27.2 42, 29.5 22.5, 33.8 22.5 C36.5 22.5, 36.2 33, 33.5 35.5 C38 34, 44 27, 50 18"
                stroke="url(#ld-fs-glow)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="33.5" cy="35" r="3.4" fill="#f5f3ff" />
              <circle cx="33.5" cy="35" r="6.5" fill="#a78bfa" fillOpacity="0.32" />
              <path
                d="M40 14 L57 9 L53 26 Z"
                fill="url(#ld-fs-wave)"
                stroke="#c4b5fd"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <path
                d="M46.5 16.5 L49.5 19.2 L54.2 13.8"
                stroke="#ffffff"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Brand wordmark with animated shimmer */}
        <h1 className="fs-shimmer-text mt-5 bg-gradient-to-r from-[#5b21b6] via-[#8b5cf6] to-[#38bdf8] bg-clip-text text-xl font-extrabold tracking-[0.22em] text-transparent dark:from-[#c4b5fd] dark:via-[#a78bfa] dark:to-[#93c5fd]">
          FLOWSTATE
        </h1>
        <p className="mt-1 text-[10px] font-bold tracking-[0.28em] text-[var(--muted)]">
          FLOW · FOCUS · FORWARD
        </p>

        {/* Fluid energy progress bar */}
        <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[var(--line)]/70">
          <div className="fs-progress-glide h-full w-2/5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-400 to-sky-400 shadow-[0_0_10px_rgba(139,92,246,0.75)]" />
        </div>

        {/* Equalizer wave indicator */}
        <div className="mt-3.5 flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
          <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
            <span className="fs-eq-1 h-full w-0.5 origin-bottom rounded-full bg-[var(--accent)]" />
            <span className="fs-eq-2 h-full w-0.5 origin-bottom rounded-full bg-indigo-400" />
            <span className="fs-eq-3 h-full w-0.5 origin-bottom rounded-full bg-sky-400" />
          </span>
          <span>Preparing your workspace</span>
        </div>
      </div>
    </div>
  );
}

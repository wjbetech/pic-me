/** Small paper illustrations for the three skills on the Mode Cards. */
export function ModeArt({ mode }: { mode: string }) {
  return (
    <svg className="mode-art" viewBox="0 0 100 100" aria-hidden>
      {mode === "multiple-choice" ? (
        <g strokeWidth="3.5" stroke="#254d48" strokeLinejoin="round">
          <g transform="rotate(-16 45 55)">
            <rect x="15" y="18" width="51" height="65" rx="9" fill="#73c7a6" />
            <rect x="15" y="14" width="51" height="65" rx="9" fill="#96e6c4" />
          </g>
          <g transform="rotate(10 58 50)">
            <rect x="33" y="22" width="52" height="65" rx="9" fill="#9bc4b3" />
            <rect x="33" y="18" width="52" height="64" rx="9" fill="#fffef6" />
            <circle cx="59" cy="49" r="17" fill="#5ed1a0" stroke="none" />
            <path
              d="m51 49 6 6 11-13"
              fill="none"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </g>
        </g>
      ) : mode === "open-answer" ? (
        <g
          stroke="#613e2c"
          strokeWidth="3.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M35 84q11-6 20-3c23 8 34-1 32-5-2-5-7-6-16-3" fill="none" />
          <g transform="rotate(40 50 50)">
            <rect x="37" y="5" width="26" height="28" fill="#ff8e81" rx="7" />
            <path d="M37 25h26v44L50 91 37 69Z" fill="#ffddab" />
            <path d="M37 25h26v44l-7-4-6 4-6-4-7 4Z" fill="#ffc243" />
            <path d="M44 30v29" stroke="#fff4a9" />
            <path d="M56 30v29" stroke="#e7901c" />
            <path d="M45 83h10l-5 8Z" fill="#533b30" />
            <rect x="35" y="19" width="30" height="10" rx="3" fill="#e7e3fa" />
          </g>
        </g>
      ) : (
        <g stroke="#463669" strokeWidth="3.5">
          <g transform="rotate(-12 35 43)">
            <rect x="9" y="18" width="49" height="51" rx="10" fill="#9880e0" />
            <rect x="9" y="13" width="49" height="49" rx="10" fill="#c9b7ff" />
            <path
              d="m23 49 8-22q2-5 5 0l8 22m-17-8h13"
              strokeLinecap="round"
              strokeWidth="6"
              fill="none"
            />
          </g>
          <g transform="rotate(10 68 62)">
            <rect x="44" y="42" width="46" height="49" rx="10" fill="#e39299" />
            <rect x="44" y="37" width="46" height="48" rx="10" fill="#ffb4c8" />
            <path
              d="M60 50v22h9c10 0 10-12 0-12 8 0 8-10 0-10Zm0 10h9"
              strokeLinejoin="round"
              strokeWidth="5.5"
              fill="none"
            />
          </g>
        </g>
      )}
    </svg>
  );
}

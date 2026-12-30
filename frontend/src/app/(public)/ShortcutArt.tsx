const illustrations = {
  loan: (
    <g transform="rotate(12 50 50)">
      <rect x="18" y="7" width="64" height="86" rx="12" fill="#c2b5ff" />
      <rect x="26" y="15" width="48" height="20" rx="5" fill="#312854" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle
          key={i}
          cx={33 + (i % 3) * 17}
          cy={47 + Math.floor(i / 3) * 16}
          r="6"
          fill={i === 8 ? "#7353cf" : "white"}
        />
      ))}
    </g>
  ),
  measure: (
    <g transform="rotate(-35 50 50)">
      <rect x="4" y="32" width="92" height="36" rx="6" fill="#ffe39b" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          stroke="#322654"
          strokeWidth="3"
          d={`M${10 + 10 * i} 32v${i % 2 ? 10 : 20}`}
        />
      ))}
    </g>
  ),
  photos: (
    <>
      <rect
        x="15"
        y="18"
        width="68"
        height="64"
        rx="9"
        fill="#7963cc"
        transform="rotate(-13 50 50)"
      />
      <g transform="rotate(8 50 50)">
        <rect x="15" y="21" width="74" height="63" rx="9" fill="url(#ivory)" />
        <rect x="21" y="27" width="62" height="45" rx="5" fill="url(#sky)" />
        <circle cx="65" cy="40" r="8" fill="#ffe39b" />
        <path d="M21 63 38 42 63 72H26Q21 72 21 67Z" fill="#5846a6" />
        <path d="M38 72 66 51 83 64V67Q83 72 78 72Z" fill="#6ee1cd" />
      </g>
    </>
  ),
  merge: (
    <>
      <use href="#sheet" transform="rotate(-20 50 76)" opacity=".78" />
      <use href="#sheet" transform="rotate(18 50 76)" />
      <use href="#sheet" y="6" />
      <circle cx="71" cy="71" r="19" fill="url(#ink)" />
      <path d="M63 71H79M71 63V79" stroke="white" strokeWidth="5" />
    </>
  ),
  compress: (
    <>
      <use href="#sheet" transform="rotate(-8 50 50)" />
      <g stroke="url(#ink)" strokeWidth="7" fill="none">
        <path d="M12 12 37 37M17 37H37V17M88 88 63 63M83 63H63V83" />
      </g>
    </>
  ),
  json: (
    <>
      <rect
        x="6"
        y="15"
        width="88"
        height="70"
        rx="14"
        fill="url(#ink)"
        stroke="#eeeaff"
        strokeWidth="2"
      />
      <path d="M8 35H92" stroke="#c7bdff" />
      <circle cx="19" cy="26" r="3" fill="#ff9cb8" />
      <circle cx="29" cy="26" r="3" fill="#ffdf80" />
      <circle cx="39" cy="26" r="3" fill="#77ebc6" />
      <path
        d="M36 45C24 45 36 60 21 60 36 60 24 75 36 75M64 45C76 45 64 60 79 60 64 60 76 75 64 75"
        fill="none"
        stroke="white"
        strokeWidth="5"
      />
      <path d="M45 55H55M45 65H50" stroke="#80f9da" strokeWidth="4" />
    </>
  ),
  calendar: (
    <>
      <rect x="12" y="18" width="76" height="68" rx="13" fill="url(#ivory)" />
      <path d="M12 41V31Q12 18 25 18H75Q88 18 88 31V41Z" fill="url(#ink)" />
      <path d="M31 11V28M69 11V28" stroke="#aca5ff" strokeWidth="7" />
      <path
        d="M33 61 45 72 68 50"
        stroke="#473492"
        strokeWidth="8"
        fill="none"
      />
    </>
  ),
  weather: (
    <>
      <path
        d="M62 4V12M62 60V68M30 36H38M86 36H94M39 13 45 19M79 53 85 59M85 13 79 19"
        stroke="#ffbb51"
        strokeWidth="5"
      />
      <circle cx="62" cy="36" r="19" fill="url(#sun)" />
      <path
        d="M22 82C-1 82 0 50 20 50A23 23 0 0 1 64 54C87 51 90 82 69 82Z"
        fill="url(#ivory)"
      />
    </>
  ),
};

export function ShortcutArt({ kind }: { kind: keyof typeof illustrations }) {
  return (
    <svg
      viewBox="0 0 100 100"
      data-art={kind}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="ivory" x2=".3" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#cacaff" />
        </linearGradient>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#539cfb" />
          <stop offset="1" stopColor="#c1edff" />
        </linearGradient>
        <linearGradient id="ink" x2=".7" y2="1">
          <stop stopColor="#856af3" />
          <stop offset="1" stopColor="#241756" />
        </linearGradient>
        <radialGradient id="sun" cx=".3" cy=".2" r=".8">
          <stop stopColor="#fffabc" />
          <stop offset="1" stopColor="#ff9746" />
        </radialGradient>
        <g id="sheet">
          <path
            d="M25 18Q25 12 31 12H59L75 28V74Q75 80 69 80H31Q25 80 25 74Z"
            fill="url(#ivory)"
            stroke="#9785e4"
            strokeWidth="2"
          />
          <path d="M59 12V28H75" fill="#9d8ce4" />
          <path
            d="M36 42H64M36 52H64M36 62H51"
            stroke="#8777cb"
            strokeWidth="4"
          />
        </g>
      </defs>
      {illustrations[kind]}
    </svg>
  );
}

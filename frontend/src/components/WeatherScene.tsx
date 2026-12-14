import s from "./WeatherScene.module.css";

export function WeatherScene({
  sky = "dusk",
  night = false,
}: {
  sky?: string;
  night?: boolean;
}) {
  const wet = sky === "rain" || sky === "snow";
  return (
    <div
      aria-hidden="true"
      className={`${s.scene} ${s[night ? "night" : sky]}`}
    >
      <svg viewBox="0 0 800 420" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lake" x2="0" y2="1">
            <stop stopColor="var(--edge)" />
            <stop offset="1" stopColor="#455ca2" />
          </linearGradient>
          <path
            id="pine"
            d="M0 0 -8 22 -4 20 -13 35 -7 33 -17 50 -2 48 -2 56 2 56 2 48 17 50 7 33 13 35 4 20 8 22Z"
          />
        </defs>
        {night && (
          <g fill="white">
            {Array.from({ length: 38 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 137) % 800}
                cy={(i * 71) % 215}
                r={i % 3 === 0 ? 1.7 : 1}
              />
            ))}
          </g>
        )}
      </svg>
      {!wet && <div className={s.orb} />}
      <svg viewBox="0 0 800 420" preserveAspectRatio="none">
        <g
          className={s.clouds}
          fill="white"
          opacity={sky === "cloud" ? 0.52 : 0.23}
        >
          <path d="M217 101q30-10 58-10c0-25 38-32 50-13 21-59 109-44 109 9q48 0 69 14Z M526 167q21-12 58-13c8-26 35-35 55-20 26-67 117-49 124 13q38-1 76 20Z" />
        </g>
        <path
          fill="#61599a"
          opacity=".68"
          d="M0 300V182L237 256 348 193 392 209 473 159 539 220 590 201 708 266 800 211V300Z"
        />
        <path
          fill="#fff"
          opacity=".55"
          d="M412 197 473 159 512 195 474 180 466 191 459 182Z"
        />
        <path
          fill="#414985"
          d="M0 300V180L260 198 399 268 492 247 568 270 737 180 800 191V300Z"
        />
        <path fill="url(#lake)" d="M0 290H800V420H0Z" />
        <g
          className={s.glints}
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".58"
        >
          <path d="M533 299h68m-53 8h88m-118 10h66m-38 12h60m-75 14h36m-74 18h105m-69 19h42" />
        </g>
        <path
          fill="#293668"
          d="M0 146Q200 145 334 254L480 300H0ZM800 210Q714 234 660 285L598 306H800Z"
        />
        <g fill="#16244e">
          <path d="M0 255L269 310 442 420H0ZM800 286Q709 313 675 362L512 420H800Z" />
          {Array.from({ length: 22 }, (_, i) => (
            <use
              key={i}
              href="#pine"
              transform={`translate(${800 - i * 10} ${300 + i * 5}) scale(${(1.9 - i * 0.07) * (1 + (i % 3) * 0.15)}) translate(0 -52)`}
            />
          ))}
        </g>
        {wet && (
          <g
            className={s.fall}
            stroke="white"
            strokeLinecap="round"
            opacity=".65"
            strokeWidth={sky === "snow" ? 5 : 2}
          >
            {Array.from({ length: 65 }, (_, i) => (
              <path
                key={i}
                d={`M${(i * 179) % 800} ${((i * 113) % 460) - 60} ${sky === "snow" ? "v1" : "l-4 14"}`}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

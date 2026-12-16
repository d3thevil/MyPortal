import ArrowForward from "@mui/icons-material/ArrowForward";
import CompressOutlined from "@mui/icons-material/CompressOutlined";
import PhotoLibraryOutlined from "@mui/icons-material/PhotoLibraryOutlined";
import FileCopyOutlined from "@mui/icons-material/FileCopyOutlined";
import { PortalLink } from "./PortalLink";
import s from "./PdfDirectory.module.css";

const tools = {
  reduce: {
    name: "Reduce PDF size",
    category: "Optimize",
    href: "/pdf-tools/reduce",
    description:
      "Compress one PDF on your device and download a copy only if it’s smaller.",
    input: "One unlocked PDF",
    Icon: CompressOutlined,
  },
  photos: {
    name: "Photos to PDF",
    category: "Convert",
    href: "/pdf-tools/photos",
    description:
      "Turn JPG or PNG images into one PDF. Keep the best quality or aim for a 2 MB or 5 MB upload limit.",
    input: "JPG or PNG",
    Icon: PhotoLibraryOutlined,
  },
  merge: {
    name: "Merge PDFs",
    category: "Organize",
    href: "/pdf-tools/merge",
    description:
      "Combine PDFs from different apps into one document in the order you choose.",
    input: "Unlocked PDFs",
    Icon: FileCopyOutlined,
  },
} as const;
export function PdfDirectory() {
  return (
    <>
      <div className={s.hero}>
        <div>
          <small>MY WORKSPACE</small>
          <h1>PDF Tools</h1>
          <p>Start with the files you have. Choose a tool below.</p>
        </div>
        <svg
          className={s.paperArt}
          viewBox="0 0 220 150"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="110" cy="75" r="65" fill="#ffffff0d" stroke="#ffffff26" />
          <g className={s.sheets}>
            <rect
              x="61"
              y="31"
              width="76"
              height="97"
              rx="9"
              fill="#9ae5db"
              transform="rotate(-14 99 80)"
            />
            <rect
              x="83"
              y="25"
              width="77"
              height="98"
              rx="9"
              fill="#c3b5fb"
              transform="rotate(11 121 74)"
            />
            <path
              d="M86 18h42l21 21v75a8 8 0 0 1-8 8H86a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"
              fill="#faf8ff"
            />
            <path d="M128 18v15a6 6 0 0 0 6 6h15Z" fill="#d7cafa" />
            <path
              d="M92 51h31m-31 10h42"
              stroke="#b5a7d9"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect x="71" y="74" width="63" height="29" rx="7" fill="#5b408e" />
            <text
              x="102"
              y="94"
              textAnchor="middle"
              fill="white"
              fontSize="17"
              fontWeight="700"
              letterSpacing="2"
            >
              PDF
            </text>
          </g>
        </svg>
      </div>
      <section aria-labelledby="all-pdf-tools">
        <div className={s.section}>
          <h2 id="all-pdf-tools">All tools</h2>
          <span>{Object.keys(tools).length} available</span>
        </div>
        <div className={s.grid}>
          {Object.entries(tools).map(
            ([key, { name, category, href, description, input, Icon }]) => (
              <PortalLink
                href={href}
                key={key}
                className={`${s.card} ${s[key]}`}
              >
                <div className={s.top}>
                  <span className={s.icon}>
                    <Icon />
                  </span>
                  <small>{category}</small>
                </div>
                <h3>{name}</h3>
                <p>{description}</p>
                <div className={s.foot}>
                  <span>Input: {input}</span>
                  <ArrowForward fontSize="small" />
                </div>
              </PortalLink>
            ),
          )}
        </div>
      </section>
      <p className={s.note}>
        Private workspace · Your files are processed on this device, not
        uploaded.
      </p>
    </>
  );
}
export function PdfToolHeader({ tool }: { tool: keyof typeof tools }) {
  const { name, category, Icon } = tools[tool];
  return (
    <div className={`${s.toolHeader} ${s[tool]}`}>
      <PortalLink href="/pdf-tools">← All PDF tools</PortalLink>
      <div className={s.titleRow}>
        <span className={s.icon}>
          <Icon />
        </span>
        <div>
          <small>{category}</small>
          <h1>{name}</h1>
        </div>
      </div>
    </div>
  );
}

import { ToolHero } from "./ToolHero";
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
      <ToolHero kind="pdf" label="Private · No uploads" />
      <section aria-labelledby="all-pdf-tools">
        <div className={s.section}>
          <h2 id="all-pdf-tools">All tools</h2>
          <span>{Object.keys(tools).length} available</span>
        </div>
        <div className={s.grid}>
          {Object.entries(tools).map(
            ([key, { name, category, href, description, input, Icon }]) => (
              <article key={key} className={`${s.card} ${s[key]}`}>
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
                  <PortalLink href={href} aria-label={`Open ${name}`}>
                    Open <ArrowForward fontSize="small" />
                  </PortalLink>
                </div>
              </article>
            ),
          )}
        </div>
      </section>
      <p className={s.note}>
        Your files are processed on this device, not uploaded.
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

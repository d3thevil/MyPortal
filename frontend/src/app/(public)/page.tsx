import Image from "next/image";
import Container from "@mui/material/Container";
import { HomeBannerAction } from "@/components/HomeBannerAction";
import { PortalLink } from "@/components/PortalLink";
import Preview from "./Preview";
import FeatureGallery from "./FeatureGallery";
import Discover from "./Discover";
import s from "./home.module.css";

const directory = {
  Explore: [
    ["Calculator Hub", "/calculators"],
    ["Scientific Calculator", "/calculators/scientific"],
    ["EMI Calculator", "/calculators/emi"],
    ["Unit Converter", "/calculators/length"],
    ["Weather", "/weather"],
    ["Developer Tools", "/developer-tools"],
    ["Electronics shop", "/shop"],
  ],
  "PDF tools": [
    ["Photos to PDF", "/pdf-tools/photos"],
    ["Merge PDFs", "/pdf-tools/merge"],
    ["Reduce file size", "/pdf-tools/reduce"],
  ],
  Workspace: [
    ["Dashboard", "/dashboard"],
    ["Add a task", "/dashboard?compose=1"],
    ["Expense tracker", "/expenses"],
    ["KeyNest · Passwords", "/keynest"],
  ],
  Account: [
    ["Sign in", "/login"],
    ["Create account", "/signup"],
    ["Profile", "/profile"],
    ["Settings", "/settings"],
  ],
} as const;

const tools = [
  [
    "Tasks",
    "Make room for what matters.",
    "Set priorities, choose due dates and filter your list.",
    "/dashboard?compose=1",
    "Add a task",
    <Image
      key="tasks"
      src="/task-badge.svg"
      loading="eager"
      width={208}
      height={208}
      alt=""
    />,
  ],
  [
    "Expenses",
    "See where it goes.",
    "Track spending by category against your monthly budget.",
    "/expenses",
    "Track expenses",
    <div key="budget" className={s.ring} />,
  ],
  [
    "KeyNest",
    "Keep logins private.",
    "Save passwords in your encrypted vault. Unlock with your PIN to copy a login.",
    "/keynest",
    "Open KeyNest",
    <Image
      key="vault"
      src="/keynest.svg"
      loading="eager"
      width={208}
      height={208}
      alt=""
    />,
  ],
  [
    "PDF tools",
    "From photos to one file.",
    "Create, merge and compress PDFs without uploading your files.",
    "/pdf-tools",
    "Open PDF tools",
    <div key="pdf" className={s.paper}>
      PDF
    </div>,
  ],
  [
    "Developer tools",
    "Try it in the browser.",
    "Run JavaScript, compare text or format JSON without signing in.",
    "/developer-tools",
    "Explore developer tools",
    <div key="code" className={s.key}>
      &lt;/&gt;
    </div>,
  ],
  [
    "Weather",
    "Know when to head out.",
    "Check the next few hours or plan around the seven-day forecast.",
    "/weather",
    "Check the forecast",
    <div key="sun" className={s.sun}>
      <i />
    </div>,
  ],
  [
    "Shop",
    "Find your next upgrade.",
    "Browse phones, TVs and audio gear.",
    "/shop",
    "Browse electronics",
    <Image
      key="shop"
      src="/shop/star-bag.svg"
      loading="eager"
      width={208}
      height={208}
      alt=""
    />,
  ],
  [
    "Calculator Hub",
    "Every calculation. One place.",
    "Calculate loans, convert units and solve everyday math.",
    "/calculators",
    "Explore calculators",
    <span key="calc" className={s.mathIcon}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      >
        <path d="M12 25h26M25 12v26M62 25h26M15 65l20 20M15 85l20-20" />
        <rect
          x="53"
          y="53"
          width="44"
          height="44"
          rx="14"
          fill="currentColor"
          stroke="none"
        />
        <path d="M65 69h20M65 81h20" stroke="#ede8ff" />
      </svg>
    </span>,
  ],
] as const;

export default function HomePage() {
  return (
    <div className={s.sky}>
      <main id="top" className={s.main}>
        <section className={s.hero}>
          <div className={s.intro}>
            <h1>
              Your day. <span>One portal.</span>
            </h1>
            <p>Plan tasks, track spending and get work done in your browser.</p>
            <div className={s.actions}>
              <HomeBannerAction />
              <a href="#features">Explore tools ↓</a>
            </div>
          </div>
          <Preview />
        </section>
        <section id="features" className={s.gallery}>
          <h2 className={s.galleryTitle}>
            What’s on <span>your list?</span>
          </h2>
          <FeatureGallery>
            {tools.map(([name, title, description, href, label, art]) => (
              <div key={name} className={s.face}>
                <small>{name}</small>
                <h3>{title}</h3>
                <p>{description}</p>
                <PortalLink href={href}>
                  {label} <span aria-hidden="true">↗</span>
                </PortalLink>
                <div aria-hidden="true" className={s.art}>
                  {art}
                </div>
              </div>
            ))}
          </FeatureGallery>
        </section>
        <Discover />
      </main>
      <Container component="footer" className={s.directory}>
        <nav aria-label="Footer">
          {Object.entries(directory).map(([heading, links]) => (
            <div key={heading}>
              <h2>{heading}</h2>
              {links.map(([label, href]) => (
                <PortalLink key={label} href={href}>
                  {label}
                </PortalLink>
              ))}
            </div>
          ))}
        </nav>
        <p>
          Calculator Hub, Weather, PDF tools and Developer Tools are available
          without an account. Sign in to manage tasks, track expenses, save
          passwords and shop.
        </p>
        <div className={s.footer}>
          <small>© {new Date().getFullYear()} MyPortal</small>
          <a className={s.back} href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </Container>
    </div>
  );
}

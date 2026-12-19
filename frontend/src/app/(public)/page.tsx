import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import DonutLargeOutlined from "@mui/icons-material/DonutLargeOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import { HomeBannerAction } from "@/components/HomeBannerAction";
import { PortalLink } from "@/components/PortalLink";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import styles from "./home.module.css";
import Image from "next/image";

const features = [
  {
    icon: PictureAsPdfOutlined,
    title: "Work with PDFs",
    description:
      "Turn photos into a PDF, combine documents, or shrink a large file. Your files stay on this device. No account needed.",
    action: { href: "/pdf-tools", label: "Open PDF tools →" },
  },
  {
    icon: ChecklistOutlined,
    title: "Organize your tasks",
    description:
      "Sign in to set priorities and due dates, then find what needs your attention with search and filters.",
    action: { href: "/tasks", label: "Open task planner →" },
  },
  {
    icon: DonutLargeOutlined,
    title: "Review your progress",
    description:
      "See pending, active, and completed tasks together on your personal dashboard.",
    action: { href: "/dashboard", label: "View dashboard →" },
  },
  {
    icon: ShoppingBagOutlined,
    title: "Shop electronics",
    description:
      "Check stock, adjust quantities, and review your total before placing a demo order. No payment or shipment is scheduled.",
    action: { href: "/shop", label: "Explore electronics →" },
  },
];

export default function HomePage() {
  return (
    <>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <span className={styles.brandBadge} aria-hidden="true">
                <AutoAwesomeOutlined />
              </span>
              PERSONAL WORKSPACE
            </p>
            <h1 id="home-title">
              Your day,
              <br />
              <span>assembled.</span>
            </h1>
            <p className={styles.lead}>
              Check the forecast, organize your tasks, work with PDFs, and
              explore the electronics shop.
            </p>
            <div className={styles.actions}>
              <HomeBannerAction />
            </div>
          </div>
          <div className={styles.scene} aria-hidden="true">
            <div className={styles.deck} />
            {[
              { name: "Forecast", Icon: WbSunnyOutlined, layer: styles.sky },
              { name: "Tasks", Icon: ChecklistOutlined, layer: styles.plan },
              {
                name: "PDF Tools",
                Icon: PictureAsPdfOutlined,
                layer: styles.paper,
              },
            ].map(({ name, Icon, layer }, i) => (
              <div
                key={name}
                aria-hidden="true"
                className={`${styles.plate} ${layer}`}
              >
                <span className={styles.moduleIcon}>
                  <Icon />
                </span>
                <strong>{name}</strong>
                <small>0{i + 1}</small>
              </div>
            ))}
          </div>
        </section>
        <section className={styles.store} aria-labelledby="shop-title">
          <div>
            <p className={`${styles.kicker} ${styles.shopBrand}`}>
              <span aria-hidden="true" className={styles.brandBadge}>
                e
              </span>{" "}
              MYPORTAL SHOP
            </p>
            <h2 id="shop-title">Electronics for every day</h2>
            <p className={styles.storeCopy}>
              Browse phones, TVs, and audio gear. Sign in to check availability,
              add items to your cart, and review your order at checkout.
            </p>
            <PortalLink className={styles.storeLink} href="/shop">
              Browse the shop →
            </PortalLink>
          </div>
          <div className={styles.display} aria-hidden="true">
            {["smart-tv", "headphones", "iphone"].map((sku) => (
              <Image
                key={sku}
                src={`/shop/${sku}.svg`}
                alt=""
                width={320}
                height={200}
                unoptimized
              />
            ))}
          </div>
        </section>
        <section
          className={`${styles.store} ${styles.weather}`}
          aria-labelledby="weather-title"
        >
          <div>
            <p className={`${styles.kicker} ${styles.weatherBrand}`}>
              <span className={styles.brandBadge} aria-hidden="true">
                <WbSunnyOutlined />
              </span>
              WEATHER OUTLOOK
            </p>
            <h2 id="weather-title">Your week in weather</h2>
            <p className={styles.storeCopy}>
              Search a city for current conditions and air quality, then check
              the hourly and seven-day forecasts.
            </p>
            <PortalLink className={styles.storeLink} href="/weather">
              Open forecast →
            </PortalLink>
          </div>
          <svg
            className={`${styles.display} ${styles.weatherArt}`}
            viewBox="0 0 300 160"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <path
                id="weather-cloud"
                d="M86 111a21 21 0 0 1-2-42 34 34 0 0 1 65-12 26 26 0 0 1 39 17 19 19 0 0 1 1 38Z"
              />
              <linearGradient id="cloud-face" x2=".8" y2="1">
                <stop stopColor="#faf7ff" />
                <stop offset="1" stopColor="#b4a3f0" />
              </linearGradient>
              <radialGradient id="sun-face" cx=".32" cy=".25" r=".85">
                <stop stopColor="#fff4dc" />
                <stop offset="1" stopColor="#efbc84" />
              </radialGradient>
            </defs>
            <ellipse cx="149" cy="137" rx="102" ry="12" fill="#211b39" />
            <ellipse
              cx="149"
              cy="137"
              rx="80"
              ry="7"
              stroke="#9788ba"
              fill="none"
            />
            <circle cx="190" cy="53" r="34" fill="#ad87a6" />
            <circle cx="187" cy="48" r="34" fill="url(#sun-face)" />
            <g className={styles.cloud}>
              <use
                href="#weather-cloud"
                transform="translate(4 7)"
                fill="#8474ab"
              />
              <use href="#weather-cloud" fill="url(#cloud-face)" />
            </g>
          </svg>
        </section>
        <section
          id="features"
          className={styles.features}
          aria-labelledby="features-title"
        >
          <p className={styles.kicker}>EXPLORE MYPORTAL</p>
          <h2 id="features-title">Tools for your day</h2>
          <div className={styles.grid}>
            {features.map(({ icon: Icon, title, description, action }) => (
              <article key={title} className={styles.card}>
                <div className={styles.icon}>
                  <Icon aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <PortalLink className={styles.featureLink} href={action.href}>
                  {action.label}
                </PortalLink>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <strong>MyPortal</strong>
        <span>
          Weather forecasts · Personal tasks · PDF tools · Electronics shop
        </span>
      </footer>
    </>
  );
}

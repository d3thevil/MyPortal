import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import DonutLargeOutlined from "@mui/icons-material/DonutLargeOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import { HomeBannerAction } from "@/components/HomeBannerAction";
import { PortalLink } from "@/components/PortalLink";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import styles from "./home.module.css";

const features = [
  {
    icon: PictureAsPdfOutlined,
    title: "Create and merge PDFs",
    description:
      "Turn JPG or PNG photos into a PDF, or combine unlocked PDFs in the order you choose. Your files stay on this device.",
    action: { href: "/pdf-tools", label: "Open PDF tools →" },
  },
  {
    icon: ChecklistOutlined,
    title: "Organize your tasks",
    description:
      "Set priorities and due dates, then find what needs your attention with search and filters.",
  },
  {
    icon: DonutLargeOutlined,
    title: "See your progress",
    description:
      "Check what’s pending, what’s in progress, and what you’ve finished from one dashboard.",
  },
];

export default function HomePage() {
  return (
    <>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <AutoAwesomeOutlined fontSize="small" aria-hidden="true" />{" "}
              MYPORTAL / PERSONAL WORKSPACE
            </p>
            <h1 id="home-title">
              Your day,
              <br />
              <span>assembled.</span>
            </h1>
            <p className={styles.lead}>
              Check the forecast, keep track of your tasks, and create or merge
              PDFs right on your device.
            </p>
            <div className={styles.actions}>
              <HomeBannerAction />
              <PortalLink href="/weather">Check weather →</PortalLink>
            </div>
          </div>
          <div className={styles.scene}>
            <label className={styles.motionControl}>
              <input type="checkbox" /> Pause animation
            </label>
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
        <section
          id="features"
          className={styles.features}
          aria-labelledby="features-title"
        >
          <div className={styles.weather}>
            <WbSunnyOutlined fontSize="large" />
            <span>
              <strong>Weather forecast</strong>
              <br />
              Search a city for air quality, current conditions, and the week
              ahead.
            </span>
            <PortalLink className={styles.featureLink} href="/weather">
              Open forecast →
            </PortalLink>
          </div>
          <p className={styles.kicker}>WITH A MYPORTAL ACCOUNT</p>
          <h2 id="features-title">Your personal workspace</h2>
          <div className={styles.grid}>
            {features.map(({ icon: Icon, title, description, action }) => (
              <article key={title} className={styles.card}>
                <div className={styles.icon}>
                  <Icon aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                {action && (
                  <PortalLink className={styles.featureLink} href={action.href}>
                    {action.label}
                  </PortalLink>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <strong>MyPortal</strong>
        <span>Weather forecasts · Personal tasks · PDF tools</span>
      </footer>
    </>
  );
}

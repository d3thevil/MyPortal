import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import DonutLargeOutlined from "@mui/icons-material/DonutLargeOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import { HomeBannerAction } from "@/components/HomeBannerAction";
import styles from "./home.module.css";

const features = [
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
  {
    icon: PersonOutlined,
    title: "Make it yours",
    description:
      "Update your name or password in My Profile and switch between light and dark mode from the header.",
  },
];

export default function HomePage() {
  return (
    <>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <AutoAwesomeOutlined fontSize="small" aria-hidden="true" /> YOUR
              PERSONAL WORKSPACE
            </p>
            <h1 id="home-title">
              Less clutter.
              <br />
              <span>More progress.</span>
            </h1>
            <p className={styles.lead}>
              Keep your tasks, deadlines, and progress together in one personal
              dashboard.
            </p>
            <div className={styles.actions}>
              <HomeBannerAction />
              <a href="#features">
                Explore features <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <figure className={styles.preview}>
            <figcaption>
              <span>Workspace overview</span>
              <span className={styles.sample}>Sample data</span>
            </figcaption>
            <div className={styles.progress}>
              <div>
                <small>Task completion</small>
                <strong>60%</strong>
                <small>3 of 5 tasks complete</small>
              </div>
              <div className={styles.ring} aria-hidden="true">
                <ChecklistOutlined />
              </div>
            </div>
            <p className={styles.recent}>RECENT TASKS</p>
            <ul className={styles.tasks}>
              <li>
                <span>Review weekly goals</span>
                <span className={styles.done}>Completed</span>
              </li>
              <li>
                <span>Draft project outline</span>
                <span className={styles.active}>In progress</span>
              </li>
              <li>
                <span>Plan next week</span>
                <span className={styles.pending}>Pending</span>
              </li>
            </ul>
          </figure>
        </section>
        <section
          id="features"
          className={styles.features}
          aria-labelledby="features-title"
        >
          <p className={styles.kicker}>INSIDE MYPORTAL</p>
          <h2 id="features-title">From to-do to done</h2>
          <div className={styles.grid}>
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className={styles.card}>
                <div className={styles.icon}>
                  <Icon aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <strong>MyPortal</strong>
        <span>Your personal workspace for tasks and progress.</span>
      </footer>
    </>
  );
}

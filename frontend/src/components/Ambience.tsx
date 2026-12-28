import styles from "./Ambience.module.css";

export function Ambience({
  variant = "edge",
}: {
  variant?: "edge" | "canvas" | "feature" | "quiet";
}) {
  return (
    <span aria-hidden="true" className={`${styles.field} ${styles[variant]}`} />
  );
}

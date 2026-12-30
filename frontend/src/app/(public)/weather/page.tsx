import WeatherPanel from "./WeatherPanel";
import theme from "@/components/ToolHero.module.css";
export const metadata = {
  title: "Weather | MyPortal",
  description:
    "Search cities worldwide for air quality, current conditions, and hourly and seven-day forecasts.",
};
export default function WeatherPage() {
  return (
    <div className={theme.sky}>
      <WeatherPanel />
    </div>
  );
}

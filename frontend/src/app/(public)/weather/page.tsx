import WeatherPanel from "./WeatherPanel";
export const metadata = {
  title: "Weather | MyPortal",
  description:
    "Search cities worldwide for air quality, current conditions, and hourly and seven-day forecasts.",
};
export default function WeatherPage() {
  return <WeatherPanel />;
}

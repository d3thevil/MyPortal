import WeatherPanel from "./WeatherPanel";
export const metadata = {
  title: "Weather | MyPortal",
  description:
    "Search cities worldwide for current conditions, hourly forecasts, and the week ahead.",
};
export default function WeatherPage() {
  return <WeatherPanel />;
}

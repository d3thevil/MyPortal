import { useEffect, useState } from "react";
import { Card, Stack, Typography, Link } from "@mui/material";
import { airQuality, type AirQuality, type Place } from "@/services/weather";

const bands = [
  [50, "Good", "#179866"],
  [100, "Moderate", "#eab308"],
  [150, "Unhealthy for sensitive groups", "#f97316"],
  [200, "Unhealthy", "#dc2626"],
  [300, "Very unhealthy", "#9333ea"],
  [Infinity, "Hazardous", "#881337"],
] as const;
function particles(n: number | null) {
  return n == null ? "—" : `${n.toFixed(1)} µg/m³`;
}
export function AirQualityCard({ place }: { place: Place }) {
  const [air, setAir] = useState<AirQuality | null>();
  useEffect(() => {
    const controller = new AbortController();
    void airQuality(place, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setAir(data);
      },
      () => {
        if (!controller.signal.aborted) setAir(null);
      },
    );
    return () => controller.abort();
  }, [place]);
  const index = Math.round(air?.us_aqi ?? 0);
  const [, category, color] = bands.find(([max]) => index <= max) ?? bands[5];
  return (
    <Card
      component="section"
      sx={{ mt: 2, p: 2.5, borderLeft: air ? `5px solid ${color}` : undefined }}
    >
      <Typography component="h3" variant="h6">
        Air quality
      </Typography>
      <div role="status">
        {air ? (
          <Stack
            direction="row"
            sx={{ alignItems: "center", flexWrap: "wrap", gap: 2, my: 1 }}
          >
            <strong>
              US AQI {index} · {category}
            </strong>
            <span>PM2.5: {particles(air.pm2_5)}</span>
            <span>PM10: {particles(air.pm10)}</span>
          </Stack>
        ) : air === null ? (
          "Air quality unavailable for this location."
        ) : (
          "Loading air quality…"
        )}
      </div>
      <Typography variant="caption" color="text.secondary">
        {air && `Estimated at ${air.time.slice(11, 16)} local time · `}
        <Link href="https://atmosphere.copernicus.eu/">
          CAMS ENSEMBLE
        </Link> via{" "}
        <Link href="https://open-meteo.com/en/docs/air-quality-api">
          Open-Meteo
        </Link>
      </Typography>
    </Card>
  );
}

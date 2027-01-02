"use client";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Container,
  Link,
  Stack,
  InputBase,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import MyLocationOutlined from "@mui/icons-material/MyLocationOutlined";
import {
  findCities,
  forecast,
  type Place,
  type Forecast,
} from "@/services/weather";
import { WeatherReport } from "@/components/WeatherReport";
import Search from "@mui/icons-material/Search";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import ArrowForward from "@mui/icons-material/ArrowForward";
import History from "@mui/icons-material/History";
import { ToolHero } from "@/components/ToolHero";
import s from "./WeatherPanel.module.css";

const storageKey = "myportal-weather-cities";
const suggestions: Place[] = [
  { label: "New Delhi, India", latitude: 28.61, longitude: 77.21 },
  { label: "London, UK", latitude: 51.51, longitude: -0.13 },
  { label: "New York, US", latitude: 40.71, longitude: -74.01 },
];
export default function WeatherPanel() {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<Place[]>([]);
  const [matches, setMatches] = useState<Place[]>([]);
  const historyVisible = !matches.length && recent.length > 0;
  const cities = matches.length
    ? matches
    : historyVisible
      ? recent
      : suggestions;
  const CityIcon = historyVisible ? History : PlaceOutlined;
  const [report, setReport] = useState<{ place: Place; data: Forecast }>();
  const debounce = useRef<number | undefined>(undefined);
  const [unit, setUnit] = useState("C");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const cities = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(cities))
          setRecent(
            cities
              .filter(
                (p) =>
                  typeof p?.label === "string" &&
                  Number.isFinite(p.latitude) &&
                  Number.isFinite(p.longitude),
              )
              .slice(0, 4),
          );
      } catch {
        /* Storage is optional. */
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      clearTimeout(debounce.current);
      active.current?.abort();
    };
  }, []);
  function remember(cities: Place[]) {
    setRecent(cities);
    try {
      localStorage.setItem(storageKey, JSON.stringify(cities));
    } catch {
      /* Keep history in memory only. */
    }
  }
  function start(message: string) {
    clearTimeout(debounce.current);
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setBusy(message);
    setError("");
    setMatches([]);
    return controller.signal;
  }
  async function search(name: string) {
    const signal = start("Finding cities…");
    try {
      const places = await findCities(name, signal);
      if (signal.aborted) return;
      if (!places.length)
        setError("No matches. Check the spelling or try a nearby city.");
      else setMatches(places);
    } catch {
      if (!signal.aborted) setError("City search failed. Try again shortly.");
    } finally {
      if (!signal.aborted) setBusy("");
    }
  }
  async function show(place: Place, save = true) {
    const signal = start("Loading forecast…");
    try {
      const data = await forecast(place, signal);
      if (signal.aborted) return;
      setReport({ place, data });
      setQuery("");
      if (save)
        remember(
          [
            place,
            ...recent.filter(
              (p) =>
                p.latitude !== place.latitude ||
                p.longitude !== place.longitude,
            ),
          ].slice(0, 4),
        );
    } catch {
      if (!signal.aborted)
        setError(
          `Could not load the forecast for ${place.label}. Please try again.`,
        );
    } finally {
      if (!signal.aborted) setBusy("");
    }
  }
  function locate() {
    const signal = start("Finding your location…");
    const failed = () => {
      if (!signal.aborted) {
        setBusy("");
        setError("Location unavailable. Search for a city instead.");
      }
    };
    if (!navigator.geolocation) return failed();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!signal.aborted)
          void show(
            {
              label: "Your location",
              latitude: coords.latitude,
              longitude: coords.longitude,
            },
            false,
          );
      },
      failed,
      { timeout: 10000 },
    );
  }
  return (
    <Container component="main" sx={{ py: { xs: 3, sm: 4 } }}>
      <Stack spacing={2}>
        <Stack
          direction="row"
          sx={{
            justifyContent: report ? "space-between" : "flex-end",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {report ? (
            <Typography variant="h1">Weather</Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Temperature unit
            </Typography>
          )}
          <ToggleButtonGroup
            exclusive
            size="small"
            value={unit}
            aria-label="Temperature unit"
            onChange={(_, value) => {
              if (value) setUnit(value);
            }}
          >
            {["C", "F"].map((u) => (
              <ToggleButton key={u} value={u}>
                °{u}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
        {!report && <ToolHero kind="weather" label="Local forecast" />}
        <section className={s.panel} aria-label="Find a forecast">
          <form
            className={s.tools}
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim().length >= 2 && !busy) void search(query.trim());
            }}
          >
            <div className={s.search}>
              <InputBase
                fullWidth
                placeholder="Search for a city or town"
                value={query}
                onChange={(e) => {
                  active.current?.abort();
                  setMatches([]);
                  setBusy("");
                  setError("");
                  const input = e.target.value;
                  setQuery(input);
                  clearTimeout(debounce.current);
                  if (input.trim().length >= 3)
                    debounce.current = window.setTimeout(
                      () => void search(input.trim()),
                      350,
                    );
                }}
                slotProps={{
                  input: { maxLength: 100, "aria-label": "City or town" },
                }}
              />
              <button
                aria-label="Search"
                type="submit"
                disabled={!!busy || query.trim().length < 2}
              >
                <Search />
                <span>Search</span>
              </button>
            </div>
            <button
              type="button"
              className={s.locate}
              onClick={locate}
              disabled={!!busy}
            >
              <MyLocationOutlined fontSize="small" />
              Use my location
            </button>
          </form>
          {busy && <Typography role="status">{busy}</Typography>}
          {error && <Alert severity="warning">{error}</Alert>}
          <div className={s.heading}>
            <Typography variant="subtitle2" role="status">
              {matches.length
                ? `Choose a location (${matches.length})`
                : historyVisible
                  ? "Recent cities"
                  : "Popular cities"}
            </Typography>
            {historyVisible && (
              <Button disabled={!!busy} onClick={() => remember([])}>
                Clear history
              </Button>
            )}
          </div>
          <div className={s.cities}>
            {cities.map((p) => {
              const [name, ...region] = p.label.split(", ");
              return (
                <button
                  type="button"
                  key={`${p.latitude}:${p.longitude}`}
                  disabled={!!busy}
                  onClick={() => void show(p)}
                >
                  <CityIcon />
                  <span>
                    <strong>{name}</strong>
                    {region.length > 0 && <small>{region.join(", ")}</small>}
                  </span>
                  <ArrowForward fontSize="small" />
                </button>
              );
            })}
          </div>
        </section>
      </Stack>
      {report && (
        <WeatherReport
          key={`${report.place.latitude}:${report.place.longitude}`}
          place={report.place}
          data={report.data}
          fahrenheit={unit === "F"}
        />
      )}
      {(report || matches.length > 0) && (
        <Typography
          component="footer"
          variant="caption"
          sx={{ mt: 2, color: "#b5b2cc", "& a": { color: "inherit" } }}
        >
          <Link href="https://open-meteo.com/">Open-Meteo</Link> ·{" "}
          <Link href="https://www.geonames.org/">GeoNames</Link> ·{" "}
          <Link
            href="https://atmosphere.copernicus.eu/"
            aria-label="CAMS ENSEMBLE"
          >
            CAMS
          </Link>{" "}
          ·{" "}
          <Link href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </Link>{" "}
          · Adapted data
        </Typography>
      )}
    </Container>
  );
}

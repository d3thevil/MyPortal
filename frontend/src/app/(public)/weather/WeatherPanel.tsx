"use client";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Container,
  Link,
  Stack,
  TextField,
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
    <Container maxWidth="md" component="main" sx={{ py: { xs: 3, sm: 6 } }}>
      <Stack spacing={2}>
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography variant="h1">Weather</Typography>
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
        <Typography color="text.secondary">
          Check air quality, current conditions, and the seven-day forecast.
        </Typography>
        <Stack
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim().length >= 2 && !busy) void search(query.trim());
          }}
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
        >
          <TextField
            fullWidth
            label="City or town"
            placeholder="Try Mumbai"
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
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <Button
            type="submit"
            disabled={!!busy || query.trim().length < 2}
            variant="contained"
          >
            Search
          </Button>
          <Button
            onClick={locate}
            disabled={!!busy}
            startIcon={<MyLocationOutlined />}
            variant="outlined"
            sx={{ whiteSpace: "nowrap", flexShrink: 0 }}
          >
            Use my location
          </Button>
        </Stack>
        {busy && <Typography role="status">{busy}</Typography>}
        {error && <Alert severity="warning">{error}</Alert>}
        {matches.length > 0 ? (
          <Stack>
            <Typography role="status">
              Choose a location ({matches.length})
            </Typography>
            {matches.map((p) => (
              <Button
                key={`${p.latitude}:${p.longitude}`}
                sx={{ justifyContent: "flex-start", textAlign: "left" }}
                onClick={() => void show(p)}
              >
                {p.label}
              </Button>
            ))}
          </Stack>
        ) : (
          <Stack
            direction="row"
            sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}
          >
            <Typography variant="body2">
              {recent.length ? "Recent cities" : "Try a city"}
            </Typography>
            {(recent.length ? recent : suggestions).map((p) => (
              <Chip
                key={`${p.latitude}:${p.longitude}`}
                label={p.label}
                onClick={() => void show(p)}
                disabled={!!busy}
                sx={{ maxWidth: "100%" }}
              />
            ))}
            {!!recent.length && (
              <Button disabled={!!busy} onClick={() => remember([])}>
                Clear history
              </Button>
            )}
          </Stack>
        )}
        <Typography variant="body2" color="text.secondary">
          <Link href="https://open-meteo.com/">Open-Meteo</Link> receives your
          search as you type and approximate coordinates for forecasts. Device
          location is optional. Recent cities stay in this browser.
        </Typography>
      </Stack>
      {report && (
        <WeatherReport
          place={report.place}
          data={report.data}
          fahrenheit={unit === "F"}
        />
      )}
      <details style={{ marginTop: 16, fontSize: "0.85rem" }}>
        <summary style={{ cursor: "pointer" }}>
          Data sources &amp; licensing
        </summary>
        Forecasts from <Link href="https://open-meteo.com/">Open-Meteo</Link>,
        locations from <Link href="https://www.geonames.org/">GeoNames</Link>.
        Data adapted and rounded under{" "}
        <Link href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </Link>
        .
      </details>
    </Container>
  );
}

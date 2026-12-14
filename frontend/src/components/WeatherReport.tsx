import { condition, type Forecast, type Place } from "@/services/weather";
import { AirQualityCard } from "./AirQualityCard";
import s from "./WeatherReport.module.css";

const clock = (value: string | null) => value?.slice(11, 16) || "—";
const value = (n: number | null, suffix: string) =>
  n == null ? "—" : `${Math.round(n)}${suffix}`;
export function WeatherReport({
  data,
  place,
  fahrenheit,
}: {
  data: Forecast;
  place: Place;
  fahrenheit: boolean;
}) {
  const { current: c, hourly: h, daily: d } = data;
  const temp = (n: number | null) =>
    n == null ? "—" : value(fahrenheit ? n * 1.8 + 32 : n, "°");
  const [symbol, summary, sky] = condition(c.weather_code, c.is_day);
  const start = h.time.findIndex((time) => time > c.time);
  const details = [
    ["Humidity", value(c.relative_humidity_2m, "%")],
    ["Wind", value(c.wind_speed_10m, " km/h")],
    ["Peak UV", d.uv_index_max[0] ?? "—"],
    ["Sunrise", clock(d.sunrise[0])],
    ["Sunset", clock(d.sunset[0])],
  ];
  return (
    <article className={s.report}>
      <section className={`${s.sky} ${s[c.is_day ? sky : "night"]}`}>
        <div className={s.top}>
          <div>
            <h2>{place.label}</h2>
            <div>
              {c.time.replace("T", " · ")} · {data.timezone}
            </div>
            <strong className={s.temp}>
              {temp(c.temperature_2m)}
              {fahrenheit ? "F" : "C"}
            </strong>
            <div>
              {summary} · Feels like {temp(c.apparent_temperature)}
            </div>
          </div>
          <span aria-hidden="true" className={s.symbol}>
            {symbol}
          </span>
        </div>
        <dl className={s.details}>
          {details.map(([key, text]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <AirQualityCard
        key={`${place.latitude}:${place.longitude}:${c.time}`}
        place={place}
      />
      <h2>Next 12 hours</h2>
      <p>Local time · Chance of precipitation</p>
      <ul className={s.hours} tabIndex={0} aria-label="Hourly forecast">
        {h.time.slice(start, start + 12).map((time, i) => {
          const j = i + start;
          const [icon, title] = condition(h.weather_code[j], h.is_day[j]);
          return (
            <li key={time}>
              {clock(time)}
              <span role="img" aria-label={title} title={title}>
                {icon}
              </span>
              <strong>{temp(h.temperature_2m[j])}</strong>
              <small>{value(h.precipitation_probability[j], "%")}</small>
            </li>
          );
        })}
      </ul>
      <h2>7-day forecast</h2>
      <p>Daily high / low</p>
      <ul className={s.days}>
        {d.time.map((date, i) => {
          const [icon, title] = condition(d.weather_code[i]);
          return (
            <li key={date}>
              <b>
                {i === 0
                  ? "Today"
                  : new Date(date + "T12:00:00Z").toLocaleDateString("en", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      timeZone: "UTC",
                    })}
              </b>
              <span>
                <span aria-hidden="true">{icon}</span> {title}
              </span>
              <strong>
                {temp(d.temperature_2m_max[i])} /{" "}
                {temp(d.temperature_2m_min[i])}
              </strong>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

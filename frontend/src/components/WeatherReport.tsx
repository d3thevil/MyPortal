import { condition, type Forecast, type Place } from "@/services/weather";
import { AirQualityCard } from "./AirQualityCard";
import { WeatherScene } from "./WeatherScene";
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
  const [, summary, sky] = condition(c.weather_code, c.is_day);
  const lows = d.temperature_2m_min,
    highs = d.temperature_2m_max;
  const low = Math.min(...lows.filter((n): n is number => n !== null));
  const high = Math.max(...highs.filter((n): n is number => n !== null));
  const position = (n: number) =>
    high === low ? 50 : (100 * (n - low)) / (high - low);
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
      <section className={s.sky}>
        <WeatherScene sky={sky} night={!c.is_day} />
        <div className={s.top}>
          <small>
            Local time · {clock(c.time)} · {c.time.slice(0, 10)}
          </small>
          <h2>{place.label}</h2>
          <strong className={s.temp}>
            {temp(c.temperature_2m)}
            <sup>{fahrenheit ? "F" : "C"}</sup>
          </strong>
          <div>
            <b>{summary}</b> · Feels like {temp(c.apparent_temperature)}
          </div>
          <div>
            High {temp(highs[0])} · Low {temp(lows[0])}
          </div>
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
      <section className={s.card}>
        <h2>Next 12 hours</h2>
        <p>{data.timezone.replaceAll("_", " ")} · Chance of precipitation</p>
        <ul className={s.hours} tabIndex={0} aria-label="Hourly forecast">
          {h.time.slice(start, start + 12).map((time, i) => {
            const j = i + start;
            const [icon, title] = condition(h.weather_code[j], h.is_day[j]);
            return (
              <li key={time} style={{ animationDelay: `${i * 40}ms` }}>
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
      </section>
      <div className={s.lower}>
        <section className={s.card}>
          <h2>7-day forecast</h2>
          <p>Daily range · Low to high</p>
          <ul className={s.days}>
            {d.time.map((date, i) => {
              const [icon, title] = condition(d.weather_code[i]);
              const min = lows[i],
                max = highs[i];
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
                  <div className={s.range}>
                    {temp(min)}
                    <span aria-hidden="true">
                      {min != null && max != null && (
                        <i
                          style={{
                            left: `${position(min)}%`,
                            right: `${100 - position(max)}%`,
                          }}
                        />
                      )}
                    </span>
                    <strong>{temp(max)}</strong>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <AirQualityCard key={c.time} place={place} />
      </div>
    </article>
  );
}

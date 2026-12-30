"use client";
import { PortalLink } from "@/components/PortalLink";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Art, Copy, Widget } from "./Widget";
import { groups, tools } from "./registry";
import type { Tool } from "./core";
import s from "./hub.module.css";
function save(key: string, list: string[]) {
  try {
    localStorage.setItem("mp.calc.v1." + key, JSON.stringify(list));
  } catch {
    /* private browsing */
  }
}
function read(key: string): string[] {
  try {
    const list = JSON.parse(localStorage.getItem("mp.calc.v1." + key) || "[]");
    return Array.isArray(list)
      ? list.filter((id) => tools.some((t) => t.slug === id))
      : [];
  } catch {
    return [];
  }
}
const popular = [
  "scientific",
  "emi",
  "fd",
  "rd",
  "loan-comparison",
  "sip",
  "gst",
  "percentage",
  "length",
  "weight",
  "temperature",
];
export default function Hub({ slug }: { slug?: string }) {
  const [q, Q] = useState(""),
    [group, G] = useState("Popular"),
    [stars, F] = useState<string[]>([]),
    [recent, R] = useState<string[]>([]),
    ref = useRef<HTMLInputElement>(null),
    [unit, U] = useState("length");
  useEffect(() => {
    const ids = read("recent");
    if (slug) {
      ids.splice(
        0,
        ids.length,
        slug,
        ...ids.filter((id) => id !== slug).slice(0, 9),
      );
      save("recent", ids);
    }
    const frame = requestAnimationFrame(() => {
      R(ids);
      F(read("stars"));
    });
    function focus(e: KeyboardEvent) {
      if (
        ref.current &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        ref.current.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", focus);
    };
  }, [slug]);
  const router = useRouter();
  const current = tools.find((t) => t.slug === slug),
    query = q.trim().toLowerCase();
  function star(t: Tool) {
    const on = stars.includes(t.slug);
    return (
      <button
        aria-pressed={on}
        aria-label={"Favorite " + t.name}
        onClick={() => {
          const ids = on
            ? stars.filter((x) => x !== t.slug)
            : [...stars, t.slug];
          save("stars", ids);
          F(ids);
        }}
      >
        {on ? "★" : "☆"}
      </button>
    );
  }
  function list(items: Tool[]) {
    return (
      <div className={s.list}>
        {items.length ? (
          items.map((t) => (
            <div key={t.slug}>
              <PortalLink href={"/calculators/" + t.slug}>
                {t.name} ↗
              </PortalLink>
              {star(t)}
            </div>
          ))
        ) : (
          <p>No calculators here. Try another category or search.</p>
        )}
      </div>
    );
  }
  function filtered(g: string) {
    const ids =
      g === "Favorites"
        ? stars
        : g === "Recent"
          ? recent
          : g === "Popular"
            ? popular
            : null;
    return ids
      ? ids.map((id) => tools.find((t) => t.slug === id)!)
      : tools.filter((t) => t.group === g);
  }
  const results = query
    ? tools.filter((t) =>
        [t.name, t.group, t.tags, ...t.fields, ...Object.keys(t.units ?? {})]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    : filtered(group);
  return (
    <main className={s.wrap}>
      <nav>
        <PortalLink href="/">Home</PortalLink> /{" "}
        <PortalLink href="/calculators">Calculator Hub</PortalLink>
        {current && ` / ${current.group}`}
      </nav>
      {current ? (
        <>
          <div className={s.heading}>
            <h1>
              {current.name} {current.units ? "Converter" : "Calculator"}
            </h1>
            <div>
              {star(current)} <Copy share text="" />
            </div>
          </div>
          <div className={s.workspace}>
            <Widget t={current} standalone />
            <div>
              <h2>How it works</h2>
              <p>{current.formula}</p>
              {["Business", "Finance"].includes(current.group) && (
                <p>
                  Illustrative estimates only, not guarantees or professional
                  advice. Currency selection changes notation, not exchange
                  value.
                </p>
              )}
              {current.defaults.length > 0 && (
                <details>
                  <summary>Example</summary>
                  {current.fields.map((f, i) => (
                    <p key={f}>
                      {f}:{" "}
                      {Object.entries(current.choices?.[f] ?? {}).find(
                        ([, value]) => value === current.defaults[i],
                      )?.[0] ?? current.defaults[i]}
                    </p>
                  ))}
                  {Object.entries(current.run!(...current.defaults)).map(
                    ([k, x]) => (
                      <p key={k}>
                        {k}: {x}
                      </p>
                    ),
                  )}
                </details>
              )}
            </div>
          </div>
          <h2>Related calculators</h2>
          {list(
            tools
              .filter((t) => t.group === current.group && t !== current)
              .slice(0, 6),
          )}
        </>
      ) : (
        <>
          <section className={s.hero}>
            <div>
              <small>
                {tools.length} TOOLS · {groups.length} CATEGORIES
              </small>
              <h1>
                Every calculation.
                <br />
                One place.
              </h1>
              <p>
                Plan payments, convert measurements and solve everyday math in
                your browser.
              </p>
              <input
                ref={ref}
                type="search"
                aria-label="Search calculators"
                placeholder="Search calculators   ⌘ / Ctrl K"
                value={q}
                onChange={(e) => Q(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results.length)
                    router.push("/calculators/" + results[0].slug);
                  if (e.key === "ArrowDown")
                    document
                      .querySelector<HTMLAnchorElement>("#browse a")
                      ?.focus();
                }}
              />
              <PortalLink href="#browse">Explore calculators ↓</PortalLink>
            </div>
            <Art />
          </section>
          <section id="browse">
            <h2>{query ? "Search results" : "Browse calculators"}</h2>
            {["Popular", "Favorites", "Recent", ...groups].map((g) => (
              <button
                key={g}
                aria-pressed={!query && g === group}
                onClick={() => {
                  G(g);
                  Q("");
                }}
              >
                {g} · {filtered(g).length}
              </button>
            ))}
            {group === "Recent" && !query && (
              <button
                onClick={() => {
                  save("recent", []);
                  R([]);
                }}
              >
                Clear recent
              </button>
            )}
            {list(results)}
          </section>
          <section className={s.hero}>
            <div>
              <h2>Quick calculator</h2>
              <Widget t={tools[0]} />
            </div>
            <div>
              <h2>Convert units</h2>
              <select
                aria-label="Measurement"
                value={unit}
                onChange={(e) => U(e.target.value)}
              >
                {tools
                  .filter((t) => t.units)
                  .map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.name}
                    </option>
                  ))}
              </select>
              <Widget key={unit} t={tools.find((t) => t.slug === unit)!} />
            </div>
          </section>
          <h2>Questions</h2>
          {[
            ["Do I need an account?", "No. These tools are free and public."],
            [
              "What is saved?",
              "Only favorite and recent tool IDs are saved locally. Inputs stay in memory.",
            ],
            [
              "Can I work offline?",
              "An already loaded calculation runs locally. Opening pages requires a connection.",
            ],
            [
              "Are investment returns guaranteed?",
              "No. Results model your assumptions, not future performance.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              {a}
            </details>
          ))}
        </>
      )}
      <footer>
        <PortalLink href="/">MyPortal</PortalLink> /{" "}
        <PortalLink href="/calculators">Calculator Hub</PortalLink>
      </footer>
    </main>
  );
}

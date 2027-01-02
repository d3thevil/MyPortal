"use client";
import { ToolHero } from "@/components/ToolHero";
import { PortalLink } from "@/components/PortalLink";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Art, Copy, Widget } from "./Widget";
import { groups, tools } from "./registry";
import type { Tool } from "./core";
import s from "./hub.module.css";
import Search from "@mui/icons-material/SearchRounded";
import Close from "@mui/icons-material/CloseRounded";
import Star from "@mui/icons-material/StarRounded";
import Outline from "@mui/icons-material/StarBorderRounded";
import History from "@mui/icons-material/HistoryRounded";
import Trending from "@mui/icons-material/TrendingUpRounded";
import Grid from "@mui/icons-material/GridViewRounded";
import Calculate from "@mui/icons-material/CalculateOutlined";
import Bank from "@mui/icons-material/AccountBalanceOutlined";
import Ruler from "@mui/icons-material/StraightenRounded";
import Work from "@mui/icons-material/WorkOutlineRounded";
import Functions from "@mui/icons-material/FunctionsRounded";
import Calendar from "@mui/icons-material/CalendarTodayOutlined";
import Gear from "@mui/icons-material/SettingsOutlined";
import Memory from "@mui/icons-material/MemoryRounded";

const icons: Record<string, typeof Calculate> = {
  Basic: Calculate,
  Finance: Bank,
  Units: Ruler,
  Business: Work,
  Math: Functions,
  Everyday: Calendar,
  Engineering: Gear,
  Digital: Memory,
};
const views = {
  Popular: Trending,
  All: Grid,
  Favorites: Outline,
  Recent: History,
};

function searchTools(query: string) {
  const terms = query.split(/\s+/);
  return tools
    .flatMap((tool) => {
      const name = tool.name.toLowerCase();
      const text = [
        name,
        tool.slug,
        tool.group,
        tool.tags,
        ...tool.fields,
        ...Object.keys(tool.units ?? {}),
        tool.units ? "converter" : "calculator",
      ]
        .join(" ")
        .toLowerCase();
      if (!terms.every((term) => text.includes(term))) return [];
      const rank =
        name === query || tool.slug === query
          ? 0
          : name.startsWith(query)
            ? 1
            : terms.every((term) => name.includes(term))
              ? 2
              : 3;
      return [{ tool, rank }];
    })
    .sort((a, b) => a.rank - b.rank)
    .map((match) => match.tool);
}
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
        {on ? <Star /> : <Outline />}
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
    if (g === "All") return tools;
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
  const results = query ? searchTools(query) : filtered(group);
  function clearSearch() {
    Q("");
    ref.current?.focus();
  }
  return (
    <main className={s.wrap}>
      {current && (
        <nav>
          <PortalLink href="/">Home</PortalLink> /{" "}
          <PortalLink href="/calculators">Calculator Hub</PortalLink>
          {current && ` / ${current.group}`}
        </nav>
      )}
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
          <ToolHero
            kind="calculator"
            label={`${tools.length} tools · ${groups.length} categories`}
            illustration={
              <div className={s.illustration}>
                <Art />
              </div>
            }
          />
          <section
            id="browse"
            className={s.browse}
            aria-labelledby="browse-title"
            onKeyDown={(e) => {
              if (e.key === "Escape" && q) {
                e.preventDefault();
                clearSearch();
              }
              if (
                !["ArrowDown", "ArrowUp"].includes(e.key) ||
                e.target instanceof HTMLSelectElement ||
                e.nativeEvent.isComposing
              )
                return;
              const links = Array.from(e.currentTarget.querySelectorAll("a"));
              const index = links.findIndex((link) => link === e.target);
              if (index < 0 && e.target !== ref.current) return;
              e.preventDefault();
              if (e.key === "ArrowDown") links[index + 1]?.focus();
              else (links[index - 1] ?? ref.current)?.focus();
            }}
          >
            <div className={s.directoryTitle}>
              <h2 id="browse-title">Browse calculators</h2>
              <span role="status">
                {query
                  ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
                  : `${tools.length} tools · ${groups.length} categories`}
              </span>
            </div>
            <div className={s.find}>
              <Search />
              <input
                ref={ref}
                type="search"
                aria-label="Search calculators"
                placeholder="Search calculators, e.g. EMI, GST, length"
                aria-controls="calculator-results"
                aria-keyshortcuts="Control+k Meta+k"
                autoComplete="off"
                value={q}
                onChange={(e) => Q(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    results.length &&
                    !e.nativeEvent.isComposing
                  )
                    router.push("/calculators/" + results[0].slug);
                }}
              />
              {q ? (
                <button aria-label="Clear search" onClick={clearSearch}>
                  <Close />
                </button>
              ) : (
                <kbd>Ctrl / ⌘ K</kbd>
              )}
            </div>
            {!query && (
              <div className={s.filters}>
                <div role="group" aria-label="Quick views">
                  {Object.entries(views).map(([g, Icon]) => (
                    <button
                      key={g}
                      aria-pressed={g === group}
                      onClick={() => G(g)}
                    >
                      <Icon fontSize="small" />
                      {g} <span>{filtered(g).length}</span>
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Browse by category"
                  value={groups.some((g) => g === group) ? group : ""}
                  onChange={(e) => G(e.target.value || "All")}
                >
                  <option value="">All categories</option>
                  {groups.map((g) => (
                    <option value={g} key={g}>
                      {g} ({filtered(g).length})
                    </option>
                  ))}
                </select>
                {group === "Recent" && recent.length > 0 && (
                  <button
                    onClick={() => {
                      save("recent", []);
                      R([]);
                    }}
                  >
                    Clear recent
                  </button>
                )}
              </div>
            )}
            <div id="calculator-results" className={s.cards}>
              {results.map((t) => {
                const Icon = icons[t.group] ?? Calculate;
                return (
                  <div key={t.slug} className={s.card} data-group={t.group}>
                    <PortalLink href={"/calculators/" + t.slug}>
                      <span className={s.badge}>
                        <Icon />
                      </span>
                      <span>
                        {t.name}
                        <small>{t.group}</small>
                      </span>
                    </PortalLink>
                    {star(t)}
                  </div>
                );
              })}
              {!results.length && (
                <div className={s.empty}>
                  <strong>
                    {query
                      ? "No calculators found"
                      : group === "Favorites"
                        ? "No favorites yet"
                        : "No recent calculators"}
                  </strong>
                  <p>
                    {query
                      ? "Try a name or unit like EMI, percentage or kg."
                      : group === "Favorites"
                        ? "Select the star beside a calculator to save it here."
                        : "Calculators you open will appear here."}
                  </p>
                  <button onClick={query ? clearSearch : () => G("Popular")}>
                    {query ? "Clear search" : "Browse popular"}
                  </button>
                </div>
              )}
            </div>
          </section>
          <section className={s.quickTools}>
            <div>
              <h2>Quick calculator</h2>
              <Widget t={tools[0]} />
            </div>
            <div>
              <h2>Convert units</h2>
              <Widget
                t={tools.find((t) => t.slug === unit)!}
                titleControl={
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
                }
              />
            </div>
          </section>
          <section className={s.questions}>
            <h2>Frequently asked questions</h2>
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
                <p>{a}</p>
              </details>
            ))}
          </section>
        </>
      )}
      <footer>
        <PortalLink href="/">MyPortal</PortalLink> /{" "}
        <PortalLink href="/calculators">Calculator Hub</PortalLink>
      </footer>
    </main>
  );
}

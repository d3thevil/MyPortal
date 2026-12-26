export const tools = [
  ["json", "JSON formatter", "{}", "Validate, indent or minify JSON."],
  [
    "code",
    "Code beautifier",
    "</>",
    "Format JavaScript, TypeScript, HTML or CSS without running it.",
  ],
  [
    "base64",
    "Base64 codec",
    "64",
    "Encode and decode UTF-8 text. Base64 is not encryption.",
  ],
  [
    "url",
    "URL codec",
    "%",
    "Encode or decode a URL component, such as a query value.",
  ],
  ["uuid", "UUID generator", "#", "Generate random version 4 identifiers."],
  [
    "time",
    "Unix timestamp",
    "◷",
    "Convert Unix seconds or milliseconds to dates and back.",
  ],
  [
    "markdown",
    "Markdown preview",
    "M↓",
    "Preview headings, lists, quotes, emphasis, links and code. HTML and remote images are disabled.",
  ],
  [
    "regex",
    "Regex tester",
    ".*",
    "Test JavaScript regular expressions against sample text.",
  ],
  [
    "diff",
    "Text comparison",
    "±",
    "Compare two texts line by line. Minus means removed, plus means added.",
  ],
  ["color", "Color converter", "◐", "Convert HEX, RGB and HSL colors."],
  [
    "gradient",
    "CSS gradient",
    "◩",
    "Design a linear or radial gradient and copy the CSS.",
  ],
  [
    "lorem",
    "Lorem ipsum",
    "¶",
    "Generate placeholder paragraphs for a layout.",
  ],
  [
    "case",
    "Text case",
    "Aa",
    "Switch between sentence, title, upper, lower and developer cases.",
  ],
  [
    "count",
    "Word & character count",
    "123",
    "Count words, characters, lines and UTF-8 bytes.",
  ],
] as const;
export type Tool = (typeof tools)[number][0];
export const modes: Partial<Record<Tool, string[]>> = {
  json: ["2 spaces", "4 spaces", "Minify"],
  code: ["JavaScript", "TypeScript", "HTML", "CSS"],
  base64: ["Encode", "Decode"],
  url: ["Encode", "Decode"],
  time: ["Seconds", "Milliseconds", "Date to Unix"],
  case: [
    "UPPERCASE",
    "lowercase",
    "Title Case",
    "Sentence case",
    "camelCase",
    "PascalCase",
    "snake_case",
    "kebab-case",
  ],
  gradient: ["Linear", "Radial"],
};
export function convert(id: Tool, text: string, mode: string) {
  if (id === "count")
    return `${text.trim() ? text.trim().split(/\s+/).length : 0} words\n${Array.from(text).length} characters\n${Array.from(text.replace(/\s/g, "")).length} without whitespace\n${text ? text.split("\n").length : 0} lines\n${new TextEncoder().encode(text).length} UTF-8 bytes`;
  if (!text) return "";
  if (id === "json") {
    const value = JSON.parse(text, (_, v) => {
      if (
        typeof v === "number" &&
        (!Number.isFinite(v) ||
          (Number.isInteger(v) && !Number.isSafeInteger(v)))
      )
        throw Error(
          "Number outside the safe range. Use a quoted string for large IDs.",
        );
      return v;
    });
    return JSON.stringify(value, null, parseInt(mode) || 0);
  }
  if (id === "url")
    return mode === "Encode"
      ? encodeURIComponent(text)
      : decodeURIComponent(text);
  if (id === "base64") {
    if (mode === "Decode")
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
        Uint8Array.from(atob(text), (c) => c.charCodeAt(0)),
      );
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }
  if (id === "time") {
    const reverse = mode === "Date to Unix";
    if (!reverse && !/^-?\d+$/.test(text.trim()))
      throw Error("Enter an integer timestamp.");
    const date = reverse
      ? new Date(text)
      : new Date(Number(text) * (mode === "Seconds" ? 1000 : 1));
    if (!Number.isFinite(date.getTime()))
      throw Error("Enter a valid date or timestamp.");
    return `UTC: ${date.toISOString()}\nLocal: ${date.toLocaleString()}\nSeconds: ${Math.floor(+date / 1000)}\nMilliseconds: ${+date}`;
  }
  if (id === "case") {
    if (mode === "UPPERCASE") return text.toUpperCase();
    if (mode === "lowercase") return text.toLowerCase();
    if (mode === "Sentence case")
      return text
        .toLowerCase()
        .replace(/(^|[.!?]\s+)(\s*\p{L})/gu, (m) => m.toUpperCase());
    if (mode === "Title Case")
      return text
        .toLowerCase()
        .replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
    const words =
      text
        .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu) ?? [];
    if (mode === "snake_case" || mode === "kebab-case")
      return words.join(mode === "snake_case" ? "_" : "-");
    return words
      .map((w, i) =>
        !i && mode === "camelCase" ? w : w[0].toUpperCase() + w.slice(1),
      )
      .join("");
  }
  return "";
}
export function compare(left: string, right: string) {
  if (left === right) return "Texts are identical.";
  const a = left ? left.split("\n") : [],
    b = right ? right.split("\n") : [];
  if (Math.max(a.length, b.length) > 1500)
    throw Error("Compare up to 1,500 lines per side.");
  const lengths = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lengths[i][j] =
        a[i] === b[j]
          ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
  const lines = [];
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) {
      lines.push("  " + a[i++]);
      j++;
    } else if (
      j === b.length ||
      (i < a.length && lengths[i + 1][j] >= lengths[i][j + 1])
    )
      lines.push("- " + a[i++]);
    else lines.push("+ " + b[j++]);
  }
  return lines.join("\n");
}
export function colorValues(input: string) {
  const value = input.trim();
  if (
    !/^(?:#[\da-f]{3}(?:[\da-f]{3})?|(?:rgb|hsl)\([\d.,% +\-]+\))$/i.test(
      value,
    ) ||
    !CSS.supports("color", value)
  )
    throw Error("Use #abc, #aabbcc, rgb(1, 2, 3) or hsl(120, 50%, 50%).");
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min,
    l = (max + min) / 510,
    s = delta ? delta / 255 / (1 - Math.abs(2 * l - 1)) : 0;
  const hue = !delta
    ? 0
    : max === r
      ? (g - b) / delta
      : max === g
        ? (b - r) / delta + 2
        : (r - g) / delta + 4;
  const hex =
    "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  return `${hex}\nrgb(${r}, ${g}, ${b})\nhsl(${Math.round(hue * 60 + 360) % 360}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}
export async function beautify(text: string, mode: string) {
  const { format } = await import("prettier/standalone");
  const parser = mode === "JavaScript" ? "babel" : mode.toLowerCase();
  const plugins =
    parser === "html"
      ? [await import("prettier/plugins/html")]
      : parser === "css"
        ? [await import("prettier/plugins/postcss")]
        : [
            await import("prettier/plugins/estree"),
            parser === "babel"
              ? await import("prettier/plugins/babel")
              : await import("prettier/plugins/typescript"),
          ];
  return format(text, { parser, plugins, embeddedLanguageFormatting: "off" });
}

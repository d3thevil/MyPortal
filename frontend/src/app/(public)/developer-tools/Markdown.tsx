import { createElement, type ReactNode } from "react";

// Only construct React elements. Never interpret user input as HTML or load images.
function inline(text: string) {
  return text
    .split(
      /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g,
    )
    .map((v, i) => {
      if (i % 2 === 0) return v;
      if (v.startsWith("`")) return <code key={i}>{v.slice(1, -1)}</code>;
      if (v.startsWith("**")) return <strong key={i}>{v.slice(2, -2)}</strong>;
      if (v.startsWith("*")) return <em key={i}>{v.slice(1, -1)}</em>;
      const end = v.indexOf("](");
      return (
        <a key={i} href={v.slice(end + 2, -1)} target="_blank" rel="noreferrer">
          {v.slice(1, end)}
        </a>
      );
    });
}
export default function Markdown({ text }: { text: string }) {
  const lines = text.split("\n"),
    nodes: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      key = i,
      heading = line.match(/^(#{1,6})\s+(.+)/);
    if (line.startsWith("```")) {
      const block = [];
      while (++i < lines.length && !lines[i].startsWith("```"))
        block.push(lines[i]);
      nodes.push(
        <pre key={key}>
          <code>{block.join("\n")}</code>
        </pre>,
      );
    } else if (heading)
      nodes.push(
        createElement(`h${heading[1].length}`, { key }, inline(heading[2])),
      );
    else if (/^(-|\*|\d+\.)\s+/.test(line)) {
      const ordered = /^\d/.test(line),
        pattern = ordered ? /^\d+\.\s+/ : /^[-*]\s+/,
        items = [];
      while (i < lines.length && pattern.test(lines[i])) {
        items.push(<li key={i}>{inline(lines[i].replace(pattern, ""))}</li>);
        i++;
      }
      i--;
      nodes.push(createElement(ordered ? "ol" : "ul", { key }, items));
    } else if (line.startsWith("> "))
      nodes.push(<blockquote key={key}>{inline(line.slice(2))}</blockquote>);
    else if (line) nodes.push(<p key={key}>{inline(line)}</p>);
  }
  return nodes;
}

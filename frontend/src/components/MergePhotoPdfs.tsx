"use client";
import { useRef, useState } from "react";
import { Button, Alert } from "@mui/material";
import { photoPdf, type PhotoPage } from "@/services/photoPdf";
import { readPhotoPdf } from "@/services/portalPdfMerge";
import s from "./PhotoConverter.module.css";
type Item = { id: number; name: string; size: number; pages: PhotoPage[] };
export function MergePhotoPdfs() {
  const [items, setItems] = useState<Item[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const picker = useRef<HTMLInputElement>(null),
    seq = useRef(0);
  const count = items.reduce((a, x) => a + x.pages.length, 0);
  async function add(files: File[]) {
    setError("");
    setNotice("");
    if (!files.length) return;
    if (
      files.length + items.length > 12 ||
      [...items, ...files].reduce((a, x) => a + x.size, 0) > 30_000_000
    ) {
      setError("Choose up to 12 PDFs and 30 MB in total.");
      return;
    }
    setBusy(true);
    try {
      const extra: Item[] = [];
      for (const f of files) {
        try {
          extra.push({
            name: f.name,
            size: f.size,
            id: seq.current++,
            pages: await readPhotoPdf(f),
          });
        } catch (cause) {
          throw new Error(
            `${f.name}: ${cause instanceof Error ? cause.message : "Could not read PDF."}`,
          );
        }
      }
      if (count + extra.reduce((a, x) => a + x.pages.length, 0) > 120)
        throw new Error("Choose up to 120 pages total.");
      setItems([...items, ...extra]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read PDFs.");
    } finally {
      setBusy(false);
    }
  }
  function move(i: number, d: number) {
    const copy = [...items];
    [copy[i], copy[i + d]] = [copy[i + d], copy[i]];
    setItems(copy);
    setNotice("");
  }
  return (
    <section className={s.panel}>
      <h2>1. Choose PDFs</h2>
      <p>
        Combine two or more PDFs exported by Photos to PDF. Files from other
        apps are not supported. Up to 12 files, 120 pages and 30 MB total.
      </p>
      <input
        ref={picker}
        hidden
        multiple
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          void add(files);
        }}
      />
      <Button
        variant="outlined"
        disabled={busy}
        onClick={() => picker.current?.click()}
      >
        Choose PDFs
      </Button>
      {error && <Alert severity="warning">{error}</Alert>}
      <h2 className={s.step}>2. Arrange and download</h2>
      {!items.length && (
        <p>Your selected files will appear here in merge order.</p>
      )}
      <ol className={s.list}>
        {items.map((f, i) => (
          <li key={f.id}>
            <strong>
              {i + 1}. {f.name} · {f.pages.length} pages
            </strong>
            <div>
              <Button disabled={busy || i === 0} onClick={() => move(i, -1)}>
                Earlier
              </Button>
              <Button
                disabled={busy || i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                Later
              </Button>
              <Button
                color="error"
                disabled={busy}
                onClick={() => {
                  setItems(items.filter((x) => x !== f));
                  setNotice("");
                }}
              >
                Remove
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button
        variant="contained"
        disabled={busy || items.length < 2}
        onClick={() => {
          try {
            const url = URL.createObjectURL(
              photoPdf(items.flatMap((x) => x.pages)),
            );
            const a = document.createElement("a");
            a.href = url;
            a.download = "myportal-merged.pdf";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            setNotice(`Download started · ${count} pages`);
          } catch {
            setError("Could not merge the selected PDFs.");
          }
        }}
      >
        Download merged PDF
      </Button>
      <span role="status">{busy ? "Checking PDFs…" : notice}</span>
    </section>
  );
}

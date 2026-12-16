"use client";
import { useRef, useState } from "react";
import { Button, Alert } from "@mui/material";
import type { PDFDocument } from "pdf-lib";
import s from "./PhotoConverter.module.css";
type Item = { id: number; name: string; size: number; doc: PDFDocument };
export function MergePhotoPdfs() {
  const [items, setItems] = useState<Item[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const picker = useRef<HTMLInputElement>(null),
    seq = useRef(0);
  const count = items.reduce((a, x) => a + x.doc.getPageCount(), 0);
  async function add(files: File[]) {
    setError("");
    setNotice("");
    if (!files.length) return;
    setBusy(true);
    try {
      const { readPdf } = await import("@/services/pdfMerge");
      const extra: Item[] = [];
      const rejected: string[] = [];
      let bytes = items.reduce((sum, item) => sum + item.size, 0);
      let pages = count;
      for (const f of files) {
        try {
          if (items.length + extra.length >= 12 || bytes + f.size > 30_000_000)
            throw new Error("Selection limit: 12 files and 30 MB total.");
          const doc = await readPdf(f);
          if (pages + doc.getPageCount() > 120)
            throw new Error("Selection limit: 120 pages total.");
          extra.push({
            name: f.name,
            size: f.size,
            id: seq.current++,
            doc,
          });
          bytes += f.size;
          pages += doc.getPageCount();
        } catch (cause) {
          rejected.push(
            `${f.name}: ${cause instanceof Error ? cause.message : "Could not read PDF."}`,
          );
        }
      }
      setItems([...items, ...extra]);
      setError(rejected.join("\n"));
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
        Choose two or more unlocked PDFs. Files stay on this device. Up to 12
        files, 120 pages and 30 MB total.
      </p>
      <p>
        The download combines pages. Keep your originals for signatures,
        attachments, and interactive forms.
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
      {error && (
        <Alert severity="warning" sx={{ whiteSpace: "pre-line" }}>
          {error}
        </Alert>
      )}
      <h2 className={s.step}>2. Arrange and download</h2>
      {!items.length && (
        <p>Your selected files will appear here in merge order.</p>
      )}
      <ol className={s.list}>
        {items.map((f, i) => (
          <li key={f.id}>
            <strong>
              {i + 1}. {f.name} · {f.doc.getPageCount()} pages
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
        onClick={async () => {
          setBusy(true);
          setNotice("");
          setError("");
          try {
            const { mergePdfs } = await import("@/services/pdfMerge");
            const url = URL.createObjectURL(
              await mergePdfs(items.map((x) => x.doc)),
            );
            const a = document.createElement("a");
            a.href = url;
            a.download = "myportal-merged.pdf";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            setNotice(`Download started · ${count} pages`);
          } catch {
            setError("Could not merge the selected PDFs.");
          } finally {
            setBusy(false);
          }
        }}
      >
        Download merged PDF
      </Button>
      <span role="status">{busy ? "Processing PDFs…" : notice}</span>
    </section>
  );
}

"use client";
import { useRef, useState } from "react";
import { Alert, Button } from "@mui/material";
import s from "./PhotoConverter.module.css";

export function PdfReducer() {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  async function reduce(file: File) {
    setBusy(true);
    setError("");
    setMessage("");
    setResult(null);
    try {
      const { reducePdf } = await import("@/services/reducePdf");
      const blob = await reducePdf(file);
      if (blob) {
        setResult({
          blob,
          name: file.name.replace(/\.pdf$/i, "") + "-reduced.pdf",
        });
        setMessage(
          `${file.name}: ${file.size.toLocaleString()} → ${blob.size.toLocaleString()} bytes. Saved ${(file.size - blob.size).toLocaleString()} bytes.`,
        );
      } else
        setMessage(
          `${file.name}: no smaller copy was produced. Keep your original.`,
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reduce this PDF.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={s.panel}>
      <h2>Reduce an unlocked PDF</h2>
      <p>
        Choose one PDF up to 30 MB. This tool compresses document data on your
        device without lowering image quality. Scans and already compressed PDFs
        may not get smaller. Keep the original for digital signatures.
      </p>
      <input
        ref={picker}
        hidden
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void reduce(file);
        }}
      />
      <Button
        variant="outlined"
        disabled={busy}
        onClick={() => picker.current?.click()}
      >
        Choose PDF
      </Button>
      <p role="status">{busy ? "Reducing PDF…" : message}</p>
      {error && <Alert severity="error">{error}</Alert>}
      {result && (
        <Button
          variant="contained"
          onClick={() => {
            const url = URL.createObjectURL(result.blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = result.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          }}
        >
          Download smaller PDF
        </Button>
      )}
    </section>
  );
}

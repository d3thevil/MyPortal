"use client";
import { useRef, useState } from "react";
import { Alert, Button } from "@mui/material";
import s from "./PhotoConverter.module.css";

export function PdfReducer() {
  const picker = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File | null>(null);
  const [percent, setPercent] = useState(30);
  const [compressImages, setCompressImages] = useState(false);
  function clearResult() {
    setResult(null);
    setMessage("");
    setError("");
  }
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
      const blob = await reducePdf(file, percent, compressImages);
      if (blob) {
        setResult({
          blob,
          name: file.name.replace(/\.pdf$/i, "") + "-reduced.pdf",
        });
        setMessage(
          `${file.name}: ${file.size.toLocaleString()} → ${blob.size.toLocaleString()} bytes (${((100 * (file.size - blob.size)) / file.size).toFixed(1)}% smaller). ${blob.size <= Math.floor((file.size * (100 - percent)) / 100) ? "Target reached." : `The ${percent}% target wasn’t reached. You can still download this smaller copy.`}`,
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
        Choose one PDF up to 30 MB. Processing stays on your device. Keep the
        original for digital signatures.
      </p>
      <input
        ref={picker}
        hidden
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) {
            setSelected(file);
            clearResult();
          }
        }}
      />
      <Button
        variant="outlined"
        disabled={busy}
        onClick={() => picker.current?.click()}
      >
        Choose PDF
      </Button>
      {selected && (
        <p>
          {selected.name} · {selected.size.toLocaleString()} bytes
        </p>
      )}
      <label>
        Compression mode
        <select
          disabled={busy}
          value={compressImages ? "scan" : "lossless"}
          onChange={(e) => {
            setCompressImages(e.target.value === "scan");
            clearResult();
          }}
        >
          <option value="lossless">Keep image quality</option>
          <option value="scan">Stronger compression for JPEG scans</option>
        </select>
      </label>
      <p>
        {compressImages
          ? "Supported JPEG images may lose fine detail. Check names, marks and small print before using the copy. Other image formats stay unchanged."
          : "Images are left unchanged. If a scan barely shrinks, try stronger compression."}
      </p>
      <label>
        Aim to reduce by {percent}%
        <input
          aria-label="Target size reduction"
          aria-valuetext={`${percent} percent smaller`}
          type="range"
          min="1"
          max="99"
          value={percent}
          disabled={busy}
          onChange={(e) => {
            setPercent(Number(e.target.value));
            clearResult();
          }}
        />
      </label>
      <p>
        {selected
          ? `Target: ${Math.floor((selected.size * (100 - percent)) / 100).toLocaleString()} bytes or less. `
          : ""}
        This is a goal, not a guaranteed file size.
      </p>
      <Button
        variant="contained"
        disabled={!selected || busy}
        onClick={() => {
          if (selected) void reduce(selected);
        }}
      >
        Reduce PDF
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

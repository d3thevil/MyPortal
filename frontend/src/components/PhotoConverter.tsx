"use client";
import { useEffect, useRef, useState } from "react";
import { Alert, Button, Stack } from "@mui/material";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import { WorkspaceBanner } from "./WorkspaceBanner";
import { photoPdf, type PhotoPage } from "@/services/photoPdf";
import s from "./PhotoConverter.module.css";

type Photo = PhotoPage & { url: string; name: string };
async function prepare(file: File): Promise<Photo> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!(
    (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
    [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
  ))
    throw new Error("not a JPG or PNG");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("image processing unavailable");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const jpeg = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("could not read image"))),
        "image/jpeg",
        0.88,
      ),
    );
    return {
      jpeg,
      width: canvas.width,
      height: canvas.height,
      name: file.name,
      url: URL.createObjectURL(jpeg),
    };
  } finally {
    bitmap.close();
  }
}

export function PhotoConverter() {
  const [photos, setPhotos] = useState<Photo[]>([]),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null),
    urls = useRef(new Set<string>()),
    mounted = useRef(false),
    working = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const pool = urls.current;
    return () => {
      mounted.current = false;
      for (const url of pool) URL.revokeObjectURL(url);
      pool.clear();
    };
  }, []);
  async function add(files: File[]) {
    if (!files.length || working.current) return;
    setError("");
    setMessage("");
    if (files.length + photos.length > 12) {
      setError("Choose up to 12 photos per PDF.");
      return;
    }
    working.current = true;
    setBusy(true);
    const added: Photo[] = [],
      failures: string[] = [];
    try {
      for (const file of files) {
        if (!mounted.current) break;
        try {
          if (file.size > 10 * 1024 * 1024)
            throw new Error("larger than 10 MB");
          const p = await prepare(file);
          if (!mounted.current) {
            URL.revokeObjectURL(p.url);
            break;
          }
          urls.current.add(p.url);
          added.push(p);
        } catch {
          failures.push(file.name);
        }
      }
      if (mounted.current) {
        setPhotos((prev) => [...prev, ...added]);
        if (failures.length)
          setError(
            `Could not add ${failures.join(", ")}. Choose readable JPG or PNG files under 10 MB.`,
          );
      }
    } finally {
      working.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  function move(i: number, by: number) {
    setPhotos((prev) => {
      const next = [...prev];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
    setMessage("");
  }
  function download() {
    try {
      const url = URL.createObjectURL(photoPdf(photos));
      const a = document.createElement("a");
      a.href = url;
      a.download = "myportal-photos.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMessage("Your PDF is ready. Check your downloads.");
    } catch {
      setError("Could not create the PDF. Try fewer photos.");
    }
  }
  return (
    <Stack spacing={3}>
      <WorkspaceBanner
        label="PDF Tools"
        title="Photos to PDF"
        visual={<DescriptionOutlined />}
      >
        <p>One photo per page. Your files stay on this device.</p>
      </WorkspaceBanner>
      <section className={s.panel}>
        <h2>Choose your photos</h2>
        <p>
          Up to 12 JPG or PNG images, 10 MB each. Pages automatically fit
          portrait or landscape photos.
        </p>
        <input
          ref={picker}
          hidden
          type="file"
          multiple
          accept="image/jpeg,image/png"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            void add(files);
          }}
        />
        <Button
          variant="contained"
          disabled={busy || photos.length >= 12}
          onClick={() => picker.current?.click()}
        >
          Choose photos
        </Button>
      </section>
      {error && <Alert severity="warning">{error}</Alert>}
      <section className={s.panel}>
        <h2>Page order</h2>
        {!photos.length && (
          <p>Choose photos to preview and arrange your pages.</p>
        )}
        <ol className={s.list}>
          {photos.map((p, i) => (
            <li key={p.url}>
              <div
                className={s.thumb}
                role="img"
                aria-label={`Preview of ${p.name}`}
                style={{ backgroundImage: `url(${p.url})` }}
              />
              <strong>
                Page {i + 1} · {p.name}
              </strong>
              <div>
                <Button
                  disabled={busy || !i}
                  aria-label={`Move page ${i + 1} earlier`}
                  onClick={() => move(i, -1)}
                >
                  Earlier
                </Button>
                <Button
                  disabled={busy || i === photos.length - 1}
                  aria-label={`Move page ${i + 1} later`}
                  onClick={() => move(i, 1)}
                >
                  Later
                </Button>
                <Button
                  color="error"
                  disabled={busy}
                  aria-label={`Remove page ${i + 1}`}
                  onClick={() => {
                    setPhotos((prev) => prev.filter((x) => x !== p));
                    URL.revokeObjectURL(p.url);
                    urls.current.delete(p.url);
                    setMessage("");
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
          disabled={busy || !photos.length}
          onClick={download}
        >
          Download PDF
        </Button>
        <span role="status">{busy ? " Preparing photos…" : message}</span>
      </section>
    </Stack>
  );
}

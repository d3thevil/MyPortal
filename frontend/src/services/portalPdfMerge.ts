import { photoPdf, type PhotoPage } from "./photoPdf";

// Only import the exact image-only format written by photoPdf. Never silently
// discard annotations, text, signatures, or later revisions from arbitrary PDFs.
export async function readPhotoPdf(file: Blob): Promise<PhotoPage[]> {
  const invalid = () =>
    new Error(
      "Not an unchanged MyPortal photo PDF. Other PDFs are not supported.",
    );
  if (file.size > 30_000_000) throw new Error("The file exceeds 30 MB.");
  const tail = await file.slice(-160).text();
  const end = /startxref\n(\d+)\n%%EOF\n$/.exec(tail);
  if (!end) throw invalid();
  const at = Number(end[1]);
  if (at <= 0 || at >= file.size || file.size - at > 16000) throw invalid();
  const lines = (await file.slice(at).text()).split("\n");
  const count = Number(/^0 (\d+)$/.exec(lines[1])?.[1]);
  const n = (count - 3) / 3;
  if (lines[0] !== "xref" || !Number.isInteger(n) || n < 1 || n > 120)
    throw invalid();
  const pages: PhotoPage[] = [];
  for (let i = 0; i < n; i++) {
    const id = 4 + 3 * i;
    const obj = Number(/^(\d{10}) 00000 n $/.exec(lines[2 + id] ?? "")?.[1]);
    if (!Number.isSafeInteger(obj) || obj >= at) throw invalid();
    const prefix = new TextDecoder("latin1").decode(
      await file.slice(obj, obj + 320).arrayBuffer(),
    );
    const m =
      /^(\d+) 0 obj\n<< \/Type \/XObject \/Subtype \/Image \/Width (\d+) \/Height (\d+) \/ColorSpace \/DeviceRGB \/BitsPerComponent 8 \/Filter \/DCTDecode \/Length (\d+) >>\nstream\n/.exec(
        prefix,
      );
    if (!m || Number(m[1]) !== id) throw invalid();
    const width = Number(m[2]),
      height = Number(m[3]),
      len = Number(m[4]),
      start = obj + m[0].length;
    if (
      width < 1 ||
      height < 1 ||
      Math.max(width, height) > 2000 ||
      len < 4 ||
      start + len > at
    )
      throw invalid();
    pages.push({
      width,
      height,
      jpeg: file.slice(start, start + len, "image/jpeg"),
    });
  }
  const rebuilt = photoPdf(pages);
  if (rebuilt.size !== file.size) throw invalid();
  for (let pos = 0; pos < file.size; pos += 65536) {
    const [a, b] = await Promise.all(
      [file, rebuilt].map(
        async (f) =>
          new Uint8Array(await f.slice(pos, pos + 65536).arrayBuffer()),
      ),
    );
    if (!a.every((v, i) => v === b[i])) throw invalid();
  }
  return pages;
}

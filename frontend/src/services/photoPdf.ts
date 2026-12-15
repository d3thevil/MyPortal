// Image-only PDF: a catalog, a page tree, then a page, JPEG and paint stream per photo.
export type PhotoPage = { jpeg: Blob; width: number; height: number };
export function photoPdf(pages: PhotoPage[]) {
  if (!pages.length) throw new Error("Choose at least one photo.");
  const parts: BlobPart[] = [],
    offsets = [0];
  let size = 0;
  function write(data: string | Blob) {
    const part = typeof data === "string" ? new Blob([data]) : data;
    parts.push(part);
    size += part.size;
  }
  function object(id: number, body: string) {
    offsets[id] = size;
    write(`${id} 0 obj\n${body}`);
  }
  write("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  object(
    2,
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>\nendobj\n`,
  );
  pages.forEach(({ jpeg, width, height }, i) => {
    const id = 3 + i * 3;
    const [w, h] = width > height ? [842, 595] : [595, 842];
    const scale = Math.min((w - 40) / width, (h - 40) / height),
      iw = width * scale,
      ih = height * scale;
    object(
      id,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Photo ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>\nendobj\n`,
    );
    object(
      id + 1,
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`,
    );
    write(jpeg);
    write("\nendstream\nendobj\n");
    const paint = `q ${iw.toFixed(3)} 0 0 ${ih.toFixed(3)} ${((w - iw) / 2).toFixed(3)} ${((h - ih) / 2).toFixed(3)} cm /Photo Do Q\n`;
    object(
      id + 2,
      `<< /Length ${paint.length} >>\nstream\n${paint}endstream\nendobj\n`,
    );
  });
  const xref = size;
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (const pos of offsets.slice(1))
    write(`${String(pos).padStart(10, "0")} 00000 n \n`);
  write(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts, { type: "application/pdf" });
}

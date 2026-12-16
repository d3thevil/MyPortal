import { PDFName, PDFNumber, PDFRawStream } from "pdf-lib";

// Re-encode only simple RGB JPEGs. Masks, custom color transforms and other
// image formats need different handling; leaving them intact preserves layout.
export async function reduceScan(stream: PDFRawStream, ratio: number) {
  const { dict } = stream;
  const value = (key: string) => dict.lookup(PDFName.of(key))?.toString();
  if (
    value("Subtype") !== "/Image" ||
    value("Filter") !== "/DCTDecode" ||
    value("ColorSpace") !== "/DeviceRGB" ||
    value("BitsPerComponent") !== "8" ||
    [
      "Decode",
      "DecodeParms",
      "Mask",
      "SMask",
      "ImageMask",
      "F",
      "Alternates",
    ].some((key) => dict.has(PDFName.of(key)))
  )
    return null;
  const w = Number(value("Width")),
    h = Number(value("Height"));
  if (!(w > 0 && h > 0 && w * h <= 20_000_000) || stream.contents.length < 4096)
    return null;
  const bitmap = await createImageBitmap(
    new Blob([new Uint8Array(stream.contents)], { type: "image/jpeg" }),
    { imageOrientation: "none" },
  );
  try {
    if (bitmap.width !== w || bitmap.height !== h) return null;
    const scale = Math.min(
      1,
      Math.max(Math.sqrt(ratio), Math.min(1, 1100 / Math.max(w, h))),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.48 + 0.4 * ratio),
    );
    if (
      !blob ||
      blob.type !== "image/jpeg" ||
      blob.size >= stream.contents.length
    )
      return null;
    const copy = dict.clone();
    copy.set(PDFName.of("Width"), PDFNumber.of(canvas.width));
    copy.set(PDFName.of("Height"), PDFNumber.of(canvas.height));
    return PDFRawStream.of(copy, new Uint8Array(await blob.arrayBuffer()));
  } finally {
    bitmap.close();
  }
}

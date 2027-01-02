import { PDFArray, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";

// Skip masks, predictors and custom colour transforms rather than flattening pages.
export function scanInfo(stream: PDFRawStream) {
  const { dict } = stream;
  const value = (key: string) => dict.lookup(PDFName.of(key))?.toString();
  const gray = value("ColorSpace") === "/DeviceGray";
  const filters = dict.lookup(PDFName.of("Filter"));
  const filter =
    filters instanceof PDFArray && filters.size() === 1
      ? filters.lookup(0)?.toString()
      : filters?.toString();
  if (
    value("Subtype") !== "/Image" ||
    (filter !== "/DCTDecode" && filter !== "/FlateDecode") ||
    (!gray && value("ColorSpace") !== "/DeviceRGB") ||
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
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    w * h > 20_000_000 ||
    stream.contents.length < 4096
  )
    return null;
  return { stream, w, h, gray, jpeg: filter === "/DCTDecode" };
}

type Scan = NonNullable<ReturnType<typeof scanInfo>>;

async function decodeScan({ stream, w, h, jpeg, gray }: Scan) {
  const source = new Blob([new Uint8Array(stream.contents)], {
    type: jpeg ? "image/jpeg" : "application/octet-stream",
  });
  if (jpeg) return createImageBitmap(source, { imageOrientation: "none" });
  // Plain Flate images contain raw grayscale or RGB samples.
  const expected = w * h * (gray ? 1 : 3);
  // Limit decompression to the expected pixel count, even for malformed inputs.
  const pixels = new ImageData(w, h);
  const reader = source
    .stream()
    .pipeThrough(new DecompressionStream("deflate"))
    .getReader();
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.length > expected) return null;
      for (const byte of value) {
        if (gray) {
          const index = offset++ * 4;
          pixels.data[index] =
            pixels.data[index + 1] =
            pixels.data[index + 2] =
              byte;
          pixels.data[index + 3] = 255;
          continue;
        }
        pixels.data[offset + Math.floor(offset / 3)] = byte;
        if (++offset % 3 === 0) pixels.data[(offset / 3) * 4 - 1] = 255;
      }
    }
  } finally {
    await reader.cancel();
  }
  return offset === expected ? createImageBitmap(pixels) : null;
}

export async function reduceScan(scan: Scan, budget: number) {
  const { stream, w, h } = scan;
  if (budget >= stream.contents.length) return null;
  const bitmap = await decodeScan(scan);
  if (!bitmap) return null;
  const canvas = document.createElement("canvas");
  try {
    if (bitmap.width !== w || bitmap.height !== h) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let best: { blob: Blob; width: number; height: number } | undefined;
    let low = 0,
      high = 1;
    // Search from the original pixels. Keep full resolution for mild reductions.
    const minScale = Math.min(1, 640 / Math.max(w, h));
    for (let i = 0; i < 8; i++) {
      const level = i === 0 ? 1 : i === 1 ? 0 : (low + high) / 2;
      const scale = minScale + (1 - minScale) * Math.min(1, level / 0.65);
      const width = Math.max(1, Math.round(w * scale)),
        height = Math.max(1, Math.round(h * scale));
      if (i === 0 || width !== canvas.width || height !== canvas.height) {
        canvas.width = width;
        canvas.height = height;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, width, height);
      }
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.32 + 0.63 * level),
      );
      if (!blob || blob.type !== "image/jpeg") break;
      if (blob.size <= budget) {
        best = { blob, width, height };
        if (i === 0 || blob.size >= budget * 0.99) break;
        low = level;
      } else {
        if (!best || (best.blob.size > budget && blob.size < best.blob.size))
          best = { blob, width, height };
        if (i === 1) break;
        high = level;
      }
    }
    if (!best || best.blob.size >= stream.contents.length) return null;
    const copy = stream.dict.clone();
    // Canvas exports three-channel JPEGs even for grayscale input.
    copy.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
    copy.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
    copy.set(PDFName.of("Width"), PDFNumber.of(best.width));
    copy.set(PDFName.of("Height"), PDFNumber.of(best.height));
    return PDFRawStream.of(copy, new Uint8Array(await best.blob.arrayBuffer()));
  } finally {
    canvas.width = canvas.height = 0;
    bitmap.close();
  }
}

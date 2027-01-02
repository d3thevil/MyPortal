import { PDFName, PDFRawStream } from "pdf-lib";
import { readPdf } from "./pdfMerge";
import { reduceScan, scanInfo } from "./reduceScan";

export async function reducePdf(
  file: Blob,
  percent = 30,
  compressImages = true,
) {
  if (!Number.isInteger(percent) || percent < 1 || percent > 99)
    throw new Error("Choose a reduction between 1% and 99%.");
  if (file.size > 30_000_000) throw new Error("Choose a PDF under 30 MB.");
  const doc = await readPdf(file);
  const target = Math.floor((file.size * (100 - percent)) / 100);
  const save = async () =>
    new Blob(
      [
        new Uint8Array(
          await doc.save({
            useObjectStreams: true,
            updateFieldAppearances: false,
          }),
        ),
      ],
      { type: "application/pdf" },
    );
  let best = await save();
  let packedAny = false;
  let reason = "";
  if (compressImages && best.size <= target) return { blob: best, reason };
  for (const [ref, stream] of doc.context.enumerateIndirectObjects()) {
    if (!(stream instanceof PDFRawStream) || stream.contents.length < 128)
      continue;
    // Only encode ordinary inline, unfiltered streams. Leave existing image codecs alone.
    if (
      ["Filter", "DecodeParms", "F", "FFilter", "FDecodeParms"].some((key) =>
        stream.dict.has(PDFName.of(key)),
      )
    )
      continue;
    const packed = doc.context.flateStream(stream.contents);
    if (packed.contents.length + 32 >= stream.contents.length) continue;
    const dict = stream.dict.clone();
    dict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
    doc.context.assign(ref, PDFRawStream.of(dict, packed.contents));
    packedAny = true;
  }
  if (packedAny) {
    const candidate = await save();
    if (candidate.size < best.size) best = candidate;
  }
  if (compressImages && best.size > target) {
    const scans = doc.context
      .enumerateIndirectObjects()
      .flatMap(([ref, stream]) => {
        const scan = stream instanceof PDFRawStream ? scanInfo(stream) : null;
        return scan ? [{ ref, scan, size: scan.stream.contents.length }] : [];
      });
    const imageBytes = scans.reduce((sum, item) => sum + item.size, 0);
    if (!scans.length)
      reason =
        "No supported images were found. Changing the percentage won’t shrink text or fonts further.";
    else if (best.size - imageBytes >= target)
      reason =
        "Even without the supported images, the remaining PDF content exceeds the target. Higher settings can give the same size.";
    else
      reason =
        "The supported images couldn’t shrink enough within the quality limits. Higher settings may give the same size.";
    // Reserve space for fonts, text, unsupported streams and the PDF structure.
    let budget = target - (best.size - imageBytes) - 64;
    for (let pass = 0; pass < 2 && scans.length; pass++) {
      let remaining = scans.reduce((sum, item) => sum + item.size, 0);
      let available = budget;
      let changed = false;
      for (const item of scans) {
        const limit = Math.max(
          0,
          Math.floor((available * item.size) / remaining),
        );
        remaining -= item.size;
        if (limit < item.size) {
          const replacement = await reduceScan(item.scan, limit).catch(
            () => null,
          );
          if (replacement && replacement.contents.length < item.size) {
            doc.context.assign(item.ref, replacement);
            item.size = replacement.contents.length;
            changed = true;
          }
        }
        available -= item.size;
      }
      if (!changed) break;
      const candidate = await save();
      if (candidate.size < best.size) best = candidate;
      if (best.size <= target || budget <= 0) break;
      // Rebalance from the measured result when a later image could not shrink.
      budget = budget - available - (candidate.size - target) - 64;
    }
  }
  return {
    blob: best.size < file.size ? best : null,
    reason: best.size <= target ? "" : reason,
  };
}

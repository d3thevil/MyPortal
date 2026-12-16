import { PDFName, PDFRawStream } from "pdf-lib";
import { readPdf } from "./pdfMerge";
import { reduceScan } from "./reduceScan";

export async function reducePdf(
  file: Blob,
  percent = 99,
  compressImages = false,
): Promise<Blob | null> {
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
  let estimatedSavings = 0;
  if (best.size <= target) return best;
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
    estimatedSavings += stream.contents.length - packed.contents.length - 32;
    if (estimatedSavings >= best.size - target) {
      const candidate = await save();
      if (candidate.size < best.size) best = candidate;
      if (best.size <= target) return best;
      estimatedSavings = 0;
    }
  }
  if (estimatedSavings > 0) {
    const candidate = await save();
    if (candidate.size < best.size) best = candidate;
  }
  if (compressImages && best.size > target) {
    let changed = false;
    for (const [ref, stream] of doc.context.enumerateIndirectObjects()) {
      if (!(stream instanceof PDFRawStream)) continue;
      const replacement = await reduceScan(stream, target / best.size).catch(
        () => null,
      );
      if (replacement) {
        doc.context.assign(ref, replacement);
        changed = true;
      }
    }
    if (changed) {
      const candidate = await save();
      if (candidate.size < best.size) best = candidate;
    }
  }
  return best.size < file.size ? best : null;
}

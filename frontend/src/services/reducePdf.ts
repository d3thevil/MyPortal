import { PDFName, PDFRawStream } from "pdf-lib";
import { readPdf } from "./pdfMerge";

export async function reducePdf(file: Blob): Promise<Blob | null> {
  if (file.size > 30_000_000) throw new Error("Choose a PDF under 30 MB.");
  const doc = await readPdf(file);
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
  }
  const bytes = await doc.save({
    useObjectStreams: true,
    updateFieldAppearances: false,
  });
  return bytes.length < file.size
    ? new Blob([new Uint8Array(bytes)], { type: "application/pdf" })
    : null;
}

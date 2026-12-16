import { EncryptedPDFError, PDFDocument } from "pdf-lib";

export async function readPdf(file: Blob) {
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
    if (!doc.getPageCount()) throw new Error();
    return doc;
  } catch (error) {
    if (error instanceof EncryptedPDFError)
      throw new Error("This PDF is encrypted. Choose an unlocked copy.");
    throw new Error(
      "Cannot read this PDF. Check that it opens in a PDF viewer.",
    );
  }
}

export async function mergePdfs(documents: PDFDocument[]) {
  const output = await PDFDocument.create();
  for (const doc of documents) {
    const pages = await output.copyPages(doc, doc.getPageIndices());
    for (const page of pages) output.addPage(page);
  }
  return new Blob([new Uint8Array(await output.save())], {
    type: "application/pdf",
  });
}

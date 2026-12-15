import { MergePhotoPdfs } from "@/components/MergePhotoPdfs";
import { PdfToolHeader } from "@/components/PdfDirectory";
export const metadata = { title: "Merge photo PDFs | MyPortal" };
export default function MergePage() {
  return (
    <>
      <PdfToolHeader tool="merge" />
      <MergePhotoPdfs />
    </>
  );
}

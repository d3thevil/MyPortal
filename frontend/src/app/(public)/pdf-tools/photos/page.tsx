import { PhotoConverter } from "@/components/PhotoConverter";
import { PdfToolHeader } from "@/components/PdfDirectory";
export const metadata = { title: "Photos to PDF | MyPortal" };
export default function PhotosPage() {
  return (
    <>
      <PdfToolHeader tool="photos" />
      <PhotoConverter />
    </>
  );
}

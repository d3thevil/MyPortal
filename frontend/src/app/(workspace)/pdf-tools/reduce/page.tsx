import { PdfReducer } from "@/components/PdfReducer";
import { PdfToolHeader } from "@/components/PdfDirectory";
export const metadata = { title: "Reduce PDF size | MyPortal" };
export default function ReducePage() {
  return (
    <>
      <PdfToolHeader tool="reduce" />
      <PdfReducer />
    </>
  );
}

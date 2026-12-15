import { MergePhotoPdfs } from "@/components/MergePhotoPdfs";
import { PortalLink } from "@/components/PortalLink";
export const metadata = { title: "Merge photo PDFs | MyPortal" };
export default function MergePage() {
  return (
    <>
      <PortalLink href="/pdf-tools">← Photos to PDF</PortalLink>
      <h1>Merge PDFs</h1>
      <MergePhotoPdfs />
    </>
  );
}

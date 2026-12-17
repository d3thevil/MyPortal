import { ShopReceipt } from "@/components/ShopReceipt";
export const metadata = { title: "Order confirmation | MyPortal" };
export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ShopReceipt key={id} id={id} />;
}

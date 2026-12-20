import { ShopReceipt } from "@/components/ShopReceipt";
import { shopContent } from "@/services/shopContent.server";
export const metadata = { title: "Order confirmation | MyPortal" };
export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const products = (await shopContent()) ?? [];
  const catalog = Object.fromEntries(
    products.map(({ sku, name, image }) => [sku, { name, image }]),
  );
  return <ShopReceipt key={id} id={id} catalog={catalog} />;
}

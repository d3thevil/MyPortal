import { DemoShop } from "@/components/DemoShop";
import { shopContent } from "@/services/shopContent.server";
export const metadata = { title: "Shop | MyPortal" };
export default async function ShopPage() {
  return <DemoShop content={await shopContent(true)} />;
}

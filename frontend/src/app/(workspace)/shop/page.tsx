import { DemoShop } from "@/components/DemoShop";
import { shopImages } from "@/services/shopImages.server";
export const metadata = { title: "Shop | MyPortal" };
export default async function ShopPage() {
  return <DemoShop images={await shopImages()} />;
}

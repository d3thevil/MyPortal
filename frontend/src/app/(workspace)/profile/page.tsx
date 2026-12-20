import { ProfileSettings } from "@/components/ProfileSettings";
import { shopContent } from "@/services/shopContent.server";

export const metadata = { title: "My Profile | MyPortal" };

export default async function ProfilePage() {
  const products = (await shopContent()) ?? [];
  return (
    <ProfileSettings
      names={Object.fromEntries(products.map((p) => [p.sku, p.name]))}
    />
  );
}

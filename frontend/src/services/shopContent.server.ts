import "server-only";
import { readShopPage } from "./shopCatalog";

export async function shopContent(fresh = false) {
  const {
    CONTENTFUL_SPACE_ID: space,
    CONTENTFUL_ENVIRONMENT: environment = "master",
    CONTENTFUL_DELIVERY_TOKEN: token,
  } = process.env;
  if (!space || !token) return null;
  try {
    const result = await fetch(
      `https://cdn.contentful.com/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(environment)}/entries?content_type=shopPage&fields.slug=shop&include=2&limit=1`,
      {
        headers: { Authorization: `Bearer ${token}` },
        ...(fresh
          ? { cache: "no-store" as const }
          : { next: { revalidate: 300 } }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!result.ok) return null;
    return readShopPage(await result.json(), space);
  } catch {
    return null;
  }
}

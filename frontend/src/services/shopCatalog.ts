export interface ShopContent {
  sku: string;
  name: string;
  description: string;
  category: string;
  image: string;
}
export interface Inventory {
  sku: string;
  priceCents: number;
  stock: number;
}
export type Product = ShopContent & Inventory;
type Link = { sys: { id: string } };
type Collection = {
  items: { fields: { products?: Link[] } }[];
  includes?: {
    Entry?: {
      sys: { id: string; contentType: Link };
      fields: Partial<Omit<ShopContent, "image">> & { image?: Link };
    }[];
    Asset?: {
      sys: { id: string };
      fields: { file?: { url: string; contentType: string } };
    }[];
  };
};
const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";
export function readShopPage(
  { items, includes }: Collection,
  space: string,
): ShopContent[] {
  const entries = new Map(
    (includes?.Entry ?? [])
      .filter((e) => e.sys.contentType?.sys.id === "shopProduct")
      .map((e) => [e.sys.id, e.fields]),
  );
  const images = new Map<string, string>();
  for (const { sys, fields } of includes?.Asset ?? []) {
    const file = fields.file;
    if (!file?.contentType?.startsWith("image/") || !file.url) continue;
    const src = file.url.startsWith("//") ? `https:${file.url}` : file.url;
    if (!URL.canParse(src)) continue;
    const url = new URL(src);
    if (
      url.origin === "https://images.ctfassets.net" &&
      url.pathname.startsWith(`/${space}/`)
    )
      images.set(sys.id, url.href);
  }
  const products = new Map<string, ShopContent>();
  for (const link of items[0]?.fields.products ?? []) {
    const fields = entries.get(link.sys.id);
    if (!fields) continue;
    const { sku } = fields;
    const name = text(fields.name),
      description = text(fields.description),
      category = text(fields.category);
    const image = images.get(fields.image?.sys.id ?? "");
    if (
      typeof sku === "string" &&
      /^[a-z0-9-]{1,48}$/.test(sku) &&
      !products.has(sku) &&
      name &&
      description &&
      category &&
      image
    )
      products.set(sku, { sku, name, description, category, image });
  }
  return [...products.values()];
}
export function matchProducts(
  content: ShopContent[],
  inventory: Inventory[],
): Product[] {
  const bySku = new Map(inventory.map((item) => [item.sku, item]));
  return content.flatMap((product) => {
    const row = bySku.get(product.sku);
    return row
      ? [{ ...product, priceCents: row.priceCents, stock: row.stock }]
      : [];
  });
}

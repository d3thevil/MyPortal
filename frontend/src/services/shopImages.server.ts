import "server-only";

type Collection = {
  items: { fields: { sku?: string; image?: { sys?: { id?: string } } } }[];
  includes?: {
    Asset?: {
      sys: { id: string };
      fields: { file?: { url: string; contentType: string } };
    }[];
  };
};

export async function shopImages(): Promise<Record<string, string>> {
  const {
    CONTENTFUL_SPACE_ID: space,
    CONTENTFUL_ENVIRONMENT: environment = "master",
    CONTENTFUL_DELIVERY_TOKEN: token,
  } = process.env;
  if (!space || !token) return {};
  try {
    const result = await fetch(
      `https://cdn.contentful.com/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(environment)}/entries?content_type=shopImage&include=1&limit=1000`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!result.ok) return {};
    const { items, includes } = (await result.json()) as Collection;
    const assets = new Map<string, string>();
    for (const asset of includes?.Asset ?? []) {
      const file = asset.fields.file;
      if (!file?.contentType?.startsWith("image/") || !file.url) continue;
      const url = new URL(file.url, "https://images.ctfassets.net");
      if (
        url.origin === "https://images.ctfassets.net" &&
        url.pathname.startsWith(`/${space}/`)
      )
        assets.set(asset.sys.id, url.href);
    }
    const images = new Map<string, string>();
    for (const { fields } of items) {
      const src = assets.get(fields.image?.sys?.id ?? "");
      if (src && fields.sku && /^[a-z0-9-]{1,48}$/.test(fields.sku))
        images.set(fields.sku, src);
    }
    return Object.fromEntries(images);
  } catch {
    return {};
  }
}

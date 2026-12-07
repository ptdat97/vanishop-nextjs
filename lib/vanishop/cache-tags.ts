export const storefrontCache = "vani:storefront";

const catalog = ["products", "categories", "brands", "collections", "home", "menus", "bundles", "lookbook", "campaigns"];

/** Core sends database IDs; Next groups reads by resource because its keys can use localized slugs. */
export function storefrontCacheTags(tags: string[]): string[] {
  const result = new Set<string>();

  for (const tag of tags) {
    const [family, qualifier] = tag.split(":");
    if (tag === "*" || (family === "settings" && qualifier === "core")) {
      return [storefrontCache];
    }
    if (["product", "category", "collection", "brand", "catalog", "media"].includes(family ?? "")) {
      for (const name of catalog) result.add(name);
    } else if (family === "builder") {
      result.add("home");
    } else if (family === "menu") {
      result.add("menus");
    } else if (tag === "storefront:sitemap") {
      result.add("sitemap");
    } else {
      const plugin = family === "settings" ? qualifier : family;
      switch (plugin) {
        case "vani.cms":
          for (const name of ["cms", "home", "menus", "products", "categories"]) result.add(name);
          break;
        case "vani.lookbook":
          for (const name of ["lookbook", "home", "menus"]) result.add(name);
          break;
        case "vani.bundles":
          for (const name of ["bundles", "home", "products"]) result.add(name);
          break;
        case "vani.pricing-campaign":
        case "vani.coupon-code":
          for (const name of ["campaigns", "products", "home"]) result.add(name);
          break;
        case "vani.tracking-pixels":
          result.add("tracking");
          break;
        default:
          // A plugin can add tags before the Next storefront knows their resource dependencies.
          return [storefrontCache];
      }
      if (family === "settings") result.add("store");
    }
  }

  return [...result];
}

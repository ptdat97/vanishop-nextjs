import { storefrontSeoDocument } from "lib/vanishop/seo-documents";

export async function GET() {
  return storefrontSeoDocument("sitemap");
}

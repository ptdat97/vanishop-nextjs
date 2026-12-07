import { storefrontSeoDocument } from "lib/vanishop/seo-documents";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const page = /^([1-9]\d{0,2})\.xml$/.exec((await params).file)?.[1];
  return page ? storefrontSeoDocument("sitemap", page) : new Response(null, { status: 404 });
}

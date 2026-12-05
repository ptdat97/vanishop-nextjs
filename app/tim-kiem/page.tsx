import { Listing } from "components/catalog/listing";
import type { SearchParams } from "lib/catalog/listing-params";
import type { Metadata } from "next";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: typeof q === "string" && q ? `Tìm “${q}”` : "Tìm kiếm", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  return (
    <Listing
      pathname="/tim-kiem"
      params={params}
      scope={{}}
      listName="search"
      searchTerm={q.trim() || undefined}
      header={<h1 className="text-2xl font-semibold">{q ? `Kết quả cho “${q}”` : "Tất cả sản phẩm"}</h1>}
    />
  );
}

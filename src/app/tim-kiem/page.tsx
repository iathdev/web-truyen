import ListingPage from "@/components/ListingPage";
import { toSearchKey } from "@/lib/slug";

type Props = { searchParams: Promise<{ q?: string; page?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const q = (await searchParams).q ?? "";
  return { title: q ? `Tìm kiếm: ${q}` : "Tìm kiếm", robots: { index: false } };
}

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const key = toSearchKey(q);
  const words = key.split(" ").filter(Boolean);
  return (
    <ListingPage
      title={q ? `Kết quả tìm kiếm cho “${q}”` : "Tìm kiếm"}
      intro={q ? undefined : "Nhập tên truyện hoặc tên tác giả vào ô tìm kiếm (gõ không dấu cũng được)."}
      where={words.length ? { AND: words.map((w) => ({ searchKey: { contains: w } })) } : { id: -1 }}
      orderBy={{ views: "desc" }}
      page={Number(sp.page) || 1}
      basePath={`/tim-kiem?q=${encodeURIComponent(q)}`}
    />
  );
}

import { requireUser } from "@/lib/auth";
import { getGenres } from "@/lib/queries";
import { createStory } from "@/app/actions/manage";
import StoryForm from "@/components/manage/StoryForm";

export const metadata = { title: "Đăng truyện mới" };

export default async function Page() {
  const user = await requireUser("UPLOADER", "/quan-ly/truyen/moi");
  const genres = await getGenres();
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="box p-5">
        <h1 className="mb-1 text-xl font-bold">Đăng truyện mới</h1>
        {user.role !== "ADMIN" && <p className="mb-4 text-sm text-muted">Truyện mới sẽ hiện công khai sau khi quản trị viên duyệt.</p>}
        <StoryForm action={createStory} genres={genres} submitLabel="Tạo truyện" />
      </div>
    </div>
  );
}

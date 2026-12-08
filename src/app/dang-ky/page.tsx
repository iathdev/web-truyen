import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Đăng ký" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next ?? "/";
  if (await getCurrentUser()) redirect("/");
  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <div className="box p-6">
        <h1 className="mb-4 text-center text-xl font-bold">Tạo tài khoản</h1>
        <AuthForm mode="register" next={next} />
      </div>
    </div>
  );
}

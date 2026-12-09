/* Dữ liệu mẫu: toàn bộ truyện dưới đây là truyện giả để thử giao diện. */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { toSlug, toSearchKey } from "../src/lib/slug";

const prisma = new PrismaClient();

// Admin lấy mật khẩu từ ADMIN_PASSWORD trong .env. Truyện mẫu chỉ tạo khi SEED_SAMPLE=1.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error("Đặt ADMIN_PASSWORD (≥12 ký tự) trong .env trước khi seed");
const TEST_USERS: { username: string; password: string; role: Role; displayName: string }[] = [
  { username: "admin", password: ADMIN_PASSWORD, role: "ADMIN", displayName: "Quản trị viên" },
];

const GENRES = [
  "Tiên Hiệp", "Kiếm Hiệp", "Ngôn Tình", "Đô Thị", "Huyền Huyễn", "Xuyên Không", "Trọng Sinh",
  "Cung Đấu", "Linh Dị", "Trinh Thám", "Quân Sự", "Lịch Sử", "Khoa Huyễn", "Võng Du",
  "Hài Hước", "Điền Văn", "Đoản Văn", "Truyện Teen", "Ngược", "Sủng", "Nữ Cường", "Hệ Thống",
];

const A = ["Thiên", "Vạn", "Cửu", "Huyền", "Bạch", "Thanh", "Tử", "Hắc", "Kim", "Lạc", "Phong", "Tuyết", "Nguyệt", "Long"];
const B = ["Kiếm", "Đế", "Mộng", "Hồn", "Vân", "Lâm", "Hà", "Thần", "Ảnh", "Hỏa", "Phượng", "Tinh", "Linh", "Đạo"];
const C = ["Truyền Kỳ", "Ký", "Chí Tôn", "Phong Vân", "Biệt Truyện", "Lục", "Thiên Hạ", "Vô Song", "Quy Lai", "Chi Lộ", "Hành", "Tân Truyện"];
const AUTHORS = ["Mặc Vân Sơn", "Lam Tử Y", "Trúc Thanh Phong", "Hạ Nhược Tuyết", "Đông Phương Dạ", "Lâm Tiểu Nhã", "Cố Thanh Hà", "Tô Mộc Bạch"];

const SENTENCES = [
  "Gió núi thổi qua khe đá, mang theo hơi lạnh của sương sớm.",
  "Hắn đứng lặng trên bậc đá, ánh mắt nhìn về phía chân trời xa xăm.",
  "Trong thôn nhỏ dưới chân núi, tiếng gà gáy vang lên từng hồi.",
  "Nàng khẽ mỉm cười, đôi mắt trong veo như nước hồ mùa thu.",
  "Không ai biết rằng, từ hôm nay, vận mệnh của cả tông môn sẽ thay đổi.",
  "Lão nhân vuốt râu, chậm rãi nói: \"Con đường tu luyện vốn không có lối tắt.\"",
  "Ánh trăng rọi xuống mặt sông, lấp lánh như ngàn vạn mảnh bạc vụn.",
  "Một luồng khí tức mạnh mẽ đột ngột bùng lên từ phía sau ngọn núi.",
  "Hắn siết chặt thanh kiếm cũ trong tay, lòng thầm hạ quyết tâm.",
  "Tiếng bước chân vội vã vang lên trong hành lang vắng lặng.",
  "\"Ngươi thật sự muốn đi sao?\" nàng hỏi, giọng nói run nhè nhẹ.",
  "Mùa đông năm ấy, tuyết rơi dày đến mức phủ kín cả con đường vào thành.",
  "Hắn nhắm mắt lại, cảm nhận linh khí trời đất chậm rãi chảy vào kinh mạch.",
  "Phía xa, đoàn người ngựa đang tiến lại gần, bụi đường cuốn mù mịt.",
  "Chẳng ai ngờ thiếu niên bị coi là phế vật năm nào lại có ngày hôm nay.",
  "Cánh cửa gỗ kẽo kẹt mở ra, để lộ một căn phòng phủ đầy bụi thời gian.",
];

function rand(n: number) { return Math.floor(Math.random() * n); }
function pick<T>(arr: T[]) { return arr[rand(arr.length)]; }

function paragraph() {
  return Array.from({ length: 3 + rand(4) }, () => pick(SENTENCES)).join(" ");
}

function chapterContent() {
  return Array.from({ length: 10 + rand(8) }, paragraph).join("\n\n");
}

async function main() {
  for (const u of TEST_USERS) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: {
        username: u.username,
        email: `${u.username}@example.test`,
        displayName: u.displayName,
        role: u.role,
        passwordHash: await bcrypt.hash(u.password, 10),
      },
    });
  }
  const uploader = await prisma.user.findUniqueOrThrow({ where: { username: "admin" } });

  for (const name of GENRES) {
    await prisma.genre.upsert({
      where: { slug: toSlug(name) },
      update: {},
      create: { name, slug: toSlug(name), description: `Tuyển tập truyện ${name.toLowerCase()} hay nhất.` },
    });
  }
  const genres = await prisma.genre.findMany();

  if (process.env.SEED_SAMPLE !== "1" || (await prisma.story.count()) > 0) {
    console.log("Đã có truyện, bỏ qua phần tạo truyện mẫu.");
    return;
  }

  const used = new Set<string>();
  for (let i = 0; i < 30; i++) {
    let title = "";
    do title = `${pick(A)} ${pick(B)} ${pick(C)}`; while (used.has(title));
    used.add(title);

    const authorName = pick(AUTHORS);
    const author = await prisma.author.upsert({
      where: { slug: toSlug(authorName) },
      update: {},
      create: { name: authorName, slug: toSlug(authorName) },
    });

    const chapterCount = 8 + rand(110);
    const completed = Math.random() < 0.4;
    const daysAgo = rand(20);
    const storyGenres = [...new Set(Array.from({ length: 2 + rand(3) }, () => pick(genres).id))];
    const views = rand(200000);

    const story = await prisma.story.create({
      data: {
        title,
        slug: toSlug(title),
        searchKey: toSearchKey(title, authorName),
        description: Array.from({ length: 3 }, paragraph).join("\n\n"),
        status: completed ? "COMPLETED" : "ONGOING",
        moderation: "APPROVED",
        hot: Math.random() < 0.3,
        views,
        chapterCount,
        ratingSum: 0,
        ratingCount: 0,
        lastChapterAt: new Date(Date.now() - daysAgo * 86400000 - rand(86400000)),
        authorId: author.id,
        uploaderId: uploader.id,
        genres: { connect: storyGenres.map((id) => ({ id })) },
      },
    });

    await prisma.chapter.createMany({
      data: Array.from({ length: chapterCount }, (_, k) => ({
        storyId: story.id,
        number: k + 1,
        title: `Chương ${k + 1}: ${pick(A)} ${pick(B)}`,
        content: chapterContent(),
      })),
    });

    // Lượt xem theo ngày cho bảng xếp hạng
    const today = new Date();
    await prisma.storyDailyView.createMany({
      data: Array.from({ length: 30 }, (_, d) => {
        const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - d));
        return { storyId: story.id, day, count: rand(Math.max(10, Math.floor(views / 100))) };
      }),
    });
    process.stdout.write(".");
  }
  console.log("\nXong dữ liệu mẫu.");
}

main().finally(() => prisma.$disconnect());

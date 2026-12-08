export function removeAccents(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function toSlug(input: string): string {
  return removeAccents(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function toSearchKey(...parts: string[]): string {
  return removeAccents(parts.join(" ")).toLowerCase().replace(/\s+/g, " ").trim();
}

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { en } from "lib/i18n/en";
import { internalPath, localizeHref, splitLocale, switchLocale } from "lib/i18n/paths";
import { translator } from "lib/i18n/translate";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const VIETNAMESE = /[À-ÖØ-öø-ỹ]/;

/** Đường dẫn của mọi trang trong `app/`, tham số động thay bằng một giá trị. */
function pages(dir = "app", route = ""): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return pages(join(dir, entry.name), `${route}/${entry.name.startsWith("[") ? "gia-tri" : entry.name}`);
    return entry.name === "page.tsx" ? [route || "/"] : [];
  });
}

function sources(dir: string): string[] {
  return readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => join(dir, file));
}

/** Mọi chuỗi trong mã (literal, chữ JSX, phần chữ của template), kèm vị trí. */
function strings(file: string): { text: string; at: string }[] {
  const source = ts.createSourceFile(file, readFileSync(join(root, file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: { text: string; at: string }[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      found.push({ text: node.text, at: `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}` });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("đường dẫn theo ngôn ngữ", () => {
  it("mọi trang trong app/ có đường dẫn tiếng Anh và đổi ngược về đúng trang", () => {
    const all = pages();
    expect(all.length).toBeGreaterThan(40);
    for (const page of all) {
      const english = localizeHref(page, "en");
      expect(english, page).toMatch(/^\/en(\/|$)/);
      expect(internalPath(english), page).toBe(page);
      expect(switchLocale(english, "vi"), page).toBe(page);
    }
  });

  it("giữ query, hash; link ngoài, link tương đối, link đã có ngôn ngữ thì giữ nguyên", () => {
    expect(localizeHref("/danh-muc/dam?opt[size]=m&page=2#top", "en")).toBe("/en/category/dam?opt[size]=m&page=2#top");
    expect(localizeHref("/", "en")).toBe("/en");
    expect(localizeHref("/?a=1", "en")).toBe("/en?a=1");
    expect(localizeHref("/api/cart", "en")).toBe("/en/api/cart");
    for (const href of ["https://example.com/gio-hang", "//example.com", "?trang=2", "/en/cart", "/khong-co"]) {
      expect(localizeHref(href, "en")).toBe(href);
    }
    expect(localizeHref("/gio-hang", "vi")).toBe("/gio-hang");
  });

  it("đường dẫn /en lạ không thành trang nào", () => {
    for (const path of ["/en/san-pham/ao", "/en/cart/x", "/en/products", "/en/khong-co"]) expect(internalPath(path)).toBeNull();
    expect(internalPath("/en/api/cart")).toBe("/api/cart");
    expect(splitLocale("/english")).toEqual({ locale: "vi", rest: "/english" });
  });
});

describe("chữ giao diện", () => {
  it("dịch, điền biến, bỏ phần ngữ cảnh sau dấu |", () => {
    expect(translator(en)("Đơn {number}", { number: "VN1" })).toBe("Order VN1");
    expect(translator(null)("Đơn {number}", { number: "VN1" })).toBe("Đơn VN1");
    expect(translator(null)("Thanh toán|mua")).toBe("Thanh toán");
    expect(translator(en)("Thanh toán|mua")).toBe("Checkout");
  });

  it("bản dịch giữ đủ biến và không còn tiếng Việt", () => {
    const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const [key, text] of Object.entries(en)) {
      expect(holes(text), key).toEqual(holes(key));
      expect(text, key).not.toMatch(VIETNAMESE);
    }
  });

  it("mọi chuỗi tiếng Việt trong app/ và components/ có bản dịch; từ điển không có câu thừa", () => {
    const used = [
      ...sources("app"),
      ...sources("components"),
      "lib/vanishop/account.ts",
      "lib/vanishop/cart.ts",
      "lib/vanishop/orders.ts",
    ].flatMap(strings);
    // Khung báo khối lạ của trang chủ chỉ hiện khi phát triển.
    const missing = used.filter(({ text, at }) => VIETNAMESE.test(text) && !(text in en) && !at.startsWith("components/home/blocks.tsx"));
    expect(missing.map(({ text, at }) => `${at} ${text}`)).toEqual([]);
    const texts = new Set(used.map(({ text }) => text));
    expect(Object.keys(en).filter((key) => !texts.has(key))).toEqual([]);
  });
});

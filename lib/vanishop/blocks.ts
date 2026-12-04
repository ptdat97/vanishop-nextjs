import type { ProductCard } from "./catalog";

/**
 * Dữ liệu khối trang chủ theo loại.
 *
 * GAP-G15: schema `pages/home` chỉ ghi `data: object` — dữ liệu từng loại khối (Core và plugin) không có schema. Kiểu
 * dưới đây ghi theo response thật của VaniShop 0.5.154; khi Core công bố schema theo loại khối thì sinh từ spec.
 */
export type HomeBlock =
  | { type: "product_grid"; data: { title?: string | null; products: ProductCard[] } }
  | { type: "extras_bestsellers"; data: { title?: string | null; products: ProductCard[] } }
  | { type: "extras_product_tabs"; data: { title?: string | null; tabs: { label: string; products: ProductCard[] }[] } }
  | {
      type: "extras_slideshow";
      data: {
        slides: {
          image: string;
          srcset?: string | null;
          title?: string | null;
          text?: string | null;
          link?: string | null;
          label?: string | null;
        }[];
      };
    }
  | { type: "extras_features"; data: { items: { icon?: string | null; title?: string | null; text?: string | null }[] } }
  | {
      type: "extras_banner_grid";
      data: {
        layout?: number;
        cells: {
          image: string;
          srcset?: string | null;
          title?: string | null;
          link?: string | null;
          href?: string | null;
          wide?: boolean;
        }[];
      };
    }
  | {
      type: "lookbook_latest";
      data: {
        title?: string | null;
        lookbooks: { slug: string; name: string; cover_url?: string | null; url: string; images_count?: number }[];
      };
    }
  | {
      type: "cms_latest_posts";
      data: {
        title?: string | null;
        posts: {
          slug: string;
          title: string;
          excerpt?: string | null;
          cover_url?: string | null;
          cover_srcset?: string | null;
          url: string;
          published_date?: string | null;
        }[];
      };
    };

export type UnknownBlock = { type: string; data: Record<string, unknown> };

const KNOWN = new Set<string>([
  "product_grid",
  "extras_bestsellers",
  "extras_product_tabs",
  "extras_slideshow",
  "extras_features",
  "extras_banner_grid",
  "lookbook_latest",
  "cms_latest_posts",
]);

export function isKnownBlock(block: UnknownBlock): block is UnknownBlock & HomeBlock {
  return KNOWN.has(block.type);
}

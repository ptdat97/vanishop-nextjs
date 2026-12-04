import { messagesFor } from "lib/messages";
import { getMenu, themeSettings, type Store } from "lib/vanishop/store";
import { MenuLink } from "./menu-link";

const FOOTER_COLUMNS = ["footer_1", "footer_2", "footer_3", "footer_4"] as const;
const SOCIAL = [
  ["facebook_url", "Facebook"],
  ["instagram_url", "Instagram"],
  ["tiktok_url", "TikTok"],
  ["youtube_url", "YouTube"],
  ["zalo_url", "Zalo"],
] as const;

type FooterSettings = Partial<Record<string, string | null>>;

export async function Footer({ store }: { store: Store }) {
  const locale = store.locale.current;
  const t = messagesFor(locale);
  // Chỉ dựng các cột menu mà theme khai báo trong `menu_locations`.
  const locations = FOOTER_COLUMNS.filter((code) => store.menu_locations.some((l) => l.code === code));
  const columns = await Promise.all(locations.map((code) => getMenu(code, locale)));
  const settings: FooterSettings = themeSettings(store).footer ?? {};
  const payments = (settings.payment_methods ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <footer className="border-t border-neutral-200 text-sm text-neutral-600">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 md:grid-cols-5 md:px-4">
        {columns.map((items, index) =>
          items.length ? (
            <nav key={locations[index]}>
              <ul className="grid gap-2">
                {items.map((item, itemIndex) => (
                  <li key={`${item.label}-${itemIndex}`}>
                    <MenuLink href={item.href} className="hover:text-black hover:underline">
                      {item.label}
                    </MenuLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null,
        )}
        <div className="grid content-start gap-2 md:col-start-5">
          <p className="font-medium text-black">{t.contact}</p>
          {settings.contact_phone ? <a href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}>{settings.contact_phone}</a> : null}
          {settings.contact_email ? <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a> : null}
          {settings.contact_address ? <p>{settings.contact_address}</p> : null}
          <ul className="flex flex-wrap gap-3">
            {SOCIAL.map(([key, label]) =>
              settings[key] ? (
                <li key={key}>
                  <a href={settings[key] ?? undefined} rel="noopener noreferrer" target="_blank" className="hover:text-black">
                    {label}
                  </a>
                </li>
              ) : null,
            )}
          </ul>
          {payments.length ? (
            <>
              <p className="mt-2 font-medium text-black">{t.payment_methods}</p>
              <p>{payments.join(" · ")}</p>
            </>
          ) : null}
        </div>
      </div>
      {settings.copyright ? (
        <div className="border-t border-neutral-200 py-6">
          <p className="mx-auto max-w-7xl px-6 md:px-4">{settings.copyright}</p>
        </div>
      ) : null}
    </footer>
  );
}

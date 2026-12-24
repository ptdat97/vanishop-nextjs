import { Suspense } from "react";
import { LanguageSwitcher } from "./language-switcher";
import { getT } from "lib/i18n/server";
import { getMenu, storeLanguages, themeSettings, type Store } from "lib/vanishop/store";
import { getShipTo } from "lib/vanishop/market";
import { MenuLink } from "./menu-link";
import { ShipToSelect } from "./ship-to";

const FOOTER_COLUMNS = ["footer_1", "footer_2", "footer_3", "footer_4"] as const;
const SOCIAL = [
  ["facebook_url", "Facebook"],
  ["instagram_url", "Instagram"],
  ["tiktok_url", "TikTok"],
  ["youtube_url", "YouTube"],
  ["zalo_url", "Zalo"],
] as const;

export async function Footer({ store }: { store: Store }) {
  const t = await getT();
  // Chỉ dựng các cột menu mà theme khai báo trong `menu_locations`.
  const locations = FOOTER_COLUMNS.filter((code) => store.menu_locations.some((l) => l.code === code));
  const [shipTo, ...columns] = await Promise.all([getShipTo(), ...locations.map((code) => getMenu(code))]);
  const languages = storeLanguages(store);
  const settings = themeSettings(store).footer ?? {};
  const payments = (settings.payment_methods ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <footer className="border-t border-neutral-200 text-sm text-neutral-600">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 md:grid-cols-5 md:px-4">
        {columns.map(({ title, items }, index) =>
          items.length ? (
            <nav key={locations[index]} aria-label={title ?? undefined}>
              {title ? <p className="mb-2 font-medium text-black">{title}</p> : null}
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
          <p className="font-medium text-black">{t("Liên hệ")}</p>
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
              <p className="mt-2 font-medium text-black">{t("Thanh toán|trả tiền")}</p>
              <p>{payments.join(" · ")}</p>
            </>
          ) : null}
        </div>
      </div>
      {settings.copyright || shipTo.options.length > 1 || languages.length > 1 ? (
        <div className="border-t border-neutral-200 py-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 md:px-4">
            <p>{settings.copyright}</p>
            <div className="flex flex-wrap items-center gap-6">
              <Suspense fallback={null}>
                <LanguageSwitcher languages={languages} />
              </Suspense>
              {shipTo.options.length > 1 && shipTo.current ? (
                <ShipToSelect options={shipTo.options} current={shipTo.current.country} label={t("Giao đến")} />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </footer>
  );
}

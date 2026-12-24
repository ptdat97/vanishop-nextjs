import { LocaleProvider } from "lib/i18n/client";
import { getLocale, messagesOf } from "lib/i18n/server";
import { Footer } from "components/layout/footer";
import { Navbar } from "components/layout/navbar";
import { SiteChrome } from "components/layout/site-chrome";
import { GeistSans } from "geist/font/sans";
import { storefrontOrigin } from "lib/vanishop/config";
import { getStore } from "lib/vanishop/store";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { TrackingScripts } from "components/tracking/tracking-scripts";

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStore();
  return {
    metadataBase: new URL(storefrontOrigin()),
    title: { default: store.name, template: `%s | ${store.name}` },
    robots: { follow: true, index: true },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [store, locale] = await Promise.all([getStore(), getLocale()]);

  return (
    <html lang={locale} className={GeistSans.variable}>
      <body className="bg-neutral-50 text-black selection:bg-teal-300">
        <LocaleProvider locale={locale} messages={messagesOf(locale)}>
          <SiteChrome>
            <Navbar store={store} />
          </SiteChrome>
          <main>{children}</main>
          <SiteChrome>
            <Footer store={store} />
          </SiteChrome>
          <TrackingScripts />
        </LocaleProvider>
      </body>
    </html>
  );
}

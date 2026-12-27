import type { Metadata, Viewport } from "next";
import { QueryProvider } from "@/components/common/QueryProvider";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { UserAuthProvider } from "@/contexts/UserAuthContext";
import { AuthModalProvider } from "@/contexts/AuthModalContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { GlobalNavigationLoader } from "@/components/common/GlobalNavigationLoader";
import { BRAND_NAME, BRAND_SLOGAN } from "@/constants/brand";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#643143",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://indiahelpdesk.in"),
  title: {
    default: `${BRAND_NAME} – ${BRAND_SLOGAN}`,
    template: `%s | ${BRAND_NAME}`,
  },
  description:
    "Discover Indian government services, welfare schemes, document checklists, eligibility checks, and verified official portal links in English, Hindi, Gujarati, and Marathi.",
  openGraph: {
    title: `${BRAND_NAME} – ${BRAND_SLOGAN}`,
    description:
      "Step-by-step guidance, document checklists, and verified official government portal links for Indian citizens.",
    type: "website",
    locale: "en_IN",
    siteName: BRAND_NAME,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var f=new URLSearchParams(location.search).get('intro')==='1';if(!f&&sessionStorage.getItem('ihd_intro_played_v7')==='1'){document.documentElement.classList.add('ihd-intro-done')}}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Gujarati:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#292329]">
        <QueryProvider>
          <LanguageProvider>
            <UserAuthProvider>
              <AuthModalProvider>
                <ToastProvider>
                  <GlobalNavigationLoader />
                  <SiteChrome>{children}</SiteChrome>
                </ToastProvider>
              </AuthModalProvider>
            </UserAuthProvider>
          </LanguageProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

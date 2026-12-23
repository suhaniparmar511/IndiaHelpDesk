import type { Metadata } from "next";
import { QueryProvider } from "@/components/common/QueryProvider";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { UserAuthProvider } from "@/contexts/UserAuthContext";
import { AuthModalProvider } from "@/contexts/AuthModalContext";
import { VoiceModalProvider } from "@/contexts/VoiceModalContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://indiahelpdesk.in"),
  title: {
    default: "IndiaHelpDesk – Government Services. Made Simple.",
    template: "%s | IndiaHelpDesk",
  },
  description:
    "Discover Indian government services, welfare schemes, document checklists, eligibility checks, and verified official portal links in English, Hindi, and Gujarati.",
  openGraph: {
    title: "IndiaHelpDesk – Government Services. Made Simple.",
    description:
      "Step-by-step guidance, document checklists, and verified official government portal links for Indian citizens.",
    type: "website",
    locale: "en_IN",
    siteName: "IndiaHelpDesk",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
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
                <VoiceModalProvider>
                  <ToastProvider>
                    <SiteChrome>{children}</SiteChrome>
                  </ToastProvider>
                </VoiceModalProvider>
              </AuthModalProvider>
            </UserAuthProvider>
          </LanguageProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Database,
  FileText,
  FolderKanban,
  Globe,
  Landmark,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  SearchCode,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";
import { AdminAuthProvider, useAdminAuth } from "@/contexts/AdminAuthContext";
import type { LanguageCode } from "@/types";

function AdminNavList({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { t } = useLanguage();

  const adminNav = [
    { label: t("admin.nav.dashboard"), href: "/admin", icon: LayoutDashboard },
    { label: t("admin.nav.services"), href: "/admin/services", icon: FileText },
    { label: t("admin.nav.schemes"), href: "/admin/schemes", icon: Landmark },
    { label: t("admin.nav.categories"), href: "/admin/categories", icon: FolderKanban },
    { label: t("admin.nav.guides"), href: "/admin/guides", icon: BookOpen },
    { label: t("admin.nav.translations"), href: "/admin/translations", icon: Globe },
    { label: t("admin.nav.sources"), href: "/admin/sources", icon: ShieldCheck },
    { label: t("admin.nav.aiKnowledge"), href: "/admin/ai-assistant", icon: Database },
    { label: t("admin.nav.feedback"), href: "/admin/feedback", icon: MessageSquare },
    { label: t("admin.nav.seo"), href: "/admin/seo", icon: SearchCode },
    { label: t("admin.nav.settings"), href: "/admin/settings", icon: Settings },
  ];

  return (
    <nav aria-label="Admin Navigation" className="space-y-1">
      {adminNav.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-[#643143] text-white"
                : "text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function AdminShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { adminUser, isLoading, isAuthenticated, logout } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && pathname !== "/admin/login" && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [isLoading, pathname, isAuthenticated, router]);

  if (pathname === "/admin/login") {
    return (
      <div className="min-h-screen bg-[#F8F5F6] text-[#292329]">{children}</div>
    );
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F6] px-4 text-[#292329]">
        <div className="rounded-2xl border border-[#EADFE3] bg-white px-6 py-5 text-sm text-[#766B71] shadow-xs">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8F5F6] text-[#292329] lg:pl-64">
      <aside className="hidden border-r border-[#EADFE3] bg-white p-5 lg:fixed lg:top-0 lg:left-0 lg:z-30 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:justify-between lg:overflow-y-auto lg:overflow-x-hidden">
        <div>
          <Link href="/admin" className="flex items-center gap-2.5 px-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#643143] text-white">
              <Landmark className="h-4 w-4" />
            </span>
            <div>
              <span className="block font-heading text-sm font-bold text-[#292329]">
                IndiaHelpDesk
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-[#643143]">
                {t("admin.console")}
              </span>
            </div>
          </Link>

          <div className="mt-7">
            <AdminNavList pathname={pathname} />
          </div>
        </div>

        <div className="space-y-1.5 border-t border-[#EADFE3] pt-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143]"
          >
            <Link2 className="h-3.5 w-3.5" />
            {t("admin.viewPublicSite")}
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t("admin.signOut")}
          </button>
        </div>
      </aside>

      <div className="flex h-full min-w-0 flex-1 flex-col">
        <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-[#EADFE3] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t("nav.openMenu")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EADFE3] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="font-heading text-sm font-semibold text-[#292329]">
              {t("admin.opsHeader")}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label={t("nav.selectLanguage")}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="h-8 rounded-lg border border-[#EADFE3] bg-white px-2.5 text-xs font-medium text-[#292329]"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
            <span className="hidden rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-3 py-1 text-xs font-medium text-[#643143] sm:inline-flex">
              {adminUser?.name || "Admin"} ({adminUser?.role || "admin"})
            </span>
          </div>
        </header>

        {mobileOpen && (
          <div className="max-h-[calc(100vh-4rem)] shrink-0 overflow-y-auto border-b border-[#EADFE3] bg-white p-4 lg:hidden">
            <AdminNavList
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
            <button
              type="button"
              onClick={() => logout()}
              className="mt-3 flex w-full items-center gap-2 rounded-xl border border-[#EADFE3] px-3 py-2 text-xs font-medium text-[#766B71]"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t("admin.signOut")}
            </button>
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <Suspense
        fallback={<div className="min-h-screen bg-[#F8F5F6]">{children}</div>}
      >
        <AdminShellInner>{children}</AdminShellInner>
      </Suspense>
    </AdminAuthProvider>
  );
}

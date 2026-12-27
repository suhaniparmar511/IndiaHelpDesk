"use client";

import { Suspense, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  SearchCode,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";
import { AdminAuthProvider, useAdminAuth } from "@/contexts/AdminAuthContext";
import type { LanguageCode } from "@/types";

interface AdminNavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

interface AdminNavGroup {
  title: string;
  items: AdminNavItem[];
}

const BREADCRUMB_LABELS: Record<string, string> = {
  admin: "Dashboard",
  services: "Services",
  schemes: "Schemes",
  categories: "Categories",
  guides: "Guides",
  translations: "Translations",
  sources: "Official Sources",
  "official-sources": "Official Sources",
  "ai-assistant": "AI Knowledge",
  "ai-knowledge": "AI Knowledge",
  feedback: "Feedback",
  seo: "SEO",
  settings: "Settings",
  new: "New",
  edit: "Edit",
};

function getInitials(name?: string): string {
  if (!name) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function isRouteActive(pathname: string, item: AdminNavItem): boolean {
  if (item.href === "/admin") {
    return pathname === "/admin";
  }
  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
    return true;
  }
  if (item.matchPrefixes) {
    return item.matchPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  }
  return false;
}

function AdminNavGroups({
  groups,
  pathname,
  collapsed,
  onNavigate,
}: {
  groups: AdminNavGroup[];
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Admin Navigation" className="space-y-5">
      {groups.map((group) => (
        <div key={group.title} className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#766B71]/80">
              {group.title}
            </p>
          )}
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={`group relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  collapsed ? "justify-center px-2" : ""
                } ${
                  active
                    ? "bg-[#643143] text-white shadow-[0_2px_8px_rgba(100,49,67,0.22)]"
                    : "text-[#292329]/85 hover:bg-[#F8F5F6] hover:text-[#643143]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#766B71] group-hover:text-[#643143]"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function AdminBreadcrumbs({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments
    .filter((seg) => !/^[a-f0-9]{24}$/i.test(seg))
    .map((seg, idx, arr) => {
      const label =
        BREADCRUMB_LABELS[seg] ||
        seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const href = "/" + segments.slice(0, segments.indexOf(seg) + 1).join("/");
      const isLast = idx === arr.length - 1;
      return { seg, label, href, isLast };
    });

  return (
    <div className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex">
      {crumbs.map((c, idx) => (
        <div key={`${c.href}-${idx}`} className="flex min-w-0 items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#766B71]/60" />}
          {c.isLast ? (
            <span className="truncate font-semibold text-[#292329]">
              {c.label}
            </span>
          ) : (
            <Link
              href={c.href}
              className="truncate font-medium text-[#766B71] transition-colors hover:text-[#643143]"
            >
              {c.label}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { adminUser, isLoading, isAuthenticated, logout } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!isLoading && pathname !== "/admin/login" && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [isLoading, pathname, isAuthenticated, router]);

  const navGroups = useMemo<AdminNavGroup[]>(
    () => [
      {
        title: "Overview",
        items: [
          { label: t("admin.nav.dashboard"), href: "/admin", icon: LayoutDashboard },
        ],
      },
      {
        title: "Catalogue & Content",
        items: [
          { label: t("admin.nav.services"), href: "/admin/services", icon: FileText },
          { label: t("admin.nav.schemes"), href: "/admin/schemes", icon: Landmark },
          { label: t("admin.nav.categories"), href: "/admin/categories", icon: FolderKanban },
          { label: t("admin.nav.guides"), href: "/admin/guides", icon: BookOpen },
        ],
      },
      {
        title: "Quality & Intelligence",
        items: [
          {
            label: t("admin.nav.sources"),
            href: "/admin/sources",
            icon: ShieldCheck,
            matchPrefixes: ["/admin/official-sources"],
          },
          { label: t("admin.nav.translations"), href: "/admin/translations", icon: Globe },
          {
            label: t("admin.nav.aiKnowledge"),
            href: "/admin/ai-assistant",
            icon: Database,
            matchPrefixes: ["/admin/ai-knowledge"],
          },
          { label: t("admin.nav.feedback"), href: "/admin/feedback", icon: MessageSquare },
        ],
      },
      {
        title: "Configuration",
        items: [
          { label: t("admin.nav.seo"), href: "/admin/seo", icon: SearchCode },
          { label: t("admin.nav.settings"), href: "/admin/settings", icon: Settings },
        ],
      },
    ],
    [t]
  );

  if (pathname === "/admin/login") {
    return (
      <div className="min-h-screen bg-[#F8F5F6] text-[#292329]">{children}</div>
    );
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F6] px-4 text-[#292329]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#EADFE3] bg-white px-6 py-4 text-sm text-[#766B71] shadow-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#EADFE3] border-t-[#643143]" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  const sidebarWidthClass = collapsed ? "lg:w-[76px]" : "lg:w-[260px]";
  const contentOffsetClass = collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]";

  return (
    <div
      className={`flex h-screen overflow-hidden bg-[#F8F5F6] text-[#292329] transition-[padding] duration-200 ${contentOffsetClass}`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden border-r border-[#EADFE3] bg-white transition-[width] duration-200 lg:fixed lg:top-0 lg:left-0 lg:z-30 lg:flex lg:h-screen lg:flex-col ${sidebarWidthClass}`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[#EADFE3] ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#643143] text-white shadow-xs">
              <Landmark className="h-4.5 w-4.5" />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate font-heading text-sm font-bold text-[#292329]">
                  IndiaHelpDesk
                </span>
                <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-[#643143]">
                  {t("admin.console")}
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
          <AdminNavGroups
            groups={navGroups}
            pathname={pathname}
            collapsed={collapsed}
          />
        </div>

        {/* Sidebar Footer Actions */}
        <div className="shrink-0 space-y-1 border-t border-[#EADFE3] p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={collapsed ? t("admin.viewPublicSite") : undefined}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#766B71] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143] ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t("admin.viewPublicSite")}</span>}
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            title={collapsed ? t("admin.signOut") : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#766B71] transition-colors hover:bg-red-50 hover:text-[#C64747] cursor-pointer ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t("admin.signOut")}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#292329]/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#EADFE3] px-4">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#643143] text-white">
                  <Landmark className="h-4.5 w-4.5" />
                </span>
                <div>
                  <span className="block font-heading text-sm font-bold text-[#292329]">
                    IndiaHelpDesk
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#643143]">
                    {t("admin.console")}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#292329]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-5">
              <AdminNavGroups
                groups={navGroups}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>

            <div className="shrink-0 space-y-1 border-t border-[#EADFE3] p-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>{t("admin.viewPublicSite")}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#C64747] hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{t("admin.signOut")}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col">
        {/* Sticky White Topbar */}
        <header className="z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#EADFE3] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t("nav.openMenu")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EADFE3] text-[#292329] hover:bg-[#F8F5F6] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EADFE3] text-[#766B71] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143] lg:flex cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="min-w-0">
              <AdminBreadcrumbs pathname={pathname} />
              <span className="block truncate font-heading text-sm font-semibold text-[#292329] sm:hidden">
                {t("admin.opsHeader")}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#766B71]" />
              <select
                aria-label={t("nav.selectLanguage")}
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="h-9 rounded-lg border border-[#EADFE3] bg-white pl-8 pr-3 text-xs font-medium text-[#292329] transition-colors hover:border-[#643143]/50 focus:border-[#643143] focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden h-6 w-px bg-[#EADFE3] sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5EDEF] text-xs font-bold text-[#643143] ring-1 ring-[#EADFE3]">
                {getInitials(adminUser?.name)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold leading-tight text-[#292329]">
                  {adminUser?.name || "Admin"}
                </p>
                <p className="text-[10px] font-medium capitalize text-[#766B71]">
                  {adminUser?.role || "admin"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => logout()}
              title={t("admin.signOut")}
              aria-label={t("admin.signOut")}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EADFE3] text-[#766B71] transition-colors hover:border-[#C64747]/40 hover:bg-red-50 hover:text-[#C64747] sm:flex cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Canvas */}
        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">{children}</div>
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

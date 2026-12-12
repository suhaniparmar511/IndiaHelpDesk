"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, ChevronDown, Globe, LogIn, LogOut, Menu, Search, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/common/Button";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import type { LanguageCode } from "@/types";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout } = useUserAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const navItems = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.services"), href: "/services" },
    { label: t("nav.schemes"), href: "/schemes" },
    { label: t("nav.assistant"), href: "/assistant" },
    { label: t("nav.about"), href: "/about" },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EADFE3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#F8F5F6] text-[#643143]"
                    : "text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <div className="relative flex items-center">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#643143]" />
            <select
              aria-label={t("nav.selectLanguage")}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="h-9 rounded-lg border border-[#EADFE3] bg-white pl-8 pr-3 text-xs font-medium text-[#292329] hover:border-[#643143]/50 focus:border-[#643143] focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={t("nav.toggleSearch")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EADFE3] bg-white text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-3 text-xs font-semibold text-[#643143] hover:bg-[#EADFE3]/60 cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[110px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#EADFE3] bg-white p-1.5 shadow-lg">
                  <Link
                    href="/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143]"
                  >
                    <User className="h-3.5 w-3.5" />
                    {t("nav.profile")}
                  </Link>
                  <Link
                    href="/bookmarks"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143]"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {t("nav.bookmarks")}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountMenuOpen(false);
                      await logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t("nav.logout")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <Button variant="outline" size="sm" className="whitespace-nowrap">
                <LogIn className="h-3.5 w-3.5" />
                {t("nav.login")}
              </Button>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={t("common.search")}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EADFE3] text-[#292329]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EADFE3] text-[#292329]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 sm:px-6 lg:px-8">
          <form
            onSubmit={handleQuickSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t("hero.searchPlaceholder")}
              aria-label={t("hero.searchPlaceholder")}
              className="h-10 flex-1 rounded-lg border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329] placeholder:text-[#766B71] focus:border-[#643143] focus:outline-none"
            />
            <Button type="submit" size="md">
              {t("hero.searchButton")}
            </Button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-[#EADFE3] bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-[#F8F5F6] text-[#643143]"
                      : "text-[#292329] hover:bg-[#F8F5F6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#EADFE3] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#766B71]">
                {t("nav.language")}
              </span>
              <select
                aria-label={t("nav.selectLanguage")}
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="h-9 rounded-lg border border-[#EADFE3] bg-white px-3 text-xs font-medium text-[#292329]"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
            {isAuthenticated && user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/profile" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full" size="sm">
                    <User className="h-3.5 w-3.5" />
                    {t("nav.profile")}
                  </Button>
                </Link>
                <Link href="/bookmarks" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full" size="sm">
                    <Bookmark className="h-3.5 w-3.5" />
                    {t("nav.bookmarks")}
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  className="col-span-2 w-full text-red-700"
                  onClick={async () => {
                    setMobileOpen(false);
                    await logout();
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t("nav.logout")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full" size="sm">
                    {t("nav.login")}
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full" size="sm">
                    {t("nav.register")}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

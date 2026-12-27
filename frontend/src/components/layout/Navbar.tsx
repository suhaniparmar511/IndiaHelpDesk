"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronDown, LogOut, Menu, Search, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/common/Button";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { LanguageSelector } from "./LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useAuthModal } from "@/contexts/AuthModalContext";

export function Navbar() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user, isAuthenticated, logout } = useUserAuth();
  const { openAuthModal } = useAuthModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // Close mobile drawer on Escape and prevent background scroll while open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const navItems = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.services"), href: "/services" },
    { label: t("nav.schemes"), href: "/schemes" },
    { label: t("nav.assistant"), href: "/assistant" },
    { label: t("nav.about"), href: "/about" },
  ];

  const isNavActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EADFE3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const isActive = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm transition-colors duration-200 ${
                  isActive
                    ? "bg-[#F5EDEF] font-semibold text-[#643143]"
                    : "font-medium text-[#292329] hover:bg-[#F8F5F6] hover:text-[#643143]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSelector compact />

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
            <Button
              type="button"
              size="sm"
              className="whitespace-nowrap rounded-lg bg-[#643143] px-4 font-semibold text-white transition-all duration-200 hover:bg-[#643546] hover:shadow-sm"
              onClick={() => openAuthModal("login")}
            >
              {t("nav.getStarted")}
            </Button>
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
          <div className="mx-auto max-w-2xl">
            <SmartSearchBar
              size="md"
              autoFocus
              onNavigate={() => {
                setSearchOpen(false);
                setMobileOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#EADFE3] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-200 ${
                    isActive
                      ? "bg-[#F5EDEF] font-semibold text-[#643143]"
                      : "font-medium text-[#292329] hover:bg-[#F8F5F6]"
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
              <LanguageSelector compact align="right" />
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
                <Button
                  type="button"
                  className="w-full bg-[#643143] font-semibold text-white hover:bg-[#643546]"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal("login");
                  }}
                >
                  {t("nav.getStarted")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal("register");
                  }}
                >
                  {t("nav.register")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

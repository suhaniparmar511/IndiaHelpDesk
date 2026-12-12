"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, LogOut, Save, User } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { LANGUAGE_OPTIONS } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import type { LanguageCode } from "@/types";

export default function UserProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, isLoading, isAuthenticated, updateProfile, logout } =
    useUserAuth();

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftLanguage, setDraftLanguage] = useState<LanguageCode | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?redirect=/profile");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Card className="h-64 animate-pulse p-6">
          <div className="h-6 w-44 rounded bg-[#F8F5F6]" />
        </Card>
      </main>
    );
  }

  const name = draftName ?? user.name;
  const preferredLanguage = draftLanguage ?? user.preferredLanguage;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast("Name must be at least 2 characters.", "error");
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        preferredLanguage,
      });
      setDraftName(null);
      setDraftLanguage(null);
      showToast("Profile updated successfully.", "success");
    } catch {
      showToast("Failed to update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("You have been signed out.", "info");
    router.replace("/");
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#292329]">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#766B71]">
            Manage your citizen account details and language preference.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/bookmarks">
            <Button variant="outline" size="sm">
              <Bookmark className="h-4 w-4" />
              Saved Bookmarks
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 border-b border-[#EADFE3] pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F5F6] text-[#643143]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading text-base font-semibold text-[#292329]">
                {user.name}
              </span>
              <Badge variant="success">{user.status}</Badge>
            </div>
            <p className="text-xs text-[#766B71]">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <Input
            label="Full Name"
            type="text"
            value={name}
            onChange={(e) => setDraftName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            value={user.email}
            disabled
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-language"
              className="text-sm font-medium text-[#292329]"
            >
              Preferred Language
            </label>
            <select
              id="profile-language"
              value={preferredLanguage}
              onChange={(e) =>
                setDraftLanguage(e.target.value as LanguageCode)
              }
              className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.nativeLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}

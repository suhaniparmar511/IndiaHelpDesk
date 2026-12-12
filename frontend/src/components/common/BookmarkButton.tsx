"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/contexts/ToastContext";
import { userAuthService } from "@/services/userAuthService";

interface BookmarkButtonProps {
  itemType: "service" | "scheme";
  itemSlug: string;
  itemTitle: string;
}

export function BookmarkButton({
  itemType,
  itemSlug,
  itemTitle,
}: BookmarkButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useUserAuth();
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const bookmarksQuery = useQuery({
    queryKey: ["user", "bookmarks"],
    queryFn: () => userAuthService.listBookmarks(language),
    enabled: isAuthenticated,
  });

  const existing = (bookmarksQuery.data ?? []).find(
    (b) => b.itemType === itemType && b.itemSlug === itemSlug
  );

  const toggleMutation = useMutation({
    mutationFn: async () => {
      if (existing) {
        await userAuthService.deleteBookmark(existing.id);
        return "removed";
      }
      await userAuthService.createBookmark({
        itemType,
        itemSlug,
        itemTitle,
      });
      return "saved";
    },
    onSuccess: (action) => {
      queryClient.invalidateQueries({ queryKey: ["user", "bookmarks"] });
      showToast(
        action === "saved" ? "Saved to your bookmarks." : "Removed from bookmarks.",
        "success"
      );
    },
    onError: () => {
      showToast("Unable to update bookmark right now.", "error");
    },
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      showToast(t("nav.bookmarkLoginPrompt"), "info");
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    toggleMutation.mutate();
  };

  return (
    <Button
      type="button"
      variant={existing ? "primary" : "outline"}
      size="sm"
      disabled={toggleMutation.isPending}
      onClick={handleClick}
      aria-pressed={Boolean(existing)}
    >
      <Bookmark className={`h-4 w-4 ${existing ? "fill-current" : ""}`} />
      {existing ? t("nav.savedBookmark") : t("nav.saveBookmark")}
    </Button>
  );
}

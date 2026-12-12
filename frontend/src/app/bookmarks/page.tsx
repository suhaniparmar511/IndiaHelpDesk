"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Bookmark, Trash2, User } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { userAuthService } from "@/services/userAuthService";

export default function UserBookmarksPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { language } = useLanguage();
  const { isLoading, isAuthenticated } = useUserAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?redirect=/bookmarks");
    }
  }, [isLoading, isAuthenticated, router]);

  const bookmarksQuery = useQuery({
    queryKey: ["user", "bookmarks"],
    queryFn: () => userAuthService.listBookmarks(language),
    enabled: isAuthenticated,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => userAuthService.deleteBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "bookmarks"] });
      showToast("Bookmark removed.", "success");
    },
    onError: () => {
      showToast("Failed to remove bookmark.", "error");
    },
  });

  if (isLoading || !isAuthenticated) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card className="h-64 animate-pulse p-6">
          <div className="h-6 w-44 rounded bg-[#F8F5F6]" />
        </Card>
      </main>
    );
  }

  const bookmarks = bookmarksQuery.data ?? [];

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#292329]">
            Saved Bookmarks
          </h1>
          <p className="mt-1 text-sm text-[#766B71]">
            Quick access to your bookmarked government services and schemes.
          </p>
        </div>
        <Link href="/profile">
          <Button variant="outline" size="sm">
            <User className="h-4 w-4" />
            My Profile
          </Button>
        </Link>
      </div>

      {bookmarksQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-32 animate-pulse p-5">
              <div className="h-4 w-32 rounded bg-[#F8F5F6]" />
            </Card>
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <Card className="p-10 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-[#643143]" />
          <h2 className="mt-3 font-heading text-base font-semibold text-[#292329]">
            No bookmarks saved yet
          </h2>
          <p className="mt-1 text-xs text-[#766B71]">
            Browse services or schemes and click Save Bookmark to keep them here.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/services">
              <Button size="sm">Explore Services</Button>
            </Link>
            <Link href="/schemes">
              <Button variant="outline" size="sm">
                Explore Schemes
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookmarks.map((bm) => {
            const title =
              bm.item?.title ||
              bm.item?.name ||
              bm.itemTitle ||
              bm.itemSlug ||
              "Saved item";
            const slug = bm.item?.slug || bm.itemSlug;
            const href = slug
              ? bm.itemType === "service"
                ? `/services/${slug}`
                : `/schemes/${slug}`
              : bm.itemType === "service"
              ? "/services"
              : "/schemes";

            return (
              <Card key={bm.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="burgundy">
                      {bm.itemType === "service" ? "Service" : "Scheme"}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => removeMutation.mutate(bm.id)}
                      disabled={removeMutation.isPending}
                      aria-label={`Remove ${title}`}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h2 className="mt-3 font-heading text-base font-semibold text-[#292329]">
                    {title}
                  </h2>
                  {bm.item?.shortDescription && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#766B71]">
                      {bm.item.shortDescription}
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-[#EADFE3] pt-3">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#643143] hover:underline"
                  >
                    Open details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

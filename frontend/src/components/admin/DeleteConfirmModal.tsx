"use client";

import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";

interface DeleteConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Delete",
  isDeleting = false,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#292329]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <Card className="w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C64747] ring-1 ring-red-100">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="font-heading text-base font-semibold text-[#292329]"
              >
                {title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#766B71]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#292329] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#EADFE3] pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="border-[#C64747] bg-[#C64747] text-white hover:bg-red-700"
          >
            {isDeleting ? "Deleting..." : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

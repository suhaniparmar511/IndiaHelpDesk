"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface VoiceModalContextValue {
  isOpen: boolean;
  openVoiceModal: () => void;
  closeVoiceModal: () => void;
}

const VoiceModalContext = createContext<VoiceModalContextValue | undefined>(
  undefined
);

export function VoiceModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openVoiceModal = useCallback(() => setIsOpen(true), []);
  const closeVoiceModal = useCallback(() => setIsOpen(false), []);

  return (
    <VoiceModalContext.Provider
      value={{ isOpen, openVoiceModal, closeVoiceModal }}
    >
      {children}
    </VoiceModalContext.Provider>
  );
}

export function useVoiceModal() {
  const ctx = useContext(VoiceModalContext);
  if (!ctx) {
    throw new Error("useVoiceModal must be used within VoiceModalProvider");
  }
  return ctx;
}

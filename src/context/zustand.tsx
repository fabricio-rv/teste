// src/providers/counter-store-provider.tsx
"use client";

import { createContext, type ReactNode, useContext, useRef } from "react";
import { useStore } from "zustand";

import { createSessionStore, type SessionStore } from "@/store/session";

export type SessionStoreApi = ReturnType<typeof createSessionStore>;

export const SessionContext = createContext<SessionStoreApi | undefined>(undefined);

export interface CounterStoreProviderProps {
  children: ReactNode;
}

const SessionStoreProvider = ({ children }: CounterStoreProviderProps) => {
  const storeRef = useRef<SessionStoreApi | null>(null);
  if (!storeRef.current) {
    storeRef.current = createSessionStore();
  }

  return <SessionContext.Provider value={storeRef.current}>{children}</SessionContext.Provider>;
};

export default SessionStoreProvider;
export const useSessionStore = <T,>(selector: (store: SessionStore) => T): T => {
  const counterStoreContext = useContext(SessionContext);

  if (!counterStoreContext) {
    throw new Error("useCounterStore must be used within CounterStoreProvider");
  }

  return useStore(counterStoreContext, selector);
};

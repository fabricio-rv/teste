import type React from "react";
import { Navigate } from "react-router-dom";
import { useSessionStore } from "@/context/zustand";

export default function AdminProvider({ children }: { children: React.ReactNode }) {
  const { token } = useSessionStore((store) => store);

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  return children;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ChatRefresh({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) return;
    const handle = window.setInterval(() => router.refresh(), 3000);
    return () => window.clearInterval(handle);
  }, [enabled, router]);
  return null;
}

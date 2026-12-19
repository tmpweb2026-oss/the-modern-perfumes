
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }

    fetch("/api/visits", {
      method: "POST",
      cache: "no-store",
    }).catch((error) => {
      console.error("Unable to track website visit:", error);
    });
  }, [pathname]);

  return null;
}

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordWebsiteVisit } from "@/lib/admin-api";

const trackedPaths = new Set(["/", "/blog", "/tentang"]);
const visitorStorageKey = "bimbel-mandiri-analytics-id";

function getVisitorId(): string {
  const savedId = window.localStorage.getItem(visitorStorageKey);
  if (savedId) return savedId;

  const visitorId = window.crypto.randomUUID();
  window.localStorage.setItem(visitorStorageKey, visitorId);
  return visitorId;
}

export function WebsiteAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!trackedPaths.has(pathname)) return;

    let visitorId: string;
    try {
      visitorId = getVisitorId();
    } catch (error) {
      console.error("Website analytics visitor id could not be saved.", error);
      return;
    }

    recordWebsiteVisit(visitorId).catch((error: unknown) => {
      console.error("Website visit could not be recorded.", error);
    });
  }, [pathname]);

  return null;
}

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function getVisitorId(): string {
  const storageKey = "portfolio_analytics_visitor_id";
  let visitorId = localStorage.getItem(storageKey);

  if (!visitorId) {
    visitorId = window.crypto.randomUUID();
    localStorage.setItem(storageKey, visitorId);
  }

  return visitorId;
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  const width = window.innerWidth;

  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";

  return "desktop";
}

function getReferrerHost(): string | null {
  if (!document.referrer) return null;

  try {
    const referrer = new URL(document.referrer);

    if (referrer.hostname === window.location.hostname) {
      return null;
    }

    return referrer.hostname.slice(0, 255);
  } catch {
    return null;
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const recordPageView = async () => {
      try {
        // React Strict Mode duplicate events ko prevent karna
        const dedupeKey = `portfolio_analytics_last_view:${pathname}`;
        const previousTime = Number(
          sessionStorage.getItem(dedupeKey) || "0"
        );

        if (Date.now() - previousTime < 1500) return;

        sessionStorage.setItem(dedupeKey, String(Date.now()));

        const visitorId = getVisitorId();

        const segments = pathname.split("/").filter(Boolean);
        const projectSlug =
          segments[0] === "projects" && segments.length === 2
            ? segments[1]
            : null;

        const supabase = createClient();

        await supabase.from("analytics_events").insert({
          event_type: "page_view",
          visitor_id: visitorId,
          page_path: pathname,
          project_slug: projectSlug,
          referrer_host: getReferrerHost(),
          device_type: getDeviceType(),
        });
      } catch {
        // Analytics failure website ko affect nahi karegi.
      }
    };

    void recordPageView();
  }, [pathname]);

  return null;
}

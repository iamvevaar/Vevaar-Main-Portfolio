"use client";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

// gtag.js itself loads late (lazyOnload, about 180 KB) so it doesn't compete
// with the page. Until it arrives, gtag() only queues into dataLayer, and the
// script replays the queue in order when it loads. So the stub and config go
// in first, here, before any event.
function ensureGtag(gaId: string) {
  if (typeof window.gtag === "function") return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js needs the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", gaId, { send_page_view: false });
}

function PageViewTracker({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    ensureGtag(gaId);
    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    window.gtag("event", "page_view", {
      page_path: url,
      page_location: window.location.href,
      page_title: document.title,
      send_to: gaId,
    });
  }, [pathname, searchParams, gaId]);

  return null;
}

// Every link to the Vits Play listing, wherever it sits (post body, the Get
// Vits card, llms pages), reports a play_store_click with the page it was on
// and the spot on the page (data-cta on the link, else "inline").
function PlayClickTracker({ gaId }: { gaId: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href*='play.google.com']");
      if (!a) return;
      ensureGtag(gaId);
      window.gtag("event", "play_store_click", {
        page_path: window.location.pathname,
        link_location: a.getAttribute("data-cta") ?? "inline",
        link_url: a.getAttribute("href"),
        send_to: gaId,
        transport_type: "beacon",
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [gaId]);

  return null;
}

export function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="lazyOnload"
      />
      <Suspense fallback={null}>
        <PageViewTracker gaId={gaId} />
      </Suspense>
      <PlayClickTracker gaId={gaId} />
    </>
  );
}

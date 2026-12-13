import { useEffect, useRef, useState } from "react";
import type { FeedPage } from "@/lib/jobs/list-projection";

type FeedState = {
  key: string;
  page?: FeedPage;
  status: "ready" | "loading" | "error";
};

/** Start unfiltered browsing with the server page. Filter changes request a new first page. */
function firstPage(key: string, initial: FeedPage, filters: string): FeedState {
  return filters ? { key, status: "loading" } : { key, page: initial, status: "ready" };
}

/** Append one local page near the viewport. Cancel obsolete requests on filter or catalog changes. */
export function useFeed(initial: FeedPage, revision: string, filters: string) {
  const key = revision + filters;
  const [state, setState] = useState(() => firstPage(key, initial, filters));
  const more = useRef<HTMLButtonElement>(null);
  if (state.key !== key) setState(firstPage(key, initial, filters));

  const { page, status } = state;
  const offset = page?.jobs.length ?? 0;
  const hasMore = !!page && offset < page.count;

  useEffect(() => {
    if (status !== "loading") return;
    const controller = new AbortController();
    async function request() {
      try {
        const response = await fetch(`/api/jobs?offset=${offset}&${filters}`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const next: FeedPage = await response.json();
        if (controller.signal.aborted) return;
        if (!Array.isArray(next.jobs) || !Number.isSafeInteger(next.count)) throw new Error();
        setState(current => {
          if (current.key !== key) return current;
          const jobs = [...(current.page?.jobs ?? []), ...next.jobs];
          return { key, page: { jobs, count: next.count }, status: "ready" };
        });
      } catch {
        if (!controller.signal.aborted) {
          setState(current => current.key === key ? { ...current, status: "error" } : current);
        }
      }
    }
    const timer = setTimeout(request, offset ? 0 : 160);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [key, filters, offset, status]);

  useEffect(() => {
    const target = more.current;
    if (!hasMore || status !== "ready" || !target || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setState(current => current.key === key ? { ...current, status: "loading" } : current);
      }
    }, { rootMargin: "420px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, status, key]);

  return { page, status, hasMore, more, load: () => setState({ ...state, status: "loading" }) };
}

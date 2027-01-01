"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CompactProject,
  FEATURED_WORK,
  FeaturedProject,
  MORE_PROJECTS,
  TRACK_RECORD,
} from "@/data/content";

interface GitHubRepoAPI {
  name: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  fork: boolean;
  archived: boolean;
  created_at: string;
  pushed_at: string;
}

interface GitHubSyncValue {
  repoCount: number;
  liveDemoCount: number;
  featuredWork: FeaturedProject[];
  moreProjects: CompactProject[];
  syncedCount: number;
  removedCount: number;
  isLiveSynced: boolean;
  isRefreshing: boolean;
  lastSyncedAt: string | null;
  refreshNow: () => void;
}

const GITHUB_USER = "naveenchinnam982-spec";
const CACHE_KEY = "naveen_portfolio_gh_cache_v7";
const POLL_INTERVAL_MS = 20 * 1000; // Safe with ETag conditional requests (304 uses 0 rate-limit quota!)
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

// Repos intentionally hidden from project cards (still counted in total PUBLIC REPOS)
const EXCLUDED_REPOS = new Set([
  GITHUB_USER.toLowerCase(),
  "portfolio",
  "ai-music-generation-studio",
  "nexamind",
]);

// Known dead (404) homepage URLs returned by GitHub metadata — never surface as LIVE buttons
const BROKEN_LIVE_URLS = new Set([
  "https://healthcontinuum-ai-maruthi.vercel.app",
]);

const DEFAULT_LIVE_COUNT =
  FEATURED_WORK.filter((p) => Boolean(p.liveUrl)).length +
  MORE_PROJECTS.filter((p) => Boolean(p.liveUrl)).length;

const GitHubSyncContext = createContext<GitHubSyncValue>({
  repoCount: TRACK_RECORD.count,
  liveDemoCount: DEFAULT_LIVE_COUNT,
  featuredWork: FEATURED_WORK,
  moreProjects: MORE_PROJECTS,
  syncedCount: 0,
  removedCount: 0,
  isLiveSynced: false,
  isRefreshing: false,
  lastSyncedAt: null,
  refreshNow: () => {},
});

export function useGitHubSync() {
  return useContext(GitHubSyncContext);
}

function formatRepoTitle(repoName: string): string {
  return repoName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function normalizeUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) return undefined;
  const full = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (BROKEN_LIVE_URLS.has(full.toLowerCase())) return undefined;
  return full;
}

function formatTime(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface CachedGitHubData {
  ts: number;
  etag?: string;
  publicRepos: number;
  repos: GitHubRepoAPI[];
}

function readCache(): CachedGitHubData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedGitHubData;
    if (Array.isArray(parsed.repos) && typeof parsed.publicRepos === "number") {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCache(data: CachedGitHubData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export function GitHubSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<Omit<GitHubSyncValue, "refreshNow">>({
    repoCount: TRACK_RECORD.count,
    liveDemoCount: DEFAULT_LIVE_COUNT,
    featuredWork: FEATURED_WORK,
    moreProjects: MORE_PROJECTS,
    syncedCount: 0,
    removedCount: 0,
    isLiveSynced: false,
    isRefreshing: false,
    lastSyncedAt: null,
  });

  const applyRepos = useCallback(
    (publicRepos: number, repos: GitHubRepoAPI[], syncedTimeMs: number) => {
      const repoMap = new Map<string, GitHubRepoAPI>();
      repos.forEach((r) => repoMap.set(r.name.toLowerCase(), r));

      // 1. Featured Work (01–06): auto-remove any deleted/private repo, enrich live URL & renumber cleanly
      const activeFeatured: FeaturedProject[] = FEATURED_WORK.filter((p) =>
        repoMap.has(p.repo.toLowerCase())
      ).map((p, idx) => {
        const live = repoMap.get(p.repo.toLowerCase());
        const liveUrl = p.liveUrl ?? normalizeUrl(live?.homepage);
        return {
          ...p,
          number: String(idx + 1).padStart(2, "0"),
          liveUrl,
        };
      });

      const featuredLower = new Set(
        FEATURED_WORK.map((p) => p.repo.toLowerCase())
      );
      const curatedMoreLower = new Set(
        MORE_PROJECTS.map((p) => p.repo.toLowerCase())
      );

      // 2. Curated More Projects: auto-remove any deleted/private repo & enrich metadata live
      const activeCuratedMore: CompactProject[] = MORE_PROJECTS.filter((p) =>
        repoMap.has(p.repo.toLowerCase())
      ).map((p) => {
        const live = repoMap.get(p.repo.toLowerCase());
        const liveUrl = p.liveUrl ?? normalizeUrl(live?.homepage);
        return {
          ...p,
          description: live?.description?.trim() || p.description || undefined,
          liveUrl,
          language: live?.language || p.language || undefined,
        };
      });

      const removedCount =
        FEATURED_WORK.length -
        activeFeatured.length +
        (MORE_PROJECTS.length - activeCuratedMore.length);

      // 3. Auto-detect & prepend ANY newly created/uploaded public GitHub repo
      const nowMs = Date.now();
      const autoAdded: CompactProject[] = repos
        .filter(
          (r) =>
            !r.fork &&
            !r.archived &&
            !EXCLUDED_REPOS.has(r.name.toLowerCase()) &&
            !featuredLower.has(r.name.toLowerCase()) &&
            !curatedMoreLower.has(r.name.toLowerCase())
        )
        .sort(
          (a, b) =>
            new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
        )
        .map((r) => {
          const createdMs = new Date(r.created_at).getTime();
          return {
            title: formatRepoTitle(r.name),
            repo: r.name,
            description: r.description ?? undefined,
            liveUrl: normalizeUrl(r.homepage),
            language: r.language ?? undefined,
            isNew: nowMs - createdMs <= FOURTEEN_DAYS_MS,
          };
        });

      const combinedMore = [...autoAdded, ...activeCuratedMore];
      const liveTotal =
        activeFeatured.filter((p) => Boolean(p.liveUrl)).length +
        combinedMore.filter((p) => Boolean(p.liveUrl)).length;

      setState({
        repoCount: publicRepos >= 0 ? publicRepos : repos.length,
        liveDemoCount: liveTotal,
        featuredWork: activeFeatured,
        moreProjects: combinedMore,
        syncedCount: autoAdded.length,
        removedCount,
        isLiveSynced: true,
        isRefreshing: false,
        lastSyncedAt: formatTime(syncedTimeMs),
      });
    },
    []
  );

  const syncFromGitHub = useCallback(
    async (forceFull = false) => {
      const cached = readCache();
      setState((prev) => ({ ...prev, isRefreshing: true }));

      try {
        // Use ETag conditional request so unchanged polls return 304 and consume ZERO rate-limit quota!
        const headers: HeadersInit = {};
        if (!forceFull && cached?.etag) {
          headers["If-None-Match"] = cached.etag;
        }

        const reposRes = await fetch(
          `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`,
          {
            headers,
            cache: "no-store",
          }
        );

        const nowMs = Date.now();

        if (reposRes.status === 304 && cached) {
          writeCache({ ...cached, ts: nowMs });
          applyRepos(cached.publicRepos, cached.repos, nowMs);
          return;
        }

        if (!reposRes.ok) {
          setState((prev) => ({ ...prev, isRefreshing: false }));
          return;
        }

        const repos = (await reposRes.json()) as GitHubRepoAPI[];
        if (!Array.isArray(repos)) {
          setState((prev) => ({ ...prev, isRefreshing: false }));
          return;
        }

        const etag = reposRes.headers.get("ETag") || undefined;
        // Exact total public repositories from GitHub (handles additions & deletions immediately!)
        let count = repos.length;
        if (repos.length >= 100) {
          try {
            const profileRes = await fetch(
              `https://api.github.com/users/${GITHUB_USER}`,
              { cache: "no-store" }
            );
            if (profileRes.ok) {
              const profile = (await profileRes.json()) as {
                public_repos?: number;
              };
              if (typeof profile.public_repos === "number") {
                count = profile.public_repos;
              }
            }
          } catch {
            // keep repos.length
          }
        }

        writeCache({ ts: nowMs, etag, publicRepos: count, repos });
        applyRepos(count, repos, nowMs);
      } catch {
        setState((prev) => ({ ...prev, isRefreshing: false }));
      }
    },
    [applyRepos]
  );

  useEffect(() => {
    // 1. Paint cached data immediately for zero flicker
    const cached = readCache();
    if (cached) {
      applyRepos(cached.publicRepos, cached.repos, cached.ts);
    }

    // 2. Always check live GitHub right away (uses ETag so 304 costs 0 rate limit!)
    void syncFromGitHub(false);

    // 3. Auto-poll every 20 seconds while tab is visible (catches uploads & deletions almost instantly!)
    const pollTimer = window.setInterval(() => {
      if (!document.hidden) {
        void syncFromGitHub(false);
      }
    }, POLL_INTERVAL_MS);

    // 4. Re-check immediately whenever visitor returns to the tab
    const onFocus = () => void syncFromGitHub(false);
    const onVisibility = () => {
      if (!document.hidden) void syncFromGitHub(false);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(pollTimer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [applyRepos, syncFromGitHub]);

  const refreshNow = useCallback(() => {
    void syncFromGitHub(true);
  }, [syncFromGitHub]);

  return (
    <GitHubSyncContext.Provider value={{ ...state, refreshNow }}>
      {children}
    </GitHubSyncContext.Provider>
  );
}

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

interface UnghRepo {
  name: string;
  description?: string | null;
  createdAt?: string;
  pushedAt?: string;
  updatedAt?: string;
}

interface GitHubSyncValue {
  repoCount: number;
  liveDemoCount: number;
  moreProjects: CompactProject[];
  syncedCount: number;
  isLiveSynced: boolean;
  isRefreshing: boolean;
  lastSyncedAt: string | null;
  refreshNow: () => void;
}

const GITHUB_USER = "naveenchinnam982-spec";
const CACHE_KEY = "naveen_portfolio_gh_cache_v5";
const CACHE_TTL_MS = 2 * 60 * 1000; // Re-check every 2 minutes; falls back to ungh.cc if GitHub API rate-limits
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

// Exclude profile README, the portfolio repo itself, and repos manually removed from showcase cards
// Note: repoCount ALWAYS shows the exact total public repository count on GitHub!
const EXCLUDED_REPOS = new Set([
  GITHUB_USER.toLowerCase(),
  "portfolio",
  "ai-music-generation-studio",
  "nexamind",
]);

const DEFAULT_LIVE_COUNT =
  FEATURED_WORK.filter((p) => Boolean(p.liveUrl)).length +
  MORE_PROJECTS.filter((p) => Boolean(p.liveUrl)).length;

const GitHubSyncContext = createContext<GitHubSyncValue>({
  repoCount: TRACK_RECORD.count,
  liveDemoCount: DEFAULT_LIVE_COUNT,
  moreProjects: MORE_PROJECTS,
  syncedCount: 0,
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

function normalizeUrl(url: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function fetchLiveGitHubData(bypassCache: boolean): Promise<{
  publicRepos: number;
  repos: GitHubRepoAPI[];
  source: "github" | "ungh";
} | null> {
  // Primary source: official GitHub REST API (100% real-time for additions & deletions)
  try {
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`, {
        cache: bypassCache ? "no-store" : "default",
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`,
        { cache: bypassCache ? "no-store" : "default" }
      ),
    ]);

    if (profileRes.ok && reposRes.ok) {
      const profile = (await profileRes.json()) as { public_repos?: number };
      const repos = (await reposRes.json()) as GitHubRepoAPI[];
      if (Array.isArray(repos)) {
        const count =
          typeof profile.public_repos === "number" && profile.public_repos > 0
            ? profile.public_repos
            : repos.length;
        return { publicRepos: count, repos, source: "github" };
      }
    }
  } catch {
    // Fall through to CORS-safe ungh.cc mirror
  }

  // Automatic fallback: CORS-enabled ungh.cc GitHub mirror (note: ungh may lag a few minutes on deletes)
  try {
    const unghRes = await fetch(`https://ungh.cc/users/${GITHUB_USER}/repos`, {
      cache: bypassCache ? "no-store" : "default",
    });
    if (unghRes.ok) {
      const payload = (await unghRes.json()) as { repos?: UnghRepo[] };
      if (Array.isArray(payload.repos) && payload.repos.length > 0) {
        const repos: GitHubRepoAPI[] = payload.repos.map((r) => ({
          name: r.name,
          description: r.description ?? null,
          homepage: null,
          language: null,
          fork: false,
          archived: false,
          created_at: r.createdAt || new Date().toISOString(),
          pushed_at: r.pushedAt || r.updatedAt || new Date().toISOString(),
        }));
        return { publicRepos: repos.length, repos, source: "ungh" };
      }
    }
  } catch {
    // Both sources failed (offline)
  }

  return null;
}

export function GitHubSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<Omit<GitHubSyncValue, "refreshNow">>({
    repoCount: TRACK_RECORD.count,
    liveDemoCount: DEFAULT_LIVE_COUNT,
    moreProjects: MORE_PROJECTS,
    syncedCount: 0,
    isLiveSynced: false,
    isRefreshing: false,
    lastSyncedAt: null,
  });

  const applyRepos = useCallback(
    (
      publicRepos: number,
      repos: GitHubRepoAPI[],
      syncedTimeMs: number,
      source: "github" | "ungh" = "github"
    ) => {
      const existingLower = new Set([
        ...FEATURED_WORK.map((p) => p.repo.toLowerCase()),
        ...MORE_PROJECTS.map((p) => p.repo.toLowerCase()),
      ]);

      const repoMap = new Map<string, GitHubRepoAPI>();
      repos.forEach((r) => repoMap.set(r.name.toLowerCase(), r));

      // Enrich curated More Projects with live GitHub metadata;
      // when official GitHub API responds, also drop any repo that was deleted or made private!
      const enrichedExisting: CompactProject[] = MORE_PROJECTS.filter((p) =>
        source === "github" ? repoMap.has(p.repo.toLowerCase()) : true
      ).map((p) => {
        const live = repoMap.get(p.repo.toLowerCase());
        if (!live) return p;
        return {
          ...p,
          description: p.description ?? live.description ?? undefined,
          liveUrl: p.liveUrl ?? normalizeUrl(live.homepage),
          language: p.language ?? live.language ?? undefined,
        };
      });

      // Automatically detect & prepend ANY newly added public GitHub repositories
      const nowMs = Date.now();
      const autoAdded: CompactProject[] = repos
        .filter(
          (r) =>
            !r.fork &&
            !r.archived &&
            !EXCLUDED_REPOS.has(r.name.toLowerCase()) &&
            !existingLower.has(r.name.toLowerCase())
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

      const combinedMore = [...autoAdded, ...enrichedExisting];
      const liveTotal =
        FEATURED_WORK.filter((p) => Boolean(p.liveUrl)).length +
        combinedMore.filter((p) => Boolean(p.liveUrl)).length;

      const timeStr = new Date(syncedTimeMs).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setState({
        repoCount: publicRepos > 0 ? publicRepos : TRACK_RECORD.count,
        liveDemoCount: liveTotal,
        moreProjects: combinedMore,
        syncedCount: autoAdded.length,
        isLiveSynced: true,
        isRefreshing: false,
        lastSyncedAt: timeStr,
      });
    },
    []
  );

  const fetchFromGitHub = useCallback(
    async (bypassCache = false) => {
      if (!bypassCache) {
        try {
          const cachedRaw = localStorage.getItem(CACHE_KEY);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as {
              ts: number;
              publicRepos: number;
              repos: GitHubRepoAPI[];
              source?: "github" | "ungh";
            };
            applyRepos(
              cached.publicRepos,
              cached.repos,
              cached.ts,
              cached.source || "github"
            );
            if (Date.now() - cached.ts < CACHE_TTL_MS) {
              return;
            }
          }
        } catch {
          // Ignore cache errors
        }
      }

      setState((prev) => ({ ...prev, isRefreshing: true }));
      const live = await fetchLiveGitHubData(bypassCache);
      if (!live) {
        setState((prev) => ({ ...prev, isRefreshing: false }));
        return;
      }

      const ts = Date.now();
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            ts,
            publicRepos: live.publicRepos,
            repos: live.repos,
            source: live.source,
          })
        );
      } catch {
        // Ignore storage quota errors
      }

      applyRepos(live.publicRepos, live.repos, ts, live.source);
    },
    [applyRepos]
  );

  useEffect(() => {
    // Load cached repos instantly and refresh automatically (with ungh.cc fallback if rate-limited)
    fetchFromGitHub(false);
    const pollTimer = window.setInterval(() => {
      if (!document.hidden) {
        fetchFromGitHub(true);
      }
    }, CACHE_TTL_MS);
    const onFocus = () => fetchFromGitHub(false);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(pollTimer);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchFromGitHub]);

  const refreshNow = useCallback(() => {
    fetchFromGitHub(true);
  }, [fetchFromGitHub]);

  return (
    <GitHubSyncContext.Provider value={{ ...state, refreshNow }}>
      {children}
    </GitHubSyncContext.Provider>
  );
}

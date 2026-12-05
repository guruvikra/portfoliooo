import { githubFallback, githubUser, pickedRepos } from '@/data/repos';

export type GitHubRepo = { name: string; desc: string; lang: string; stars: number; pushed: string; url: string };
export type GitHubData = { login: string; avatar: string; location: string; followers: number; publicRepos: number; repos: GitHubRepo[] };

const REFRESH = 60 * 60 * 6; // fetch fresh numbers from GitHub at most every 6 hours

async function gh<T>(path: string): Promise<T | null> {
  try {
    const token = process.env.GITHUB_TOKEN; // optional: a token raises GitHub's rate limit
    const res = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      next: { revalidate: REFRESH },
      signal: AbortSignal.timeout(5000), // never let a slow GitHub hold up the build; the saved values are used instead
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type ApiUser = { avatar_url: string; location: string | null; followers: number; public_repos: number };
type ApiRepo = { name: string; description: string | null; language: string | null; stargazers_count: number; pushed_at: string; html_url: string };

/** Your GitHub profile and the hand-picked repos from data/repos.ts. Falls back to saved values if GitHub is down. */
export async function getGitHub(): Promise<GitHubData> {
  const [user, list] = await Promise.all([gh<ApiUser>(`/users/${githubUser}`), gh<ApiRepo[]>(`/users/${githubUser}/repos?per_page=100&type=owner`)]);
  const live = new Map((list ?? []).map((r) => [r.name, r]));
  return {
    login: githubUser,
    avatar: user?.avatar_url ?? githubFallback.avatar,
    location: user?.location ?? githubFallback.location,
    followers: user?.followers ?? githubFallback.followers,
    publicRepos: user?.public_repos ?? githubFallback.publicRepos,
    repos: pickedRepos.map((p) => {
      const r = live.get(p.name);
      return { name: p.name, desc: p.desc, lang: r?.language ?? p.lang, stars: r?.stargazers_count ?? p.stars, pushed: r?.pushed_at ?? p.pushed, url: r?.html_url ?? `https://github.com/${githubUser}/${p.name}` };
    }),
  };
}

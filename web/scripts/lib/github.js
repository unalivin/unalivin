const API = "https://api.github.com";

export const githubHeaders = (token) => ({
   Accept: "application/vnd.github+json",
   "User-Agent": "portfolio-sync",
   ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export async function getJson(url, headers, signal) {
   const res = await fetch(url, { headers, signal });
   if (!res.ok) {
      const error = new Error(`GET ${url} -> ${res.status}`);
      error.status = res.status;
      throw error;
   }
   return res.json();
}

export const latestRelease = (repo, token, signal) =>
   getJson(
      `${API}/repos/${repo}/releases/latest`,
      githubHeaders(token),
      signal,
   );

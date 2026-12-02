#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getJson, githubHeaders, latestRelease } from "./lib/github.js";
import { mapPool } from "./lib/pool.js";
import { writeJson } from "./lib/write-json.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECTS_PATH = resolve(__dirname, "../data/projects.json");
const NEWS_PATH = resolve(__dirname, "../data/news.json");
const ACHIEVEMENTS_PATH = resolve(__dirname, "../data/achievements.json");
const GITHUB_USER = process.env.GITHUB_USER || "unalivin";
const LEETCODE_USER = process.env.LEETCODE_USER || "unalivin";
const TOKEN = process.env.GITHUB_TOKEN || "";
const ME = GITHUB_USER.toLowerCase();
const SKIP_DISCUSSION_OWNERS = new Set([ME, "mca-nitw"]);
const SKIP_PR_OWNERS = new Set(["sonix-devs"]);
const CLOSED_PRS_COUNTED_FROM = "2026-12-01";
const STAR_DRIFT = 0.05;
const LANGUAGE_DRIFT = 2;
const MAX_IN_FLIGHT = 8;

const changes = [];
const note = (msg) => changes.push(msg);
const isControl = (ch) => {
   const code = ch.codePointAt(0);
   return code < 0x20 || (code >= 0x7f && code <= 0x9f);
};
const clean = (value) =>
   Array.from(String(value), (ch) => (isControl(ch) ? " " : ch))
      .join("")
      .slice(0, 300);
const warn = (what, err) =>
   console.warn(`skip ${clean(what)}: ${clean(err?.message ?? err)}`);
const DASHES = new RegExp(`[${String.fromCodePoint(0x2013, 0x2014)}]`, "g");
const cleanTitle = (title) =>
   Array.from(String(title ?? ""), (ch) => (isControl(ch) ? " " : ch))
      .join("")
      .replaceAll(DASHES, "-")
      .replaceAll(/[[\]()<>]/g, "")
      .replaceAll(/\s+/g, " ")
      .trim()
      .slice(0, 160)
      .trimEnd();

const ghHeaders = githubHeaders(TOKEN);

const ghRest = (path) => getJson(`https://api.github.com${path}`, ghHeaders);

async function ghGraphql(query, variables) {
   if (!TOKEN) throw new Error("GITHUB_TOKEN is required for GraphQL");
   const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...ghHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
   });
   const body = await res.json();
   if (!res.ok || body.errors) throw new Error(`GraphQL -> ${res.status}`);
   return body.data;
}

function liveStatus(pr) {
   if (pr.merged_at) return "merged";
   return pr.state === "open" ? "open" : "closed";
}

const news = JSON.parse(readFileSync(NEWS_PATH, "utf8"));

function addNews(item) {
   if (item.link && news.some((n) => n.link === item.link)) return;
   const at = news.findIndex((n) => n.date < item.date);
   news.splice(at === -1 ? news.length : at, 0, item);
   note(`news added: ${item.date} ${item.text.slice(0, 60)}`);
}

function prImpact(entry) {
   if (/\bdoc(s|ument)/i.test(entry.title)) return "minor";
   return (entry.stars ?? 0) >= 20000 ? "major" : undefined;
}

function prNews(entry) {
   const stars =
      entry.stars >= 1000 ? ` (${Math.round(entry.stars / 1000)}K stars)` : "";
   const impact = prImpact(entry);
   return {
      date: entry.merged_at,
      type: "oss",
      text: `Merged into ${entry.repo}${stars}: ${entry.title}`.slice(0, 159),
      link: entry.url,
      ...(impact ? { impact } : {}),
   };
}

function applyPrState(entry, live, ref) {
   const status = liveStatus(live);
   const newlyMerged = status === "merged" && entry.status !== "merged";
   if (status !== entry.status) note(`PR ${ref}: ${entry.status} -> ${status}`);
   entry.status = status;
   if (status !== "merged") return;
   if (newlyMerged)
      addNews(prNews({ ...entry, merged_at: live.merged_at.slice(0, 10) }));
   const mergedAt = live.merged_at.slice(0, 10);
   if (mergedAt !== entry.merged_at)
      note(`PR ${ref}: merged_at -> ${mergedAt}`);
   entry.merged_at = mergedAt;
}

function applyStars(entries, stars, repo) {
   const drift = (entry) =>
      Math.abs(stars - entry.stars) / Math.max(Number(entry.stars) || 1, 1);
   const settled = entries.every(
      (entry) => typeof entry.stars === "number" && drift(entry) <= STAR_DRIFT,
   );
   if (settled) return;
   note(`stars ${repo}: ${entries[0].stars} -> ${stars}`);
   for (const entry of entries) entry.stars = stars;
}

async function discoverPullRequests(prs) {
   let items;
   try {
      const q = encodeURIComponent(
         `author:${GITHUB_USER} type:pr -user:${GITHUB_USER}`,
      );
      items =
         (
            await ghRest(
               `/search/issues?q=${q}&sort=created&order=desc&per_page=100`,
            )
         ).items ?? [];
   } catch (err) {
      warn("PR search", err);
      return;
   }
   const known = new Set(prs.map((entry) => entry.url));
   const starsByRepo = new Map(prs.map((entry) => [entry.repo, entry.stars]));
   for (const item of items) {
      const repo = /repos\/([^/]+\/[^/]+)$/.exec(
         item.repository_url || "",
      )?.[1];
      const url = item.pull_request?.html_url ?? item.html_url;
      const title = cleanTitle(item.title);
      if (!repo || !url || !title || known.has(url)) continue;
      if (SKIP_PR_OWNERS.has(repo.split("/")[0].toLowerCase())) continue;
      prs.push({
         repo,
         stars: starsByRepo.get(repo) ?? 0,
         title,
         url,
         status: "open",
      });
      known.add(url);
      note(`PR added: ${repo} ${title.slice(0, 60)}`);
   }
}

async function syncPullRequests(prs) {
   const parsed = prs
      .map((entry) => ({
         entry,
         m: /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(entry.url || ""),
      }))
      .filter((x) => x.m);
   const repos = [...new Set(parsed.map(({ m }) => `${m[1]}/${m[2]}`))];

   const lives = await mapPool(parsed, MAX_IN_FLIGHT, ({ entry, m }) =>
      ghRest(`/repos/${m[1]}/${m[2]}/pulls/${m[3]}`).catch((err) => {
         warn(`PR ${entry.url}`, err);
         return null;
      }),
   );

   const starsByRepo = new Map();
   const rememberStars = (repo, stars) => {
      if (typeof stars === "number" && !starsByRepo.has(repo)) {
         starsByRepo.set(repo, stars);
      }
   };
   const outdated = new Set();
   for (const [i, { entry, m }] of parsed.entries()) {
      if (!lives[i]) continue;
      const repo = `${m[1]}/${m[2]}`;
      if (
         liveStatus(lives[i]) === "closed" &&
         (lives[i].closed_at ?? "") < CLOSED_PRS_COUNTED_FROM
      ) {
         outdated.add(entry);
         continue;
      }
      applyPrState(entry, lives[i], `${repo}#${m[3]}`);
      rememberStars(repo, lives[i].base?.repo?.stargazers_count);
   }
   for (let i = prs.length - 1; i >= 0; i--) {
      if (outdated.has(prs[i])) prs.splice(i, 1);
   }
   await mapPool(
      repos.filter((repo) => !starsByRepo.has(repo)),
      MAX_IN_FLIGHT,
      async (repo) => {
         try {
            rememberStars(
               repo,
               (await ghRest(`/repos/${repo}`)).stargazers_count,
            );
         } catch (err) {
            warn(`stars ${repo}`, err);
         }
      },
   );

   for (const repo of repos) {
      const stars = starsByRepo.get(repo);
      const entries = parsed
         .filter(({ m }) => `${m[1]}/${m[2]}` === repo)
         .map(({ entry }) => entry);
      if (stars !== undefined) applyStars(entries, stars, repo);
   }
}

const DISCUSSION = `query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){
  discussion(number:$n){ answer { author { login } } } } }`;
const SEARCH = `query($q:String!,$c:String){ search(type:DISCUSSION, query:$q, first:50, after:$c){
  pageInfo { hasNextPage endCursor }
  nodes { ... on Discussion { number title url author { login } repository { nameWithOwner }
          answer { author { login } createdAt } } } } }`;

const discussionNumber = (url) =>
   Number(/discussions\/(\d+)/.exec(url || "")?.[1]);
const discussionKey = (repo, n) => `${repo.toLowerCase()}#${n}`;
const answeredByMe = (d) => d?.answer?.author?.login?.toLowerCase() === ME;

async function refreshKnownDiscussions(list) {
   await mapPool(list, MAX_IN_FLIGHT, async (d) => {
      const [owner, repo] = d.repo.split("/");
      const n = discussionNumber(d.url);
      try {
         const data = await ghGraphql(DISCUSSION, { o: owner, r: repo, n });
         const discussion = data.repository?.discussion;
         if (!discussion) throw new Error("discussion not in the response");
         const status = answeredByMe(discussion) ? "accepted" : "helpful";
         if (status !== d.status) {
            note(`discussion ${d.repo}#${n}: ${d.status} -> ${status}`);
            d.status = status;
         }
      } catch (err) {
         warn(`discussion ${d.url}`, err);
      }
   });
}

async function searchCommented(cursor = null, found = []) {
   const { search } = await ghGraphql(SEARCH, {
      q: `commenter:${GITHUB_USER}`,
      c: cursor,
   });
   found.push(...search.nodes.filter((n) => n?.repository));
   return search.pageInfo.hasNextPage
      ? searchCommented(search.pageInfo.endCursor, found)
      : found;
}

function isNewAcceptedAnswer(node, known) {
   const repo = node.repository.nameWithOwner;
   const owner = repo.split("/")[0].toLowerCase();
   const selfAsked = node.author?.login?.toLowerCase() === ME;
   return (
      answeredByMe(node) &&
      !selfAsked &&
      !SKIP_DISCUSSION_OWNERS.has(owner) &&
      !known.has(discussionKey(repo, node.number))
   );
}

async function addNewAcceptedDiscussions(list) {
   const known = new Set(
      list.map((d) => discussionKey(d.repo, discussionNumber(d.url))),
   );
   let nodes;
   try {
      nodes = await searchCommented();
   } catch (err) {
      warn("discussion search", err);
      return;
   }
   for (const node of nodes.filter((n) => isNewAcceptedAnswer(n, known))) {
      const repo = node.repository.nameWithOwner;
      const title = cleanTitle(node.title);
      const firstHelpful = list.findIndex((d) => d.status !== "accepted");
      list.splice(firstHelpful === -1 ? list.length : firstHelpful, 0, {
         repo,
         title,
         url: node.url,
         status: "accepted",
      });
      known.add(discussionKey(repo, node.number));
      addNews({
         date: node.answer.createdAt.slice(0, 10),
         type: "community",
         text: `Accepted answer on ${repo}: ${title}`.slice(0, 159),
         link: node.url,
         impact: "minor",
      });
      note(`discussion added: ${repo}#${node.number} (accepted)`);
   }
}

const LEETCODE = `query($u:String!){
  matchedUser(username:$u){ submitStatsGlobal { acSubmissionNum { difficulty count } } userCalendar { submissionCalendar } }
  userContestRanking(username:$u){ attendedContestsCount topPercentage badge { name } }
  userContestRankingHistory(username:$u){ attended rating ranking contest { startTime } } }`;

const displayRating = (rating) => Math.round(rating);

function submissionWeeks(calendar) {
   if (!calendar?.submissionCalendar) return null;
   let days;
   try {
      days = JSON.parse(calendar.submissionCalendar);
   } catch {
      return null;
   }
   const weeks = new Array(52).fill(0);
   const now = Date.now() / 1000;
   for (const [ts, count] of Object.entries(days)) {
      const age = Math.floor((now - Number(ts)) / (7 * 86400));
      if (age >= 0 && age < 52) weeks[51 - age] += Number(count) || 0;
   }
   return weeks;
}

function leetcodeFields(data, fallbackBadge) {
   if (!data?.matchedUser?.submitStatsGlobal?.acSubmissionNum)
      throw new Error("missing profile response");
   const solved = Object.fromEntries(
      data.matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [
         x.difficulty,
         x.count,
      ]),
   );
   const ranking = data.userContestRanking;
   const attended = (data.userContestRankingHistory ?? []).filter(
      (x) => x.attended,
   );
   const history = attended
      .map((x) => [
         new Date(x.contest.startTime * 1000).toISOString().slice(0, 10),
         displayRating(x.rating),
      ])
      .sort((a, b) => a[0].localeCompare(b[0]));
   const weeks = submissionWeeks(data.matchedUser.userCalendar);
   return {
      problems_solved: String(solved.All ?? 0),
      hard_solved: String(solved.Hard ?? 0),
      contests: String(ranking?.attendedContestsCount ?? 0),
      best_rating: history.length
         ? String(Math.max(...history.map(([, rating]) => rating)))
         : "",
      best_contest_rank: attended.length
         ? String(Math.min(...attended.map((x) => x.ranking)))
         : "",
      badge: ranking?.badge?.name ?? fallbackBadge ?? "",
      top_percentage:
         ranking?.topPercentage != null
            ? `${ranking.topPercentage.toFixed(1)}%`
            : "",
      solved_by_difficulty: {
         easy: solved.Easy ?? 0,
         medium: solved.Medium ?? 0,
         hard: solved.Hard ?? 0,
      },
      rating_history: history,
      ...(weeks ? { submission_weeks: weeks } : {}),
   };
}

const describe = (value) =>
   Array.isArray(value) ? `${value.length} entries` : JSON.stringify(value);

function applyFields(target, fields, label) {
   let changed = false;
   for (const [k, v] of Object.entries(fields)) {
      if (JSON.stringify(target[k]) === JSON.stringify(v)) continue;
      note(`${label} ${k}: ${describe(target[k])} -> ${describe(v)}`);
      target[k] = v;
      changed = true;
   }
   return changed;
}

async function syncLeetcode(lc) {
   try {
      const res = await fetch("https://leetcode.com/graphql", {
         method: "POST",
         headers: {
            "Content-Type": "application/json",
            Referer: "https://leetcode.com",
            "User-Agent": "portfolio-sync",
         },
         body: JSON.stringify({
            query: LEETCODE,
            variables: { u: LEETCODE_USER },
         }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { data } = await res.json();
      applyFields(lc, leetcodeFields(data, lc.badge), "leetcode");
   } catch (err) {
      warn("LeetCode", err);
   }
}

const GH_REPOS = `repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100,after:$c){
  pageInfo { hasNextPage endCursor }
  nodes { languages(first:10,orderBy:{field:SIZE,direction:DESC}){ edges { size node { name } } } } }`;
const GH_STATS = `query($u:String!,$c:String){ user(login:$u){ ${GH_REPOS}
  contributionsCollection { totalPullRequestContributions
    contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } } } } }`;
const GH_REPO_PAGE = `query($u:String!,$c:String){ user(login:$u){ ${GH_REPOS} } }`;
const TOP_LANGUAGES = 6;

async function ownedRepos(page, found = []) {
   found.push(...page.nodes);
   if (!page.pageInfo.hasNextPage) return found;
   const { user } = await ghGraphql(GH_REPO_PAGE, {
      u: GITHUB_USER,
      c: page.pageInfo.endCursor,
   });
   return ownedRepos(user.repositories, found);
}

function longestStreak(days) {
   let longest = 0;
   let run = 0;
   for (const count of days) {
      run = count ? run + 1 : 0;
      longest = Math.max(longest, run);
   }
   return longest;
}

function topLanguages(repos) {
   const sizes = new Map();
   for (const repo of repos) {
      for (const { size, node } of repo.languages.edges) {
         sizes.set(node.name, (sizes.get(node.name) ?? 0) + size);
      }
   }
   const total = [...sizes.values()].reduce((a, b) => a + b, 0) || 1;
   return [...sizes]
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_LANGUAGES)
      .map(([name, size]) => ({
         name,
         percent: Math.round((size * 1000) / total) / 10,
      }));
}

const drifted = (before, after) =>
   typeof before !== "number" ||
   Math.abs(after - before) / Math.max(before, 1) > STAR_DRIFT;

const languagesMoved = (before, after = []) =>
   before === undefined ||
   before.map((l) => l.name).join() !== after.map((l) => l.name).join() ||
   after.some(
      (l, i) =>
         Math.abs(l.percent - (before[i]?.percent ?? 0)) >= LANGUAGE_DRIFT,
   );

const GITHUB_GATES = {
   contributions: drifted,
   pull_requests: drifted,
   longest_streak: drifted,
   languages: languagesMoved,
};

const movedGithubStats = (gh, fields) =>
   Object.fromEntries(
      Object.entries(fields).filter(([k, v]) => GITHUB_GATES[k](gh[k], v)),
   );

async function syncGithubStats(gh) {
   try {
      const { user } = await ghGraphql(GH_STATS, { u: GITHUB_USER, c: null });
      const cc = user.contributionsCollection;
      const days = cc.contributionCalendar.weeks.flatMap((w) =>
         w.contributionDays.map((d) => d.contributionCount),
      );
      const fields = {
         contributions: cc.contributionCalendar.totalContributions,
         pull_requests: cc.totalPullRequestContributions,
         longest_streak: longestStreak(days),
         languages: topLanguages(await ownedRepos(user.repositories)),
      };
      if (
         applyFields(gh, movedGithubStats(gh, fields), "github") ||
         !gh.fetched
      ) {
         gh.fetched = new Date().toISOString().slice(0, 10);
      }
   } catch (err) {
      warn("GitHub stats", err);
   }
}

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)$/i;
const parseVersion = (value) => {
   const m = SEMVER.exec(String(value ?? "").trim());
   return m ? m.slice(1).map(Number) : null;
};
const newer = (a, b) => {
   const i = a.findIndex((n, k) => n !== b[k]);
   return i !== -1 && a[i] > b[i];
};

const MANIFESTS = [
   ["package.json", (t) => JSON.parse(t).version],
   ["pyproject.toml", (t) => /^version\s*=\s*"([^"]+)"/m.exec(t)?.[1]],
   [
      ".claude-plugin/marketplace.json",
      (t) => {
         const d = JSON.parse(t);
         return d.metadata?.version ?? d.version;
      },
   ],
   [".claude-plugin/plugin.json", (t) => JSON.parse(t).version],
];

const unless404 = (err, fallback) => {
   if (err.status === 404) return fallback;
   throw err;
};

async function repoFile(repo, file) {
   try {
      return (await ghRest(`/repos/${repo}/contents/${file}`)).content;
   } catch (err) {
      return unless404(err, undefined);
   }
}

function manifestField(read, content) {
   try {
      const v = parseVersion(read(Buffer.from(content, "base64").toString()));
      return v?.some((n) => n > 0) ? v : null;
   } catch {
      return null;
   }
}

async function manifestVersion(repo, index = 0) {
   if (index === MANIFESTS.length) return null;
   const [file, read] = MANIFESTS[index];
   const content = await repoFile(repo, file);
   const v = content === undefined ? null : manifestField(read, content);
   return v ?? manifestVersion(repo, index + 1);
}

async function releaseVersion(repo) {
   try {
      return parseVersion((await latestRelease(repo, TOKEN)).tag_name);
   } catch (err) {
      return unless404(err, null);
   }
}

const NPM_PAGE =
   /^https:\/\/(?:www\.)?npmjs\.com\/package\/((?:@[\w.-]+\/)?[\w.-]+)\/?$/;

async function npmVersion(name) {
   const tags = await getJson(
      `https://registry.npmjs.org/-/package/${encodeURIComponent(name)}/dist-tags`,
      { Accept: "application/json", "User-Agent": "portfolio-sync" },
   );
   return parseVersion(tags.latest);
}

async function latestVersion(repo) {
   const [release, manifest] = await Promise.all([
      releaseVersion(repo),
      manifestVersion(repo),
   ]);
   if (!release || !manifest) return release ?? manifest;
   return newer(release, manifest) ? release : manifest;
}

async function syncProjectVersion(project) {
   const npm = NPM_PAGE.exec(project.live ?? "")?.[1];
   const v = npm
      ? await npmVersion(npm)
      : await latestVersion(project.github.replace("https://github.com/", ""));
   const version = v?.join(".");
   if (!version || version === project.version) return;
   const stored = parseVersion(project.version);
   if (!npm && stored && !newer(v, stored)) return;
   note(`${project.title} version ${project.version ?? "none"} -> ${version}`);
   project.version = version;
}

async function syncProjectVersions(list) {
   const shipping = list.filter(
      (p) =>
         p.status !== "complete" &&
         (NPM_PAGE.test(p.live ?? "") ||
            p.github?.startsWith("https://github.com/")),
   );
   await mapPool(shipping, MAX_IN_FLIGHT / 2, (project) =>
      syncProjectVersion(project).catch((err) =>
         warn(`${project.title} version`, err),
      ),
   );
}

const projects = JSON.parse(readFileSync(PROJECTS_PATH, "utf8"));
const achievements = JSON.parse(readFileSync(ACHIEVEMENTS_PATH, "utf8"));
const before = JSON.stringify([projects, achievements, news]);

projects.open_source_contributions ??= [];
projects.community_discussions ??= [];
await discoverPullRequests(projects.open_source_contributions);
await syncPullRequests(projects.open_source_contributions);
await refreshKnownDiscussions(projects.community_discussions);
await addNewAcceptedDiscussions(projects.community_discussions);
await syncProjectVersions(
   [
      "featured_projects",
      "collaborative_projects",
      "other_projects",
      "community_projects",
   ].flatMap((group) => projects[group] || []),
);
achievements.coding_platform_stats ??= {};
achievements.coding_platform_stats.leetcode ??= {
   username: LEETCODE_USER,
   url: `https://leetcode.com/u/${LEETCODE_USER}/`,
};
achievements.coding_platform_stats.github ??= {
   username: GITHUB_USER,
   url: `https://github.com/${GITHUB_USER}`,
};
if (achievements.coding_platform_stats?.leetcode) {
   await syncLeetcode(achievements.coding_platform_stats.leetcode);
}
if (achievements.coding_platform_stats?.github) {
   await syncGithubStats(achievements.coding_platform_stats.github);
}

if (JSON.stringify([projects, achievements, news]) === before) {
   console.log("No changes.");
} else {
   await writeJson(NEWS_PATH, news);
   await writeJson(PROJECTS_PATH, projects);
   await writeJson(ACHIEVEMENTS_PATH, achievements);
   console.log(
      `${changes.length} change(s):\n- ${changes.map(clean).join("\n- ")}`,
   );
}

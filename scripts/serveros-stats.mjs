// Refreshes the live contribution counts in README.md, between the
// serveros:start and serveros:end markers. Run by .github/workflows/serveros-stats.yml.
import { readFileSync, writeFileSync } from "node:fs";

const USER = "VexoaXYZ";
const README = new URL("../README.md", import.meta.url);
const START = "<!-- serveros:start -->";
const END = "<!-- serveros:end -->";

// scope is a GitHub search qualifier (org:x or repo:x/y); stars come from repo.
const PROJECTS = [
  {
    name: "Straye",
    url: "https://straye.dev",
    about: "The open source Paper alternative. Design on a real HTML canvas with your team and your agents.",
    scope: "repo:Pallo-Studio/straye",
    repo: "Pallo-Studio/straye",
  },
  {
    name: "ServerOS",
    url: "https://github.com/serveroshq/panel",
    about: "One open source panel for the Linux servers you already own.",
    scope: "org:serveroshq",
    repo: "serveroshq/panel",
  },
];

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "profile-readme-stats",
  ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Search has a secondary rate limit that answers 403 or 429; wait and retry.
async function get(path, tries = 4) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if ((res.status === 403 || res.status === 429) && tries > 1) {
    const wait = Number(res.headers.get("retry-after")) || 60;
    console.log(`${res.status} on ${path}, retrying in ${wait}s`);
    await sleep(wait * 1000);
    return get(path, tries - 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${path}: ${await res.text()}`);
  return res.json();
}

const prCount = async (q) =>
  (await get(`/search/issues?per_page=1&q=${encodeURIComponent(q)}`)).total_count;

// Commits on each repo's default branch, from the contributors list
// (core rate limit, not search). Matches GitHub's own contributor counts.
async function commitCount(scope) {
  const [kind, target] = scope.split(":");
  const repos = kind === "repo"
    ? [target]
    : (await get(`/orgs/${target}/repos?type=public&per_page=100`)).map((r) => r.full_name);
  let total = 0;
  for (const repo of repos) {
    for (let page = 1; page <= 10; page++) {
      const list = await get(`/repos/${repo}/contributors?per_page=100&page=${page}`);
      if (!Array.isArray(list) || list.length === 0) break;
      const me = list.find((c) => c.login === USER);
      if (me) { total += me.contributions; break; }
      if (list.length < 100) break;
    }
  }
  return total;
}

const short = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`);
const search = (q) => `https://github.com/pulls?q=${encodeURIComponent(q)}`;

// Sequential on purpose: the search API has a low per-minute limit.
const rows = [];
for (const p of PROJECTS) {
  const commits = await commitCount(p.scope);
  const mergedQ = `is:pr author:${USER} ${p.scope} is:merged`;
  const openQ = `is:pr author:${USER} ${p.scope} is:open`;
  const merged = await prCount(mergedQ);
  const open = await prCount(openQ);
  const { stargazers_count: stars } = await get(`/repos/${p.repo}`);
  const ghUrl = `https://github.com/${p.repo}`;
  rows.push(
    `| **[${p.name}](${p.url})** | ${p.about} [${short(stars)} stars](${ghUrl}). ` +
      `| [**${commits}**](${ghUrl}/commits?author=${USER}) ` +
      `| [**${merged}**](${search(mergedQ)}) ` +
      `| [**${open}**](${search(openQ)}) |`,
  );
  console.log(`${p.name}: ${commits} commits, ${merged} merged, ${open} open, ${stars} stars`);
}

const block = `${START}
| Project | What it is | Commits | PRs merged | PRs open |
| :-- | :-- | --: | --: | --: |
${rows.join("\n")}
${END}`;

const readme = readFileSync(README, "utf8");
const pattern = new RegExp(`${START}[\\s\\S]*?${END}`);
if (!pattern.test(readme)) throw new Error("serveros markers not found in README.md");
const next = readme.replace(pattern, block);

if (next === readme) {
  console.log("Stats unchanged");
} else {
  writeFileSync(README, next);
  console.log("Stats updated");
}

// Refreshes the ServerOS contribution counts in README.md, between the
// serveros:start and serveros:end markers. Run by .github/workflows/serveros-stats.yml.
import { readFileSync, writeFileSync } from "node:fs";

const USER = "VexoaXYZ";
const ORG = "serveroshq";
const README = new URL("../README.md", import.meta.url);
const START = "<!-- serveros:start -->";
const END = "<!-- serveros:end -->";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "profile-readme-stats",
  ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
};

async function get(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${path}: ${await res.text()}`);
  return res.json();
}

const count = async (kind, q) =>
  (await get(`/search/${kind}?per_page=1&q=${encodeURIComponent(q)}`)).total_count;

const [commits, merged, open, panel] = await Promise.all([
  count("commits", `author:${USER} org:${ORG}`),
  count("issues", `type:pr author:${USER} org:${ORG} is:merged`),
  count("issues", `type:pr author:${USER} org:${ORG} is:open`),
  get(`/repos/${ORG}/panel`),
]);

const stars = panel.stargazers_count >= 1000
  ? `${(panel.stargazers_count / 1000).toFixed(1).replace(/\.0$/, "")}k`
  : `${panel.stargazers_count}`;
const plural = (n, word) => `**${n}** ${word}${n === 1 ? "" : "s"}`;
const prs = `https://github.com/pulls?q=${encodeURIComponent(`is:pr author:${USER} org:${ORG}`)}`;

const block = `${START}
| Project | What it is | My work |
| :-- | :-- | :-- |
| **[ServerOS](https://github.com/${ORG}/panel)** | One open source panel for the Linux servers you already own. ${stars} stars. | ${plural(commits, "commit")} / [${merged} PRs merged, ${open} open](${prs}) |
${END}`;

const readme = readFileSync(README, "utf8");
const pattern = new RegExp(`${START}[\\s\\S]*?${END}`);
if (!pattern.test(readme)) throw new Error("serveros markers not found in README.md");
const next = readme.replace(pattern, block);

if (next === readme) {
  console.log("ServerOS stats unchanged");
} else {
  writeFileSync(README, next);
  console.log(`ServerOS stats updated: ${commits} commits, ${merged} merged, ${open} open, ${stars} stars`);
}

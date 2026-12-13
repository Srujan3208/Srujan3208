import { readFile, writeFile } from "node:fs/promises";

const owner = "Srujan3208";
const profileRepo = "Srujan3208";
const apiHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function getPublicRepositories() {
  const repositories = [];
  for (let page = 1; page <= 10; page += 1) {
    const response = await fetch(
      `https://api.github.com/users/${owner}/repos?type=owner&sort=updated&per_page=100&page=${page}`,
      { headers: apiHeaders },
    );
    if (!response.ok) {
      throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
    }
    const batch = await response.json();
    repositories.push(...batch);
    if (batch.length < 100) break;
  }

  return repositories
    .filter((repo) => repo.visibility === "public" && !repo.fork && !repo.archived && repo.name !== profileRepo)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function renderCard(repo) {
  const name = escapeHtml(repo.name);
  const description = escapeHtml(repo.description || "Explore the source code and implementation.");
  const language = encodeURIComponent(repo.language || "Code");
  const stars = repo.stargazers_count ?? 0;
  const forks = repo.forks_count ?? 0;
  const url = escapeHtml(repo.html_url);
  const languageBadge = repo.language
    ? `<img src="https://img.shields.io/github/languages/top/${owner}/${encodeURIComponent(repo.name)}?style=flat-square&color=8b5cf6" alt="Top language">`
    : "";
  return `<td width="50%" valign="top">
  <h3><a href="${url}">${name}</a></h3>
  <p>${description}</p>
  <p>
    ${languageBadge}
    <img src="https://img.shields.io/github/stars/${owner}/${encodeURIComponent(repo.name)}?style=flat-square&color=f5b942" alt="Stars">
    <img src="https://img.shields.io/github/forks/${owner}/${encodeURIComponent(repo.name)}?style=flat-square&color=64748b" alt="Forks">
  </p>
  <p><sub>Updated ${new Date(repo.updated_at).toISOString().slice(0, 10)}</sub></p>
</td>`;
}

function renderGallery(repositories) {
  if (repositories.length === 0) return "_Public project repositories will appear here automatically._";
  const rows = [];
  for (let index = 0; index < repositories.length; index += 2) {
    const left = renderCard(repositories[index]);
    const right = repositories[index + 1] ? renderCard(repositories[index + 1]) : '<td width="50%"></td>';
    rows.push(`<tr>\n${left}\n${right}\n</tr>`);
  }
  return `<table>\n${rows.join("\n")}\n</table>\n\n<p align="center"><sub>Synced automatically from public GitHub repositories · ${repositories.length} projects</sub></p>`;
}

const readmePath = "README.md";
const startMarker = "<!-- PROJECTS:START -->";
const endMarker = "<!-- PROJECTS:END -->";
const readme = await readFile(readmePath, "utf8");
const start = readme.indexOf(startMarker);
const end = readme.indexOf(endMarker);
if (start < 0 || end < 0 || end <= start) {
  throw new Error("README project markers are missing or out of order.");
}

const repositories = await getPublicRepositories();
const updated = [
  readme.slice(0, start + startMarker.length),
  "\n\n",
  renderGallery(repositories),
  "\n\n",
  readme.slice(end),
].join("");

if (updated !== readme) {
  await writeFile(readmePath, updated, "utf8");
  console.log(`Updated README with ${repositories.length} public repositories.`);
} else {
  console.log("README project gallery is already up to date.");
}

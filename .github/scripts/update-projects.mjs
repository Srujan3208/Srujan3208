import { mkdir, readFile, writeFile } from "node:fs/promises";

const owner = "Srujan3208";
const profileRepo = "Srujan3208";
const assetsDir = "assets";
const apiHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(process.env.GITHUB_TOKEN ? { Authorization: \`Bearer \${process.env.GITHUB_TOKEN}\` } : {}),
};

async function getPublicRepositories() {
  const repositories = [];
  for (let page = 1; page <= 10; page += 1) {
    const response = await fetch(
      \`https://api.github.com/users/\${owner}/repos?type=owner&sort=updated&per_page=100&page=\${page}\`,
      { headers: apiHeaders },
    );
    if (!response.ok) {
      throw new Error(\`GitHub API request failed: \${response.status} \${response.statusText}\`);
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

function escapeXml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character]);
}

function renderCard(repo) {
  const name = escapeHtml(repo.name);
  const description = escapeHtml(repo.description || "A project in continuous development. Explore the source code and implementation.");
  const url = \`https://github.com/\${owner}/\${encodeURIComponent(repo.name)}\`;
  const languageBadge = repo.language
    ? \`<img src="https://img.shields.io/github/languages/top/\${owner}/\${encodeURIComponent(repo.name)}?style=flat-square&color=8b5cf6" alt="Primary language">\`
    : '<img src="https://img.shields.io/badge/project- repository-64748b?style=flat-square" alt="Project repository">';
  return \`<td width="50%" valign="top">
  <h3>✦ <a href="\${url}">\${name}</a></h3>
  <p>\${description}</p>
  <p>
    \${languageBadge}
    <img src="https://img.shields.io/github/stars/\${owner}/\${encodeURIComponent(repo.name)}?style=flat-square&color=f5b942" alt="Stars">
    <img src="https://img.shields.io/github/forks/\${owner}/\${encodeURIComponent(repo.name)}?style=flat-square&color=64748b" alt="Forks">
  </p>
  <p><sub>↗ Updated \${new Date(repo.updated_at).toISOString().slice(0, 10)}</sub></p>
</td>\`;
}

function renderGallery(repositories) {
  if (repositories.length === 0) return "_Public project repositories will appear here automatically._";
  const rows = [];
  for (let index = 0; index < repositories.length; index += 2) {
    const left = renderCard(repositories[index]);
    const right = repositories[index + 1] ? renderCard(repositories[index + 1]) : '<td width="50%"></td>';
    rows.push(\`<tr>\\n\${left}\\n\${right}\\n</tr>\`);
  }
  return \`<table>\\n\${rows.join("\\n")}\\n</table>\\n\\n<p align="center"><sub>↻ Auto-synced from GitHub · \${repositories.length} public projects · Updated \${new Date().toISOString().slice(0, 10)}</sub></p>\`;
}

function renderHero() {
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="350" viewBox="0 0 1200 350" role="img" aria-labelledby="title desc">
<title id="title">Srujan — AI and Full-Stack Developer</title><desc id="desc">A midnight blue and violet developer banner with abstract orbital graphics.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#080d1b"/><stop offset=".55" stop-color="#171b43"/><stop offset="1" stop-color="#31206b"/></linearGradient>
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#55d6ff"/><stop offset=".52" stop-color="#8b7cff"/><stop offset="1" stop-color="#d58bff"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#6757ff" stop-opacity=".48"/><stop offset="1" stop-color="#6757ff" stop-opacity="0"/></radialGradient>
  <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#a5b4fc" stroke-opacity=".09" stroke-width="1"/></pattern>
  <filter id="blur"><feGaussianBlur stdDeviation="22"/></filter>
</defs>
<rect width="1200" height="350" rx="26" fill="url(#bg)"/><rect width="1200" height="350" rx="26" fill="url(#grid)"/>
<circle cx="970" cy="170" r="190" fill="url(#glow)" filter="url(#blur)"/>
<g fill="none" stroke="url(#accent)" opacity=".7"><circle cx="990" cy="172" r="112" stroke-width="1.5"/><circle cx="990" cy="172" r="82" stroke-width="1" stroke-dasharray="5 9"/><ellipse cx="990" cy="172" rx="160" ry="55" transform="rotate(-28 990 172)" stroke-width="1.2"/><path d="M835 172h310M990 22v300" opacity=".35"/></g>
<g fill="#70dcff"><circle cx="850" cy="119" r="4"/><circle cx="1084" cy="91" r="5"/><circle cx="1034" cy="285" r="3"/></g>
<g font-family="Segoe UI,Arial,sans-serif"><text x="78" y="78" fill="#9da9ff" font-size="15" letter-spacing="4" font-weight="600">HELLO, WORLD  /  DEVELOPER PROFILE</text>
<text x="74" y="166" fill="#ffffff" font-size="76" font-weight="750" letter-spacing="-2">I'm Srujan<span fill="#79ddff">.</span></text>
<text x="80" y="211" fill="#d7dcff" font-size="25" font-weight="500">AI &amp; Full-Stack Developer</text>
<rect x="80" y="245" width="8" height="8" rx="4" fill="#56e0bd"/><text x="101" y="255" fill="#a9b6d8" font-size="16" letter-spacing="1.1">BUILDING PRACTICAL PRODUCTS WITH AI</text>
<text x="80" y="310" fill="#aeb8e8" font-size="14" letter-spacing="2">PYTHON  ·  GENAI  ·  REACT  ·  AUTOMATION</text></g>
<path d="M1135 28h28M1149 14v28" stroke="#a78bfa" stroke-width="2" opacity=".8"/>
</svg>\`;
}

function renderOverview(repositories) {
  const stars = repositories.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const forks = repositories.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
  const updated = repositories.filter((repo) => Date.now() - new Date(repo.updated_at).getTime() < 30 * 86400000).length;
  const cards = [
    { value: repositories.length, label: "PUBLIC PROJECTS", color: "#72d7ff" },
    { value: stars, label: "TOTAL STARS", color: "#f6c76b" },
    { value: forks, label: "COMMUNITY FORKS", color: "#b69cff" },
    { value: updated, label: "UPDATED IN 30 DAYS", color: "#6fe0c0" },
  ];
  const cardSvg = cards.map((card, i) => {
    const x = 18 + i * 296;
    return \`<g><rect x="\${x}" y="18" width="278" height="142" rx="18" fill="#111b35" stroke="#34466f"/><rect x="\${x}" y="18" width="4" height="142" rx="2" fill="\${card.color}"/><text x="\${x + 24}" y="79" fill="\${card.color}" font-size="43" font-weight="700">\${card.value}</text><text x="\${x + 24}" y="119" fill="#9baed0" font-size="13" letter-spacing="1.6">\${card.label}</text></g>\`;
  }).join("");
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="180" viewBox="0 0 1200 180" role="img" aria-labelledby="t"><title id="t">GitHub project overview</title><rect width="1200" height="180" rx="22" fill="#0b1225"/>\${cardSvg}</svg>\`;
}

function renderLanguages(repositories) {
  const counts = new Map();
  for (const repo of repositories) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const total = entries.reduce((sum, [, count]) => sum + count, 0) || 1;
  const palette = ["#71d7ff", "#a78bfa", "#6ee7b7", "#fbbf24", "#fb7185", "#60a5fa", "#c4b5fd", "#94a3b8"];
  const bars = entries.map(([language, count], index) => {
    const y = 72 + index * 43;
    const width = Math.max(10, Math.round((count / total) * 690));
    return \`<g><circle cx="45" cy="\${y - 5}" r="5" fill="\${palette[index]}"/><text x="62" y="\${y}" fill="#dbe6ff" font-size="17">\${escapeXml(language)}</text><rect x="250" y="\${y - 17}" width="690" height="11" rx="5.5" fill="#202d4a"/><rect x="250" y="\${y - 17}" width="\${width}" height="11" rx="5.5" fill="\${palette[index]}"/><text x="970" y="\${y}" fill="#a8b8d8" font-size="15">\${Math.round((count / total) * 100)}% · \${count} repos</text></g>\`;
  }).join("");
  const empty = '<text x="45" y="90" fill="#a8b8d8" font-size="18">Language data will appear after the next sync.</text>';
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="\${Math.max(170, 95 + entries.length * 43)}" viewBox="0 0 1200 \${Math.max(170, 95 + entries.length * 43)}" role="img" aria-labelledby="t"><title id="t">Primary languages across public repositories</title><rect width="1200" height="100%" rx="22" fill="#0b1225"/><text x="45" y="38" fill="#91a8d6" font-size="13" letter-spacing="2">LANGUAGES ACROSS PUBLIC REPOSITORIES</text>\${bars || empty}</svg>\`;
}

async function writeAssets(repositories) {
  await mkdir(assetsDir, { recursive: true });
  await Promise.all([
    writeFile(\`\${assetsDir}/profile-hero.svg\`, renderHero(), "utf8"),
    writeFile(\`\${assetsDir}/github-overview.svg\`, renderOverview(repositories), "utf8"),
    writeFile(\`\${assetsDir}/language-breakdown.svg\`, renderLanguages(repositories), "utf8"),
  ]);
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
await writeAssets(repositories);
const updated = [
  readme.slice(0, start + startMarker.length),
  "\n\n",
  renderGallery(repositories),
  "\n\n",
  readme.slice(end),
].join("");

if (updated !== readme) {
  await writeFile(readmePath, updated, "utf8");
  console.log(\`Updated README with \${repositories.length} public repositories.\`);
} else {
  console.log("README project gallery is already up to date.");
}
console.log(\`Generated profile graphics for \${repositories.length} public repositories.\`);

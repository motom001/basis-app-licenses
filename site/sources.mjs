/** What the page says about the kept sources, read from the releases that scripts/keep.mjs makes. */

const field = (body, name) => new RegExp(`^- ${name}: (.*)$`, "mu").exec(body)?.[1].trim() ?? "";

/** One release as the page needs it, or null for one that holds no source. */
export function sourceOf({ tag_name: id, html_url: url, draft, body, assets }) {
  const [, origin, version] = /^Source of \*\*(\S+) (\S+)\*\*/mu.exec(body ?? "") ?? [];
  if (draft || !origin) return null;
  return {
    id,
    url,
    origin,
    version,
    packages: field(body, "Packages").split(", ").filter(Boolean),
    licence: field(body, "Licence, as Alpine names it"),
    files: assets.length,
    bytes: assets.reduce((sum, { size }) => sum + size, 0),
  };
}

const order = new Intl.Collator("en", { numeric: true });

/** One entry for each program or library, with its kept versions, the newest first. */
export function programsOf(releases) {
  const programs = new Map();
  for (const source of releases.map(sourceOf).filter(Boolean)) {
    const program = programs.get(source.origin) ?? {
      origin: source.origin,
      packages: [],
      licences: [],
      versions: [],
    };
    for (const name of source.packages)
      if (!program.packages.includes(name)) program.packages.push(name);
    if (!program.licences.includes(source.licence)) program.licences.push(source.licence);
    program.versions.push(source);
    programs.set(source.origin, program);
  }
  for (const { versions } of programs.values())
    versions.sort((a, b) => order.compare(b.version, a.version));
  return [...programs.values()].sort((a, b) => order.compare(a.origin, b.origin));
}

/** Every release of the repository. Fails rather than making a page with a part of them. */
export async function releasesOf(repository, token) {
  const all = [];
  for (let page = 1; ; page += 1) {
    const answer = await fetch(
      `https://api.github.com/repos/${repository}/releases?per_page=100&page=${page}`,
      { headers: token ? { authorization: `Bearer ${token}` } : {} },
    );
    if (!answer.ok) throw new Error(`GitHub does not list the releases: ${answer.status}`);
    const list = await answer.json();
    all.push(...list);
    if (list.length < 100) return all;
  }
}

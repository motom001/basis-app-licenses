/**
 * Which sources the images of the family need. Read from the package database of Alpine in every layer
 * of an image, because a layer below still passes on the versions a layer above replaced.
 */

/** Licences that ask for the source, whichever version and in whatever expression. */
const ASKS_FOR_SOURCE = /\b(?:[AL]?GPL|MPL|EPL|CDDL)-/iu;

/** The packages of one database whose licence asks for the source. */
export function packagesOf(database) {
  return database.split("\n\n").flatMap((block) => {
    const field = (key) => new RegExp(`^${key}:(.*)$`, "mu").exec(block)?.[1] ?? "";
    const licence = field("L");
    if (!ASKS_FOR_SOURCE.test(licence)) return [];
    const name = field("P");
    return [{ name, version: field("V"), licence, origin: field("o") || name, commit: field("c") }];
  });
}

/** One entry for each origin and version: many packages can come from the same source. */
export function sourcesOf(packages) {
  const sources = new Map();
  for (const { name, version, licence, origin, commit } of packages) {
    const id = `${origin}-${version}`;
    const source = sources.get(id) ?? { id, origin, version, commit, licences: [], packages: [] };
    if (!source.licences.includes(licence)) source.licences.push(licence);
    if (!source.packages.includes(name)) source.packages.push(name);
    sources.set(id, source);
  }
  return [...sources.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** File name and SHA-512 of everything a recipe (APKBUILD) uses. */
export function filesOf(recipe) {
  const block = /^sha512sums="([^"]*)"/mu.exec(recipe)?.[1] ?? "";
  return block
    .split("\n")
    .map((line) => /^\s*([0-9a-f]{128})\s+(\S+)\s*$/u.exec(line))
    .filter(Boolean)
    .map(([, sha512, name]) => ({ name, sha512 }));
}

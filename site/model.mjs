/**
 * Puts together what is in an image: the software list says which packages it holds, package-lock.json which
 * npm package needs which, also for those a build has put into the web page, where no list finds them.
 */
import { groupOf } from "@basis-app/licenses";

/** From the top down. `base` is the same for every app and has a page of its own. */
export const LAYERS = ["own", "packages", "modules", "system", "base"];

/** What the software list cannot tell, looked at by hand. */
// The two npm packages name it in an old form ("licenses") that lists leave out.
const KNOWN = { node: "MIT", buildcheck: "MIT", "cpu-features": "MIT" };

/** A file for the tests of pino, which npm installs along; not a package of its own. */
const NO_PACKAGE = new Set(["npm:transport@0.0.1"]);

/** "MIT OR SEE LICENSE IN …" leaves the choice: the licence that has a name is taken. */
const chosen = (licence) => licence.replace(/^\(?([\w.+-]+) OR SEE LICENSE IN [^\s()]+\)?$/u, "$1");

const named = (licence) => (!licence || /^(?:NOASSERTION|NONE)$/u.test(licence) ? "" : licence);
/** Alpine writes some licences with spaces; lists tear those into words and sort them. */
function mended(licence) {
  const words = licence.split(/\s+/u).filter((word) => word !== "AND");
  const torn = / AND AND |^AND /u.test(licence) || words.includes("Domain");
  if (!torn || /[()]|\bOR\b/u.test(licence)) return licence;
  const whole = words.includes("Domain")
    ? [...words.filter((word) => !["Public", "Domain"].includes(word)), "Public-Domain"]
    : words;
  return whole.join(" AND ");
}
const isInstalled = (path) => /(?:^|\/)node_modules\//u.test(path);

/** Packages of a software list (SPDX): Alpine, npm and programs found as files. */
export function partsOf(sbom) {
  const extra = new Map(
    (sbom.hasExtractedLicensingInfos ?? []).map(({ licenseId, name, extractedText }) => [
      licenseId,
      named(name) || extractedText,
    ]),
  );
  const readable = (licence) =>
    named(licence).replace(/LicenseRef-[\w.-]+/gu, (id) => extra.get(id) ?? id);
  const parts = new Map();
  const byId = new Map();
  for (const one of sbom.packages) {
    const purl = one.externalRefs?.find(({ referenceType }) => referenceType === "purl");
    const kind = /^pkg:([^/]+)\//u.exec(purl?.referenceLocator ?? "")?.[1];
    if (!kind || ["oci", "docker", "github"].includes(kind)) continue;
    const { name, versionInfo: version = "" } = one;
    // A package.json without a version only marks a folder inside another package.
    if (kind === "npm" && (!version || version === "UNKNOWN")) continue;
    const key = `${kind}:${name}@${version}`;
    if (NO_PACKAGE.has(key)) continue;
    const licence =
      mended(readable(one.licenseDeclared) || readable(one.licenseConcluded)) || KNOWN[name] || "";
    if (!parts.has(key)) parts.set(key, { key, kind, name, version, licence, needs: [] });
    byId.set(one.SPDXID, parts.get(key));
  }
  for (const { spdxElementId, relationshipType, relatedSpdxElement } of sbom.relationships ?? []) {
    const [a, b] = [byId.get(spdxElementId), byId.get(relatedSpdxElement)];
    if (!a || !b || a === b) continue;
    let pair = null;
    if (relationshipType === "DEPENDENCY_OF") pair = [b, a];
    if (relationshipType === "DEPENDS_ON") pair = [a, b];
    if (pair && !pair[0].needs.includes(pair[1].key)) pair[0].needs.push(pair[1].key);
  }
  return [...parts.values()];
}

/**
 * What the lockfile installs for running the app, starting at its own folders. `peers` also takes what a package
 * wants from the app that uses it and the repository itself installs only for its tests.
 */
export function lockedOf({ packages }, start, { peers = false } = {}) {
  const starts = start ?? Object.keys(packages).filter((path) => !isInstalled(path));
  const real = (path) => (packages[path].link ? packages[path].resolved : path);
  const find = (from, name) => {
    for (let folder = from; ; folder = folder.replace(/(?:^|\/)[^/]*$/u, "")) {
      const path = `${folder ? `${folder}/` : ""}node_modules/${name}`;
      if (packages[path]) return real(path);
      if (!folder) return null;
    }
  };
  const nameOf = (path) => packages[path].name ?? path.split("node_modules/").at(-1);
  const keyOf = (path) => `npm:${nameOf(path)}@${packages[path].version ?? ""}`;
  const parts = new Map();
  const queue = [...starts];
  const seen = new Set(queue);
  while (queue.length > 0) {
    const path = queue.shift();
    const entry = packages[path];
    if (!entry) throw new Error(`package-lock.json has no ${path}`);
    const key = keyOf(path);
    const part = parts.get(key) ?? {
      key,
      kind: "npm",
      name: nameOf(path),
      version: entry.version ?? "",
      licence: entry.license ?? "",
      own: !isInstalled(path),
      // Made for one platform only: in an image just where it fits.
      platform: Boolean(entry.os ?? entry.cpu ?? entry.libc),
      needs: [],
    };
    parts.set(key, part);
    const wanted = {
      ...entry.dependencies,
      ...entry.optionalDependencies,
      ...entry.peerDependencies,
    };
    for (const name of Object.keys(wanted)) {
      const next = find(path, name);
      if (!next) continue;
      const forTests = isInstalled(next) && (packages[next].dev || packages[next].devOptional);
      if (forTests && !peers) continue;
      if (!part.needs.includes(keyOf(next))) part.needs.push(keyOf(next));
      if (!seen.has(next)) queue.push(next);
      seen.add(next);
    }
  }
  return { parts: [...parts.values()], starts: starts.map(keyOf) };
}

const order = new Intl.Collator("en", { numeric: true });
const tally = (parts) => {
  const counts = new Map();
  for (const { licence } of parts) counts.set(licence, (counts.get(licence) ?? 0) + 1);
  return [...counts]
    .map(([licence, count]) => ({ licence, count, group: groupOf(licence) }))
    .sort((a, b) => b.count - a.count || order.compare(a.licence, b.licence));
};

function layerOf(part, baseNames) {
  if (part.own) return "own";
  if (part.kind === "npm") return part.name.startsWith("@basis-app/") ? "modules" : "packages";
  return !baseNames || baseNames.has(`${part.kind}:${part.name}`) ? "base" : "system";
}

/** Everything a page needs to know about one image. Without `base` the image is the base itself. */
export function describe({ sbom, lock, start, base }) {
  const locked = lock ? lockedOf(lock, start) : { parts: [], starts: [] };
  const baseNames = base && new Set(base.map((one) => `${one.kind}:${one.name}`));
  const ownNames = new Set(locked.parts.filter((one) => one.own).map((one) => one.name));
  const parts = new Map();
  for (const one of partsOf(sbom)) {
    // The app's own folders, which stand in the lockfile under their own version.
    if (one.kind === "npm" && ownNames.has(one.name)) continue;
    parts.set(one.key, { ...one, where: "image" });
  }
  for (const one of locked.parts) {
    const same = parts.get(one.key);
    if (!same && one.platform) continue;
    parts.set(one.key, {
      ...one,
      licence: one.licence || same?.licence || KNOWN[one.name] || (one.own ? "Apache-2.0" : ""),
      where: same || one.own ? "image" : "page",
    });
  }
  for (const part of parts.values()) {
    part.layer = layerOf(part, baseNames);
    part.licence = chosen(part.licence);
    part.group = groupOf(part.licence);
    part.needs = part.needs.filter((key) => parts.has(key));
    part.neededBy = [];
  }
  for (const part of parts.values())
    for (const key of part.needs) parts.get(key).neededBy.push(part.key);
  const list = [...parts.values()].sort(
    (a, b) => order.compare(a.name, b.name) || order.compare(a.version, b.version),
  );
  const layers = Object.fromEntries(
    LAYERS.map((id) => {
      const own = list.filter((one) => one.layer === id);
      return [id, { parts: own, licences: tally(own) }];
    }),
  );
  return { parts, list, layers, starts: locked.starts };
}

/**
 * The tree below some parts. Every part shows what it needs only once, at the place nearest to the top;
 * elsewhere it is `again`.
 */
export function treeOf(parts, roots) {
  const top = roots.map((key) => ({ part: parts.get(key), children: [], again: false }));
  const seen = new Set(roots);
  const queue = [...top];
  while (queue.length > 0) {
    const node = queue.shift();
    for (const key of node.part.needs) {
      const again = seen.has(key);
      const child = { part: parts.get(key), children: [], again };
      node.children.push(child);
      seen.add(key);
      if (!again) queue.push(child);
    }
  }
  return top;
}

/** Where the tree of some packages begins: those none of the others needs, and one of every ring. */
export function topsOf(parts, list) {
  const keys = new Set(list.map((one) => one.key));
  const tops = list.filter((one) => !one.neededBy.some((key) => keys.has(key)));
  const seen = new Set();
  const walk = (key) => {
    if (seen.has(key) || !keys.has(key)) return;
    seen.add(key);
    for (const next of parts.get(key).needs) walk(next);
  };
  for (const { key } of tops) walk(key);
  for (const one of list) {
    if (seen.has(one.key)) continue;
    tops.push(one);
    walk(one.key);
  }
  return tops.map((one) => one.key);
}

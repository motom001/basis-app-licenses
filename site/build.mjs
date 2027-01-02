/**
 * Builds licenses.basis-app.de into dist: German at /, English at /en/, licence texts at /texts/, the software
 * list of every image at /sbom/.
 *
 *   node site/build.mjs [folder]
 *
 * Needs `npm ci`. Reads the published images, the lockfiles of their commits and the releases of this repository.
 * When one of them cannot be read it fails, and the page that is online stays.
 */
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { apps, BASE } from "./apps.mjs";
import { describe } from "./model.mjs";
import { pages } from "./pages.mjs";
import { PLATFORMS, readImage, readLock } from "./registry.mjs";
import { programsOf, releasesOf } from "./sources.mjs";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const from = (file) => fileURLToPath(import.meta.resolve(`@basis-app/${file}`));
const FILES = {
  "tokens.css": from("ui/tokens.css"),
  "web.css": from("ui/web.css"),
  "manual.css": from("tooling/website/manual.css"),
  "style.css": at("style.css"),
  "search.js": at("search.js"),
  "logo.svg": at("logo.svg"),
};

/** Browsers keep files for a while: a stamp of the content gives a changed one a new address. */
const stamps = Object.fromEntries(
  Object.entries(FILES).map(([name, path]) => [
    name,
    `${name}?v=${createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 8)}`,
  ]),
);

/** Everything the pages show, from outside. */
export async function collect() {
  const base = await readImage(BASE);
  const images = [];
  for (const app of apps) {
    const image = await readImage(app.image);
    images.push({ app, image, lock: await readLock(app.repository, image.commit) });
  }
  const repository = process.env.GITHUB_REPOSITORY ?? "motom001/basis-app-licenses";
  return {
    base,
    images,
    family: await readLock("motom001/basis-app"),
    releases: await releasesOf(repository, process.env.GH_TOKEN),
  };
}

export function build(folder, { base, images, family, releases, made = new Date() }) {
  const programs = programsOf(releases);
  if (programs.length === 0) throw new Error("No release holds a source: the page would be empty.");
  const ground = { image: base, ...describe({ sbom: base.sboms.amd64 }) };
  const shown = images.map(({ app, image, lock }) => ({
    app,
    image,
    ...describe({ sbom: image.sboms.amd64, lock, start: app.start, base: ground.list }),
  }));
  rmSync(folder, { recursive: true, force: true });
  for (const part of ["en", "sbom"]) mkdirSync(join(folder, part), { recursive: true });
  for (const [path, html] of pages({ ground, shown, family, programs, stamps, made }))
    writeFileSync(join(folder, path), html);
  for (const [name, path] of Object.entries(FILES)) copyFileSync(path, join(folder, name));
  cpSync(at("../texts"), join(folder, "texts"), { recursive: true });
  for (const [id, { sboms }] of [
    ["base", base],
    ...images.map(({ app, image }) => [app.id, image]),
  ])
    for (const platform of PLATFORMS)
      if (sboms[platform])
        writeFileSync(
          join(folder, "sbom", `${id}.${platform}.spdx.json`),
          `${JSON.stringify(sboms[platform])}\n`,
        );
  return { ground, shown };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.argv[2] ?? at("../dist"));
  const { ground, shown } = build(folder, await collect());
  const line = (name, { layers, list, image }) => {
    const counts = Object.entries(layers).map(([id, { parts }]) => `${id} ${parts.length}`);
    const links = list.filter((one) => one.layer !== "own" && one.neededBy.length > 0).length;
    const open = list.filter((one) => !["allowed", "beside"].includes(one.group));
    console.log(
      `${name}: ${counts.join(", ")}; ${links} needed by another; commit ${image.commit || "unknown"}; list ${image.scanned ? "made here" : "from the image"}`,
    );
    for (const one of open) console.log(`  not in the rule: ${one.key} (${one.licence || "none"})`);
  };
  line("Base", ground);
  for (const one of shown) line(one.app.name, one);
  console.log(`Pages written to ${folder}`);
}

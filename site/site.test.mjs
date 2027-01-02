import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { BASE_REASONS } from "@basis-app/licenses";
import { apps } from "./apps.mjs";
import { build } from "./build.mjs";
import { site } from "./frame.mjs";
import { describe, lockedOf, partsOf, treeOf } from "./model.mjs";
import { chip } from "./pages.mjs";
import { commitOf } from "./registry.mjs";
import { programsOf } from "./sources.mjs";
import { licences, modules, reasons, texts } from "./texts.mjs";

const release = (version, more = {}) => ({
  tag_name: `busybox-${version}`,
  html_url: `https://github.com/motom001/basis-app-licenses/releases/tag/busybox-${version}`,
  draft: false,
  body: `Source of **busybox ${version}** from Alpine Linux, as it is in images.\r\n\r\n- Packages: busybox, ssl_client\r\n- Licence, as Alpine names it: GPL-2.0-only\r\n`,
  assets: [{ size: 1000 }, { size: 2_500_000 }],
  ...more,
});

const part = (kind, name, version, licenseDeclared) => ({
  SPDXID: `SPDXRef-${name}`,
  name,
  versionInfo: version,
  licenseDeclared,
  externalRefs: [
    { referenceType: "purl", referenceLocator: `pkg:${kind}/${name}@${version}?arch=x86_64` },
  ],
});
const needs = (one, other) => ({
  spdxElementId: `SPDXRef-${other}`,
  relationshipType: "DEPENDENCY_OF",
  relatedSpdxElement: `SPDXRef-${one}`,
});
const GROUND = [
  part("apk", "busybox", "1.38.0-r13", "GPL-2.0-only"),
  part("apk", "musl", "1.2.6-r9", "MIT"),
  part("generic", "node", "26.4.0", "NOASSERTION"),
];
const sbom = (packages = [], relationships = []) => ({
  spdxVersion: "SPDX-2.3",
  packages: [...GROUND, { SPDXID: "SPDXRef-image", name: "image" }, ...packages],
  relationships: [needs("busybox", "musl"), ...relationships],
});
const LOCK = {
  packages: {
    "": {
      name: "app",
      version: "1.0.0",
      dependencies: { a: "1", react: "1" },
      devDependencies: { t: "1" },
    },
    "node_modules/a": { version: "1.0.0", license: "MIT", dependencies: { b: "2" } },
    "node_modules/a/node_modules/b": { version: "2.0.0", license: "ISC", dependencies: { a: "1" } },
    "node_modules/b": { version: "1.0.0", license: "ISC", dev: true },
    "node_modules/t": { version: "1.0.0", license: "MIT", dev: true },
    "node_modules/react": { version: "19.0.0", license: "MIT", optionalDependencies: { bin: "1" } },
    "node_modules/bin": { version: "1.0.0", license: "MIT", optional: true, os: ["win32"] },
  },
};

test("puts the versions of a program together, the newest first", () => {
  const [program, ...others] = programsOf([
    release("1.38.0-r9"),
    release("1.38.0-r13"),
    release("1.39.0-r0", { draft: true }),
    release("1.40.0-r0", { body: "Something else" }),
  ]);
  assert.equal(others.length, 0);
  assert.deepEqual(program.packages, ["busybox", "ssl_client"]);
  assert.deepEqual(
    program.versions.map((one) => one.version),
    ["1.38.0-r13", "1.38.0-r9"],
  );
});

test("reads packages, licences and needs from a software list", () => {
  const list = sbom([part("apk", "x", "1", "LicenseRef-1 AND MIT")]);
  list.hasExtractedLicensingInfos = [{ licenseId: "LicenseRef-1", name: "Own-1.0" }];
  const parts = partsOf(list);
  assert.deepEqual(
    parts.map((one) => `${one.name} ${one.licence}`),
    ["busybox GPL-2.0-only", "musl MIT", "node MIT", "x Own-1.0 AND MIT"],
  );
  assert.deepEqual(parts[0].needs, ["apk:musl@1.2.6-r9"]);
});

test("mends licences a list has torn into words, and leaves out what is no package", () => {
  const licences = partsOf({
    packages: [
      part("apk", "a", "1", "Domain AND Public"),
      part("apk", "b", "1", "0BSD AND AND AND GPL-2.0-or-later AND Public-Domain"),
      part("apk", "c", "1", "MIT AND (ISC OR Zlib)"),
      part("npm", "d/es6", "UNKNOWN", "NOASSERTION"),
      part("npm", "transport", "0.0.1", "NOASSERTION"),
    ],
  }).map((one) => one.licence);
  assert.deepEqual(licences, [
    "Public-Domain",
    "0BSD AND GPL-2.0-or-later AND Public-Domain",
    "MIT AND (ISC OR Zlib)",
  ]);
});

test("follows the lockfile the way Node.js looks for packages, without what is only for tests", () => {
  const { parts, starts } = lockedOf(LOCK);
  assert.deepEqual(starts, ["npm:app@1.0.0"]);
  assert.deepEqual(
    parts.map((one) => one.key),
    ["npm:app@1.0.0", "npm:a@1.0.0", "npm:react@19.0.0", "npm:b@2.0.0", "npm:bin@1.0.0"],
  );
});

test("sorts the parts of an app into layers", () => {
  const ground = describe({ sbom: sbom() });
  const { layers, parts } = describe({
    sbom: sbom([part("apk", "qpdf", "12", "Apache-2.0"), part("npm", "a", "1.0.0", "MIT")]),
    lock: LOCK,
    base: ground.list,
  });
  const names = (id) => layers[id].parts.map((one) => one.name);
  assert.deepEqual(names("own"), ["app"]);
  assert.deepEqual(names("system"), ["qpdf"]);
  assert.deepEqual(names("base"), ["busybox", "musl", "node"]);
  // "bin" is for another platform and not in the image.
  assert.deepEqual(names("packages"), ["a", "b", "react"]);
  assert.equal(parts.get("npm:a@1.0.0").where, "image");
  assert.equal(parts.get("npm:react@19.0.0").where, "page");
  assert.deepEqual(parts.get("npm:a@1.0.0").neededBy, ["npm:app@1.0.0", "npm:b@2.0.0"]);
});

test("a tree ends, also when two packages need each other", () => {
  const { parts, starts } = describe({ sbom: sbom(), lock: LOCK });
  const [app] = treeOf(parts, starts);
  const [b] = app.children[0].children;
  assert.equal(b.part.name, "b");
  assert.deepEqual(
    b.children.map(({ part: { name }, again }) => [name, again]),
    [["a", true]],
  );
});

test("finds the commit an image was built from", () => {
  const commit = "0a".repeat(20);
  assert.equal(commitOf({ metadata: { "vcs:revision": commit } }), commit);
  assert.equal(
    commitOf({ buildDefinition: { resolvedDependencies: [{ digest: { gitCommit: commit } }] } }),
    commit,
  );
  assert.equal(commitOf(undefined, { "org.opencontainers.image.revision": commit }), commit);
  assert.equal(commitOf({}), "");
});

test("says everything in German too, and every licence text is there", () => {
  assert.deepEqual(Object.keys(reasons).sort(), Object.keys(BASE_REASONS).sort());
  assert.deepEqual(Object.keys(texts.de), Object.keys(texts.en));
  for (const [id] of licences)
    assert.ok(existsSync(new URL(`../texts/${id}.txt`, import.meta.url)), id);
});

test("every link within the pages leads somewhere", () => {
  const folder = mkdtempSync(join(tmpdir(), "site-"));
  const image = {
    sboms: { amd64: sbom(), arm64: sbom() },
    commit: "",
    built: "2027-01-01T00:00:00Z",
  };
  const family = {
    packages: Object.fromEntries(
      Object.keys(modules).map((id) => [
        `packages/${id}`,
        { name: `@basis-app/${id}`, version: "1.0.0", license: "Apache-2.0" },
      ]),
    ),
  };
  const images = apps.map((app) => ({ app: { ...app, start: undefined }, image, lock: LOCK }));
  build(folder, {
    base: image,
    images,
    family,
    releases: [release("1.38.0-r13")],
    made: "2027-01-02T04:30:00Z",
  });
  const ids = (html) => new Set([...html.matchAll(/ id="([^"]+)"/gu)].map(([, id]) => id));
  for (const page of ["index", "base", "modules", "sources", "sbom", ...apps.map(({ id }) => id)])
    for (const path of [`${page}.html`, `en/${page}.html`]) {
      const html = readFileSync(join(folder, path), "utf8");
      assert.doesNotMatch(html, /undefined|\[object/u, path);
      assert.equal(ids(html).size, [...html.matchAll(/ id="/gu)].length, `${path}: an id twice`);
      for (const [, href] of html.matchAll(/ (?:href|src)="([^"]+)"/gu)) {
        if (/^(?:https|mailto):/u.test(href)) continue;
        const [file, id] = href.split("#");
        const target = join(folder, dirname(path), file.split("?")[0]);
        if (file) assert.ok(existsSync(target), `${path}: ${href}`);
        const there = file
          ? readFileSync(file.endsWith("/") ? join(target, "index.html") : target, "utf8")
          : html;
        if (id) assert.ok(ids(there).has(id), `${path}: ${href}`);
      }
    }
  // Each overview says when it was made, in the time of its readers.
  for (const page of ["index", "base", apps[0].id]) {
    assert.match(
      readFileSync(join(folder, `${page}.html`), "utf8"),
      /Stand: 2\. Januar 2027 um 05:30 Uhr/u,
    );
    assert.match(
      readFileSync(join(folder, `en/${page}.html`), "utf8"),
      /As of 2 January 2027 at 04:30 UTC/u,
    );
  }
  rmSync(folder, { recursive: true });
});

test("every kind of licence has its own colour, the same on each page", () => {
  const html = (licence) => chip(licence, texts.de);
  assert.match(html("Apache-2.0"), /chip--permissive/u);
  assert.match(html("MPL-2.0 AND MIT"), /chip--weak/u);
  assert.match(html("GPL-2.0-only"), /chip--strong.*Hartes Copyleft/u);
  assert.match(html("AGPL-3.0-only"), /chip--never/u);
  assert.match(html(""), /chip--none.*nicht angegeben/u);
  assert.match(html("SEE LICENSE IN X.md"), /chip--unknown/u);
  // Permissive, but not allowed inside our own code.
  assert.match(html("BSD-4-Clause"), /chip--weak/u);
});

test("takes the named licence when the other choice is only a file", () => {
  const sbom = { packages: [part("npm", "a", "1", "(MIT OR SEE LICENSE IN FREE.md)")] };
  const [one] = describe({ sbom }).list;
  assert.deepEqual([one.licence, one.group], ["MIT", "allowed"]);
});

test("the header is that of the family, in its order, and the language switch stays on the page", () => {
  const order = {
    de: ["Webseite", "Handbuch", "Vorführung", "Quellcode"],
    en: ["Website", "Manual", "Showcase", "Source code"],
  };
  const start = { de: "", en: "en/" };
  for (const lang of ["de", "en"]) {
    const header = site.header({ lang, path: start[lang], languages: start });
    const nav = header.slice(header.indexOf("<nav"), header.indexOf("</nav>"));
    assert.deepEqual(
      [...nav.matchAll(/>([^<>]+)<\/a>/gu)].map(([, text]) => text),
      order[lang],
    );
    assert.match(header, /ba-site-brand__part/u);
    // The logo leads to the start page of this site, "Website" to basis-app.de.
    assert.match(header, /class="ba-site-brand" href="\.\/"/u);
  }
});

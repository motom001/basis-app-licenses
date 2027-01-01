/**
 * Keeps the sources the images in images.json need: looks into every layer, collects recipe, patches and
 * original archives of what is not kept yet, and publishes each as a release named <origin>-<version>.
 *
 *   node scripts/keep.mjs [--publish]
 *
 * Without --publish it collects and checks everything, but releases nothing. Needs skopeo, git, tar and gh.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { filesOf, packagesOf, sourcesOf } from "./needed.mjs";

const publish = process.argv.includes("--publish");
const repository = process.env.GITHUB_REPOSITORY ?? "motom001/basis-app-licenses";
const work = mkdtempSync(join(tmpdir(), "keep-"));
const quiet = { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 };
const run = (command, args, options = {}) =>
  execFileSync(command, args, { ...quiet, ...options }).toString();
const problems = [];
const problem = (text) => {
  problems.push(text);
  console.log(`::warning::${text}`);
};

/** The package databases of every layer of an image, for both platforms the family publishes. */
function databases(image) {
  return ["amd64", "arm64"].flatMap((platform) => {
    const folder = join(work, "image");
    rmSync(folder, { recursive: true, force: true });
    try {
      run("skopeo", ["copy", "--override-arch", platform, `docker://${image}`, `dir:${folder}`]);
    } catch (error) {
      const why = String(error.stderr ?? error)
        .trim()
        .split("\n")
        .at(-1);
      problem(`${image} (${platform}) cannot be read: ${why}`);
      return [];
    }
    const { layers } = JSON.parse(readFileSync(join(folder, "manifest.json"), "utf8"));
    return layers.flatMap(({ digest }) => {
      const layer = join(folder, digest.replace("sha256:", ""));
      const files = run("tar", ["-tf", layer]).split("\n");
      const database = files.filter((file) =>
        /^(?:\.\/)?(?:usr\/)?lib\/apk\/db\/installed$/u.test(file),
      );
      return database.map((file) => run("tar", ["-xOf", layer, file]));
    });
  });
}

const aports = join(work, "aports");
/** The folder of a recipe as it was at the commit the package was built from. */
function recipeOf({ origin, commit }) {
  if (!/^[0-9a-f]{40}$/u.test(commit)) throw new Error("names no commit of its recipe");
  if (!existsSync(aports)) {
    run("git", ["init", "-q", aports]);
    run("git", ["-C", aports, "remote", "add", "origin", "https://github.com/alpinelinux/aports"]);
  }
  run("git", ["-C", aports, "fetch", "-q", "--depth=1", "--filter=blob:none", "origin", commit]);
  for (const part of ["main", "community", "testing"]) {
    const path = `${part}/${origin}`;
    if (!run("git", ["-C", aports, "ls-tree", commit, `${path}/APKBUILD`])) continue;
    run("git", ["-C", aports, "checkout", "-q", commit, "--", path]);
    return join(aports, path);
  }
  throw new Error("has no recipe at the commit it names");
}

/** An original archive, from the archive of Alpine; its sum is checked against the recipe. */
async function download({ name, sha512 }, folder, branches) {
  for (const branch of branches) {
    const answer = await fetch(`https://distfiles.alpinelinux.org/distfiles/${branch}/${name}`);
    if (!answer.ok) continue;
    const bytes = Buffer.from(await answer.arrayBuffer());
    if (createHash("sha512").update(bytes).digest("hex") !== sha512) continue;
    writeFileSync(join(folder, name), bytes);
    return;
  }
  throw new Error(`the archive ${name} was not found with the sum the recipe names`);
}

async function collect(source, branches) {
  const folder = join(work, "out", source.id);
  mkdirSync(folder, { recursive: true });
  const recipe = recipeOf(source);
  for (const file of filesOf(readFileSync(join(recipe, "APKBUILD"), "utf8"))) {
    // Patches and small files lie beside the recipe and go along with it.
    if (!existsSync(join(recipe, file.name))) await download(file, folder, branches);
  }
  run("tar", [
    "-czf",
    join(folder, `${source.id}.recipe.tar.gz`),
    "-C",
    join(recipe, ".."),
    source.origin,
  ]);
  const sums = readdirSync(folder).map((name) => {
    const sum = createHash("sha256")
      .update(readFileSync(join(folder, name)))
      .digest("hex");
    return `${sum}  ${name}\n`;
  });
  writeFileSync(join(folder, "SHA256SUMS"), sums.join(""));
  return folder;
}

const notes = (source) =>
  [
    `Source of **${source.origin} ${source.version}** from Alpine Linux, as it is in images of the basis-app family.`,
    "",
    `- Packages: ${source.packages.join(", ")}`,
    `- Licence, as Alpine names it: ${source.licences.join("; ")}`,
    `- Recipe and patches: \`${source.id}.recipe.tar.gz\`, from [aports](https://gitlab.alpinelinux.org/alpine/aports/-/tree/${source.commit}) at \`${source.commit}\``,
    "- The other archives are the originals the recipe names, unchanged.",
  ].join("\n");

function release(source, folder) {
  const file = join(work, "notes.md");
  writeFileSync(file, notes(source));
  const assets = readdirSync(folder).map((name) => join(folder, name));
  // A draft first: a release that can be seen always has all its files.
  run("gh", [
    "release",
    "create",
    source.id,
    "-R",
    repository,
    "--draft",
    "--title",
    source.id,
    "--notes-file",
    file,
    ...assets,
  ]);
  run("gh", ["release", "edit", source.id, "-R", repository, "--draft=false", "--latest=false"]);
}

const images = JSON.parse(readFileSync("images.json", "utf8"));
const found = new Map();
for (const image of images) {
  const list = databases(image).flatMap(packagesOf);
  found.set(image, sourcesOf(list));
  console.log(`${image}: ${found.get(image).length} sources`);
}
const needed = sourcesOf(
  [...found.values()]
    .flat()
    .flatMap((source) =>
      source.packages.map((name) => ({ ...source, name, licence: source.licences.join("; ") })),
    ),
);
const releases = run("gh", [
  "api",
  `repos/${repository}/releases?per_page=100`,
  "--paginate",
  "--jq",
  ".[] | [.tag_name, .draft] | @tsv",
]);
const kept = new Map(
  releases
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t"))
    .map(([tag, draft]) => [tag, draft === "true"]),
);

// The branch of Alpine a package was built in is not in the database, so the known ones are asked in turn.
const branches = ["edge", ...Array.from({ length: 10 }, (_, i) => `v3.${27 - i}`)];
let added = 0;
for (const source of needed) {
  if (kept.get(source.id) === false) continue;
  try {
    const folder = await collect(source, branches);
    if (publish) {
      // What an interrupted run left behind.
      if (kept.get(source.id))
        run("gh", ["release", "delete", source.id, "-R", repository, "--yes"]);
      release(source, folder);
    }
    added += 1;
    console.log(`${publish ? "Kept" : "Collected"}: ${source.id}`);
    rmSync(folder, { recursive: true, force: true });
  } catch (error) {
    const why =
      String(error.stderr ?? "")
        .trim()
        .split("\n")
        .at(-1) || error.message;
    problem(`${source.id}: ${why}`);
  }
}

const summary = [
  "### Sources for the images",
  "",
  `${needed.length} sources needed by ${images.length} images, ${added} ${publish ? "added" : "collected without publishing"}, ${problems.length} problems.`,
  "",
  "| Image | Sources |",
  "| - | - |",
  ...[...found].map(
    ([image, list]) => `| ${image} | ${list.map((one) => one.id).join(", ") || "none"} |`,
  ),
  "",
  ...problems.map((text) => `- ${text}`),
  "",
].join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
rmSync(work, { recursive: true, force: true });
// Red only when something is missing, so the person who looks after this repository gets a message.
process.exitCode = problems.length > 0 ? 1 : 0;

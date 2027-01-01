/** Reads what a published image says about itself: its software list (SBOM), date and commit. */

import { execFileSync } from "node:child_process";

const TYPES = [
  "application/vnd.oci.image.index.v1+json",
  "application/vnd.docker.distribution.manifest.list.v2+json",
  "application/vnd.oci.image.manifest.v1+json",
  "application/vnd.docker.distribution.manifest.v2+json",
].join(", ");

export const PLATFORMS = ["amd64", "arm64"];

async function json(url, headers) {
  const answer = await fetch(url, { headers });
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  return answer.json();
}

/** The commit an image was built from, out of its provenance (both forms BuildKit writes) or its labels. */
export function commitOf(provenance, labels = {}) {
  const text = JSON.stringify(provenance ?? {});
  return (
    /"(?:vcs:)?revision":"([0-9a-f]{40})"/u.exec(text)?.[1] ??
    /"(?:sha1|gitCommit)":"([0-9a-f]{40})"/u.exec(text)?.[1] ??
    labels["org.opencontainers.image.revision"] ??
    ""
  );
}

/** A software list made by Syft (https://github.com/anchore/syft), for an image that brings none. */
const scan = (image) =>
  JSON.parse(
    execFileSync(process.env.SYFT ?? "syft", ["scan", `registry:${image}`, "-o", "spdx-json"], {
      maxBuffer: 1 << 30,
      stdio: ["ignore", "pipe", "inherit"],
    }),
  );

export async function readImage(image) {
  const [, name, tag] = /^ghcr\.io\/([^:]+):(.+)$/u.exec(image);
  const { token } = await json(`https://ghcr.io/token?scope=repository:${name}:pull`);
  const get = (path) =>
    json(`https://ghcr.io/v2/${name}/${path}`, { authorization: `Bearer ${token}`, accept: TYPES });
  const { manifests } = await get(`manifests/${tag}`);
  const found = { sboms: {}, scanned: false, commit: "", built: "" };
  for (const platform of PLATFORMS) {
    const own = manifests.find((one) => one.platform?.architecture === platform);
    const beside = manifests.find(
      (one) => own && one.annotations?.["vnd.docker.reference.digest"] === own.digest,
    );
    if (!own) continue;
    const config = await get(`blobs/${(await get(`manifests/${own.digest}`)).config.digest}`);
    let provenance;
    const layers = beside ? (await get(`manifests/${beside.digest}`)).layers : [];
    for (const { digest, annotations } of layers) {
      const { predicate } = await get(`blobs/${digest}`);
      if (/spdx/u.test(annotations["in-toto.io/predicate-type"])) found.sboms[platform] = predicate;
      else provenance = predicate;
    }
    if (!found.sboms[platform]) {
      found.sboms[platform] = scan(`ghcr.io/${name}@${own.digest}`);
      found.scanned = true;
    }
    found.commit ||= commitOf(provenance, config.config?.Labels);
    found.built ||= config.created;
  }
  if (!found.sboms.amd64) throw new Error(`${image} is not there for amd64`);
  return found;
}

/** package-lock.json of the commit an image was built from; without a commit, of main. */
export const readLock = (repository, commit) =>
  json(`https://raw.githubusercontent.com/${repository}/${commit || "main"}/package-lock.json`);

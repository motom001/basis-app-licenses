# basis-app-licenses

**English** · [Deutsch](README.de.md)

[![Licence](https://img.shields.io/badge/Licence-Apache--2.0-blue)](LICENSE)
[![Support the project](https://img.shields.io/badge/Support-GitHub_Sponsors-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/motom001)

The source code of the free software that is in the images of the [basis-app](https://github.com/motom001/basis-app) family and whose licence asks for it.

Every app with its parts, licences and sources: **[licenses.basis-app.de](https://licenses.basis-app.de/en/)**. This page is the technical part.

## What is in it

- **[Releases](https://github.com/motom001/basis-app-licenses/releases):** one for each source and version, such as `busybox-1.38.0-r13`. It holds the original archive, the recipe Alpine Linux builds it with, the patches, and check sums.
- **[licenses.basis-app.de](https://licenses.basis-app.de/):** the page for it, made from `site/`. It shows every app layer by layer, which part needs which, the licences, the software list (SBOM) of each image, and these sources. The licence texts on it lie in `texts/`.
- **`images.json`:** the images that are looked into.
- **`scripts/`:** what looks into them and collects the sources.

## What it is for

The apps of the family are under Apache-2.0. Their images stand on Alpine Linux, and that brings programs under other licences, such as BusyBox under the GPL. Whoever passes such a program on has to offer its source too. Here it stays, also when the original place changes or goes away.

## When you need it

- **When you want the source** of a part in one of our images: look up its version in the app (Workbench, Versions) and open the release of that name.
- **When you pass on one of our images yourself:** then you have to offer these sources as well.
- **Not** for using an app. Nothing here has to be installed.

## How it works

Once a day a workflow reads the package database of Alpine in every layer of each image, for amd64 and arm64. What asks for its source (GPL, LGPL, MPL, EPL, CDDL) and is not here yet is collected, checked against the sums in the recipe, and published. When a source cannot be found, the run fails and says which.

- A release keeps its name and its files. It is deleted only when no image needs it any more, and only by a human.
- The sources are kept for Alpine packages. npm packages already bring their source or name where it is.

Which licences the family accepts, and why, is in [basis-app](https://github.com/motom001/basis-app/blob/main/docs/guides/licenses.md).

The page is made again after each daily run and after each change of `site/`. It reads the software list each published image carries, or makes one with Syft, and the `package-lock.json` of the commit the image was built from. Which images it shows stands in `site/apps.mjs`. `npm ci && npm run build` makes it in `dist/`.

## Licence

The scripts and texts of this repository are under [Apache-2.0](LICENSE). The archives in the releases are the work of others, each under its own licence; the release names it.

/**
 * The images the page shows, in the order of basis-app.de. Only public images and repositories.
 *   image   the one people get
 *   start   folders of package-lock.json the image is made from; without it the root and every workspace
 */
export const BASE = "ghcr.io/motom001/basis-app-node:26";

const app = (id, name, repository, image, more = {}) => ({
  id,
  name,
  repository: `motom001/${repository}`,
  image: `ghcr.io/motom001/${image}`,
  ...more,
});

export const apps = [
  app("ablago", "Ablago", "dms", "dms:latest"),
  app("ablago-komplett", "Ablago komplett", "dms", "dms-komplett:latest"),
  app("domuspagina", "DomusPagina", "domuspagina", "domuspagina:next"),
  app("domusarca", "DomusArca", "domusarca", "domusarca:next"),
  app("domusvigil", "DomusVigil", "domusvigil", "domusvigil:next"),
  app("custoshome", "CustosHome", "custoshome", "custoshome:next"),
  app("domusvox", "DomusVox", "domusvox", "domusvox:latest", {
    start: ["packages/hub", "packages/wall"],
  }),
];

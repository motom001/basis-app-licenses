/** Head, header and footer, the same as on basis-app.de: this page is a part of it. */
import { website } from "@basis-app/tooling/website";
import { links, texts } from "./texts.mjs";

const DEMO = { de: "Vorführung", en: "Showcase" };

export const site = website({
  app: { id: "basis-app-licenses", name: "basis-app" },
  address: "https://licenses.basis-app.de/",
  repository: links.repository,
  home: { de: "https://basis-app.de/", en: "https://basis-app.de/en/" },
  manual: { de: "https://basis-app.de/handbuch/", en: "https://basis-app.de/en/handbook/" },
  part: { de: texts.de.chip, en: texts.en.chip },
  navigation: (lang) => [{ id: "demo", href: "https://basis-app.de/showcase/", text: DEMO[lang] }],
  links: (lang) => [
    { href: links.apt, text: texts[lang].apt },
    { href: links.releases, text: texts[lang].releases },
  ],
});

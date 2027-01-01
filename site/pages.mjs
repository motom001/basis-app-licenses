/** Makes the HTML of every page. What is in it comes from model.mjs and sources.mjs, every word from texts.mjs. */
import { BASE_REASONS, groupOf, kindOf } from "@basis-app/licenses";
import { BASE } from "./apps.mjs";
import { LAYERS, lockedOf, topsOf, treeOf } from "./model.mjs";
import { PLATFORMS } from "./registry.mjs";
import { licences, links, modules, reasons, systemReasons, texts } from "./texts.mjs";

const SITE = "https://licenses.basis-app.de/";
const NAMES = { de: ["DE", "Deutsch"], en: ["EN", "English"] };

const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const each = (list, make) => list.map(make).join("\n");
const fileOf = (page) => (page === "index" ? "" : `${page}.html`);
const anchor = (text) => text.replace(/[^\w.@-]+/gu, "-");
/** From harmless to not at all; each has its colour and its sign, the same everywhere. */
const TONES = ["permissive", "weak", "strong", "never", "none", "unknown"];
/** The kind of a licence. The old BSD ones are permissive, but stand only beside an app: they go with the weak. */
const tone = (licence) => {
  const kind = kindOf(licence ?? "");
  return kind === "permissive" && groupOf(licence) !== "allowed" ? "weak" : kind;
};
const sign = (id) => `<i class="sign sign--${id}" aria-hidden="true"></i>`;
const quiet = (text) => `<p class="quiet">${escape(text)}</p>`;

const size = (bytes, lang) => {
  const [value, unit] = bytes < 1e6 ? [bytes / 1e3, "kB"] : [bytes / 1e6, "MB"];
  return `${value.toLocaleString(lang, { maximumFractionDigits: value < 10 ? 1 : 0 })} ${unit}`;
};

/** Header and footer around a page. */
function shell(lang, page, { title, description, main, script = false }, stamps) {
  const t = texts[lang];
  const root = lang === "de" ? "" : "../";
  const address = { de: `${SITE}${fileOf(page)}`, en: `${SITE}en/${fileOf(page)}` };
  const other = lang === "de" ? "en" : "de";
  const twin = (lang === "de" ? "en/" : "../") + fileOf(page);
  const language = Object.keys(NAMES).map((code) =>
    code === lang
      ? `<span aria-current="true">${NAMES[code][0]}</span>`
      : `<a href="${twin}" hreflang="${other}" lang="${other}" title="${NAMES[code][1]}">${NAMES[code][0]}</a>`,
  );
  const nav = Object.entries(t.nav).map(
    ([id, label]) =>
      `<a href="${fileOf(id) || "./"}"${id === page ? ' aria-current="page"' : ""}>${escape(label)}</a>`,
  );
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="https://basis-app.de/social/basis-app-licenses-${lang}.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${address[lang]}">
<link rel="alternate" hreflang="de" href="${address.de}">
<link rel="alternate" hreflang="en" href="${address.en}">
<link rel="alternate" hreflang="x-default" href="${address.en}">
<link rel="icon" href="${root}${stamps["logo.svg"]}" type="image/svg+xml">
<link rel="stylesheet" href="${root}${stamps["tokens.css"]}">
<link rel="stylesheet" href="${root}${stamps["web.css"]}">
<link rel="stylesheet" href="${root}${stamps["style.css"]}">${script ? `\n<script type="module" src="${root}${stamps["search.js"]}"></script>` : ""}
</head>
<body class="ba-site">
<a class="ba-site-skip" href="#content">${escape(t.skip)}</a>
<header class="ba-site-header"><div class="ba-site-wrap ba-site-header__bar">
  <a class="ba-site-brand" href="./"><img src="${root}${stamps["logo.svg"]}" alt="" width="32" height="32">${escape(t.brand)}</a>
  <nav class="ba-site-nav" aria-label="${escape(t.navLabel)}">${nav.join("")}<a href="${links.family[lang]}">basis-app.de</a></nav>
  <div class="ba-site-header__end"><div class="ba-site-language" role="group" aria-label="${escape(t.language)}">${language.join("")}</div></div>
</div></header>
<main id="content">
${main}
</main>
<footer class="ba-site-footer"><div class="ba-site-wrap">
  <div><p class="ba-site-brand">basis-app</p><p class="footer__note">${escape(t.belongs[0])}<a class="footer__family" href="${links.family[lang]}">${escape(t.belongs[1])}</a>${escape(t.belongs[2])}</p><p class="footer__note">${escape(t.footNote)}</p></div>
  <div><h2>${escape(t.footFamily)}</h2><ul>
    <li><a href="${links.family[lang]}">${escape(t.site)}</a></li>
    <li><a href="${links.apt}">${escape(t.apt)}</a></li>
    <li><a href="${links.releases}">${escape(t.releases)}</a></li>
    <li><a href="${links.repository}">${escape(t.repository)}</a></li>
    <li><a href="${links.support}">${escape(t.support)}</a></li>
    <li><a href="${links.notice[lang]}">${escape(t.notice)}</a></li>
    <li><a href="${links.privacy[lang]}">${escape(t.privacy)}</a></li>
  </ul></div>
</div></footer>
</body>
</html>
`;
}

let band = 0;
/** A part of a page; every second one stands on a surface of its own. */
const section = (id, heading, lead, body, level = 2) => {
  band = level === 1 ? 0 : band + 1;
  return `<section class="ba-site-band${band % 2 ? " ba-site-band--surface" : ""}"${id ? ` id="${id}"` : ""}><div class="ba-site-wrap ba-site-stack">
  <h${level} class="${level === 1 ? "ba-site-title" : "ba-site-h2"}">${escape(heading)}</h${level}>
  ${lead ? `<p class="ba-site-lead">${escape(lead)}</p>` : ""}
  ${body}
</div></section>`;
};

/** How much of a layer stands under which kind of licence. */
function bar(names) {
  const sums = Object.fromEntries(TONES.map((id) => [id, 0]));
  for (const { licence, count } of names) sums[tone(licence)] += count;
  const parts = Object.entries(sums).filter(([, count]) => count > 0);
  return `<span class="bar" aria-hidden="true">${parts.map(([id, count]) => `<i class="tone-${id}" style="flex-grow: ${count}"></i>`).join("")}</span>`;
}

/** What the colours mean: the usual three, and of the others those that are there. */
function legend(names, t) {
  const there = new Set(["permissive", "weak", "strong", ...names.map(({ licence }) => tone(licence))]);
  const shown = TONES.filter((id) => there.has(id));
  return `<ul class="legend">${each(shown, (id) => `<li><span class="key tone-${id}">${sign(id)}</span>${escape(t.kinds[id].name)}: ${escape(t.kinds[id].short)}</li>`)}<li><a href="./#rule">${escape(t.legendLink)}</a></li></ul>`;
}

/** The name of a licence, without brackets around the whole of it. */
const nameOf = (licence, t) => licence?.replace(/^\(([^()]*)\)$/u, "$1") || t.noLicence;

/** The number first and set apart, or "Apache-2.0 2" reads like a version. */
const chips = (names, t) =>
  `<ul class="chips">${each(names, ({ licence, count }) => `<li>${chip(licence, t, `${count} ×`)}</li>`)}</ul>`;

/** A licence, with the colour and the sign of its kind in front. */
export function chip(licence, t, count = "") {
  const id = tone(licence);
  const { name, short } = t.kinds[id];
  return `<span class="chip chip--${id}" title="${escape(`${name}: ${short}`)}"><b>${sign(id)}${escape(count)}</b><span>${escape(nameOf(licence, t))}</span></span>`;
}

const licenceOf = (part, t) =>
  chip(part.licence, t);

/** The houses of the family as piles of layers, all on the same ground. */
function street({ shown, ground }, t) {
  const above = LAYERS.filter((id) => id !== "base");
  const pile = ({ app, layers }) => `<li class="pile">
    <h3><a href="${app.id}.html">${escape(app.name)}</a></h3>
    <ul>${each(above, (id) => {
      const { parts, licences: names } = layers[id];
      if (parts.length === 0) return `<li class="layer layer--${id} layer--empty"></li>`;
      const count = id === "own" ? "" : `<b>${parts.length}</b> `;
      return `<li class="layer layer--${id}"><span>${count}${escape(t.layers[id][0])}</span>${bar(names)}</li>`;
    })}</ul>
  </li>`;
  const { parts, licences: names } = ground.layers.base;
  return `<div class="street"><ul class="piles">${each(shown, pile)}</ul>
  <a class="layer layer--base" href="base.html"><span><b>${parts.length}</b> ${escape(t.layers.base[0])}: ${escape(t.layers.base[1])}</span>${bar(names)}</a></div>
  ${legend([...names, ...shown.flatMap(({ layers }) => LAYERS.flatMap((id) => layers[id].licences))], t)}`;
}

/** The layers of one image, each with its licences. */
const pileOf = (layers, t) =>
  `<ol class="tower">${each(
    LAYERS.filter((id) => layers[id].parts.length > 0),
    (id) => `<li class="layer layer--${id}">
    <div><h3>${escape(t.layers[id][0])}</h3><p>${escape(t.layers[id][1])}</p></div>
    <p class="tower__count">${escape(t.parts(layers[id].parts.length))}</p>
    ${chips(layers[id].licences, t)}
  </li>`,
  )}</ol>
  ${legend(LAYERS.flatMap((id) => layers[id].licences), t)}`;

/** What is said about a part besides who needs it. */
function reasonOf(part, lang) {
  if (part.kind === "apk" && BASE_REASONS[part.name])
    return lang === "de" ? reasons[part.name] : BASE_REASONS[part.name].reason;
  if (part.kind === "apk") return systemReasons[part.name]?.[lang] ?? "";
  if (part.name.startsWith("@basis-app/"))
    return modules[part.name.replace("@basis-app/", "")]?.[lang] ?? "";
  return "";
}

const label = (part) =>
  `${escape(part.name)}${part.version ? ` <span class="version">${escape(part.version)}</span>` : ""}`;

function branch(node, lang, prefix, open = false) {
  const t = texts[lang];
  const { part, children, again } = node;
  const id = `${prefix}-${anchor(part.key)}`;
  const reason = again ? "" : reasonOf(part, lang);
  const line = `<span class="node">${label(part)} ${licenceOf(part, t)}${reason ? `<span class="quiet">${escape(reason)}</span>` : ""}</span>`;
  if (again)
    return `<li>${label(part)}${part.needs.length > 0 ? ` <a class="quiet" href="#${id}">${escape(t.again)}</a>` : ` ${licenceOf(part, t)}`}</li>`;
  if (children.length === 0) return `<li id="${id}">${line}</li>`;
  return `<li id="${id}"><details${open ? " open" : ""}><summary>${line}<span class="count">${children.length}</span></summary><ul>${each(children, (child) => branch(child, lang, prefix))}</ul></details></li>`;
}

const tree = (parts, roots, lang, prefix, open = false) =>
  `<ul class="tree">${each(treeOf(parts, roots), (node) => branch(node, lang, prefix, open))}</ul>`;

const search = (text) =>
  `<form class="search" role="search" data-search hidden><label for="search">${escape(text)}</label><input id="search" type="search" autocomplete="off" spellcheck="false"></form>`;
const nothing = (text) => `<p role="status"><span data-none hidden>${escape(text)}</span></p>`;

/** Every part with its licence and who needs it. */
function table({ parts, list }, lang) {
  const t = texts[lang];
  const row = (part) => {
    const needed = part.neededBy.map((key) => parts.get(key).name);
    const words = [part.name, part.version, part.licence, t.kinds[tone(part.licence)].name, t.layers[part.layer][0]].join(" ");
    const why = [...new Set(needed)].join(", ");
    const reason = reasonOf(part, lang);
    return `<tr data-words="${escape(words.toLowerCase())}">
  <th scope="row">${label(part)}</th>
  <td>${licenceOf(part, t)}</td>
  <td data-label="${escape(t.layer)}">${escape(t.layers[part.layer][0])}${part.where === "page" ? `<span class="quiet">, ${escape(t.inPage)}</span>` : ""}</td>
  <td data-label="${escape(t.neededBy)}">${escape(why || (part.layer === "own" ? "" : t.direct))}${reason ? `<span class="quiet reason">${escape(reason)}</span>` : ""}</td>
</tr>`;
  };
  return `${search(t.search)}
  <table class="parts${list.every(({ layer }) => layer === "base") ? " parts--one" : ""}"><thead><tr><th scope="col">${escape(t.part)}</th><th scope="col">${escape(t.licence)}</th><th scope="col">${escape(t.layer)}</th><th scope="col">${escape(t.neededBy)}</th></tr></thead>
  <tbody>${each(list, row)}</tbody></table>
  ${nothing(t.noParts)}`;
}

const downloads = (id, { sboms }, lang) => {
  const root = lang === "de" ? "" : "../";
  return PLATFORMS.filter((platform) => sboms[platform]).map(
    (platform) => `${root}sbom/${id}.${platform}.spdx.json`,
  );
};

const dayOf = (date, lang) =>
  new Date(date).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });

/** When the pages were made, in the time people read it in. */
const asOf = (made, lang, id = "#origin") => {
  const t = texts[lang];
  const when = new Date(made).toLocaleString(lang === "de" ? "de-DE" : "en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: lang === "de" ? "Europe/Berlin" : "UTC",
  });
  return `<p class="quiet as-of">${escape(t.asOf(when))} <a href="${id}">${escape(t.originLink)}</a></p>`;
};

const codeOf = (repository, commit) =>
  `<a href="https://github.com/${escape(repository)}${commit ? `/tree/${escape(commit)}` : ""}">${escape(repository)}${commit ? ` @ ${escape(commit.slice(0, 7))}` : ""}</a>`;

/** Where the numbers come from: the steps, and the image and the code behind each app. */
function origin({ shown, ground }, lang) {
  const t = texts[lang];
  const rows = [
    { name: t.layers.base[0], source: BASE, repository: "motom001/basis-app", image: ground.image },
    ...shown.map(({ app, image }) => ({
      name: app.name,
      source: app.image,
      repository: app.repository,
      image,
    })),
  ];
  return `<ol class="steps">${each(t.originSteps, ([name, text]) => `<li><h3 class="ba-site-h3">${escape(name)}</h3><p>${escape(text)}</p></li>`)}</ol>
  <h3 class="ba-site-h3">${escape(t.originData)}</h3>
  <ul class="rows">${each(
    rows,
    ({ name, source, repository, image }) => `<li><div><h4>${escape(name)}</h4>${quiet(`${t.built} ${dayOf(image.built, lang)}`)}</div>
  <div class="origin"><code>${escape(source)}</code><span>${codeOf(repository, image.commit)}</span><span class="quiet">${escape(image.scanned ? t.madeHere : t.fromImage)}</span></div></li>`,
  )}</ul>
  ${quiet(t.originNote)}
  <p><a href="${links.runs}">${escape(t.runs)}</a> · <a href="${links.repository}/tree/main/site">${escape(t.program)}</a></p>`;
}

function facts({ id, image, source, repository }, lang) {
  const t = texts[lang];
  return `<dl class="facts">
    <div><dt>${escape(t.image)}</dt><dd><code>${escape(source)}</code></dd></div>
    <div><dt>${escape(t.built)}</dt><dd>${escape(dayOf(image.built, lang))}</dd></div>
    <div><dt>${escape(t.code)}</dt><dd>${codeOf(repository, image.commit)}</dd></div>
  </dl>
  ${image.commit || id === "base" ? "" : quiet(t.unsure)}
  <div class="ba-site-buttons">${each(downloads(id, image, lang), (href, index) => `<a class="ba-site-button${index ? "" : " ba-site-button--primary"}" href="${href}" download>${escape(t.download)} (${href.split(".").at(-3)})</a>`)}</div>
  ${quiet([image.scanned ? t.scannedNote : t.downloadNote, id === "base" ? "" : t.pageNote].join(" ").trim())}
  <p><a href="sbom.html">${escape(t.howto)}</a></p>`;
}

function appPage(one, lang, made) {
  const t = texts[lang];
  const { app, image, parts, layers, starts } = one;
  const inTree = new Set();
  const walk = (key) => {
    if (inTree.has(key)) return;
    inTree.add(key);
    for (const next of parts.get(key).needs) walk(next);
  };
  for (const key of starts) walk(key);
  // In the image, but not from this lockfile: another program the app brings along.
  const beside = [...layers.modules.parts, ...layers.packages.parts].filter(
    (part) => !inTree.has(part.key),
  );
  const roots = [
    ...starts.filter((key) => parts.get(key).needs.length > 0),
    ...topsOf(parts, beside),
  ];
  return {
    title: `${app.name}: ${t.title}`,
    description: t.appLead(app.name),
    script: true,
    main: [
      section(
        "",
        app.name,
        t.appLead(app.name),
        facts({ id: app.id, image, source: app.image, repository: app.repository }, lang),
        1,
      ),
      section(
        "layers",
        t.inside(app.name),
        "",
        `${pileOf(layers, t)}${asOf(made, lang, "./#origin")}<p><a href="base.html">${escape(t.baseLink)}</a></p>`,
      ),
      section(
        "tree",
        t.treeHeading,
        t.treeLead,
        `<h3 class="ba-site-h3">${escape(t.treeApp)}</h3>${tree(parts, roots, lang, "t", true)}${
          layers.system.parts.length > 0
            ? `<h3 class="ba-site-h3">${escape(t.treeSystem)}</h3>${tree(parts, topsOf(parts, layers.system.parts), lang, "s")}`
            : ""
        }`,
      ),
      section("parts", t.listHeading, "", table(one, lang)),
    ].join("\n"),
  };
}

function basePage({ image, parts, list, layers }, lang, made) {
  const t = texts[lang];
  return {
    title: `${t.baseHeading}: ${t.title}`,
    description: t.baseLead,
    script: true,
    main: [
      section(
        "",
        t.baseHeading,
        t.baseLead,
        facts({ id: "base", image, source: BASE, repository: "motom001/basis-app" }, lang),
        1,
      ),
      section("layers", t.treeBase, "", pileOf(layers, t) + asOf(made, lang, "./#origin")),
      section("tree", t.treeHeading, t.treeLead, tree(parts, topsOf(parts, list), lang, "t")),
      section("parts", t.listHeading, "", table({ parts, list }, lang)),
    ].join("\n"),
  };
}

function modulesPage({ family, shown }, lang) {
  const t = texts[lang];
  const folders = Object.keys(family.packages).filter((path) => /^packages\/[^/]+$/u.test(path));
  const { parts: locked } = lockedOf(family, folders, { peers: true });
  const parts = new Map(
    locked.map((one) => {
      const licence = one.licence || (one.own ? "Apache-2.0" : "");
      return [one.key, { ...one, licence, group: groupOf(licence) }];
    }),
  );
  // In the order of the texts; one that has no text yet comes last.
  const ids = [
    ...new Set([...Object.keys(modules), ...folders.map((path) => path.replace("packages/", ""))]),
  ].filter((id) => folders.includes(`packages/${id}`));
  const one = (id) => {
    const part = [...parts.values()].find(({ name }) => name === `@basis-app/${id}`);
    const users = shown.filter(({ list }) => list.some(({ name }) => name === part.name));
    const names = users.map(({ app }) => `<a href="${app.id}.html">${escape(app.name)}</a>`);
    return `<li id="${id}">
  <div><h3>${escape(part.name)}</h3><p>${escape(modules[id]?.[lang] ?? "")}</p>
  <p class="quiet">${escape(t.usedBy)}: ${names.join(", ") || escape(t.usedByNone)}</p></div>
  ${part.needs.length > 0 ? tree(parts, part.needs, lang, id) : quiet(t.needsNothing)}
</li>`;
  };
  return {
    title: `${t.modulesHeading}: ${t.title}`,
    description: t.modulesLead,
    main: section(
      "",
      t.modulesHeading,
      t.modulesLead,
      `<ul class="rows">${each(ids, one)}</ul>${legend([...parts.values()], t)}`,
      1,
    ),
  };
}

function sourcesPage({ programs }, lang) {
  const t = texts[lang];
  const count = programs.reduce((sum, { versions }) => sum + versions.length, 0);
  const program = ({ origin, packages, licences: names, versions }) => {
    const words = [origin, ...packages, ...names, ...versions.map((one) => one.version)].join(" ");
    return `<li id="${escape(anchor(origin))}" data-words="${escape(words.toLowerCase())}">
  <div><h3>${escape(origin)}</h3>${quiet(names.join("; "))}${quiet(`${t.packages}: ${packages.join(", ")}`)}</div>
  <ul class="versions">${each(
    versions,
    (one) =>
      `<li><a href="${escape(one.url)}"><span class="unseen">${escape(origin)} </span>${escape(one.version)}</a><span class="quiet">${escape(t.files(one.files, size(one.bytes, lang)))}</span></li>`,
  )}</ul>
</li>`;
  };
  return {
    title: `${t.sourcesHeading}: ${t.title}`,
    description: t.sourcesLead,
    script: true,
    main: section(
      "",
      t.sourcesHeading,
      t.sourcesLead,
      `${search(t.search)}${quiet(t.count(count, programs.length))}
  <ul class="rows">${each(programs, program)}</ul>${nothing(t.none)}${quiet(t.daily)}`,
      1,
    ),
  };
}

function sbomPage({ shown, ground }, lang) {
  const t = texts[lang];
  const example = shown.find(({ app }) => app.id === "custoshome") ?? shown[0];
  const filled = (command) =>
    command.replaceAll("{image}", example.app.image).replaceAll("{id}", example.app.id);
  const files = [
    { id: "base", name: t.layers.base[0], image: ground.image },
    ...shown.map(({ app, image }) => ({ id: app.id, name: app.name, image })),
  ];
  return {
    title: `${t.sbomHeading}: ${t.title}`,
    description: t.sbomLead,
    main: [
      section(
        "",
        t.sbomHeading,
        t.sbomLead,
        `<ul class="rows rows--narrow">${each(
          files,
          ({ id, name, image }) =>
            `<li><h2 class="ba-site-h3">${escape(name)}</h2><p class="files">${downloads(
              id,
              image,
              lang,
            )
              .map((href) => `<a href="${href}" download>${href.split("/").at(-1)}</a>`)
              .join("")}</p></li>`,
        )}</ul>${quiet(t.formatNote)}`,
        1,
      ),
      section(
        "howto",
        t.howto,
        "",
        `<ol class="steps">${each(t.sbomSteps, ([name, text, command], index) => `<li><h3 class="ba-site-h3">${escape(name)}</h3><p>${escape(text)}</p><pre tabindex="0" role="region" aria-label="${escape(name)}" id="command-${index + 1}"><code>${escape(filled(command))}</code></pre></li>`)}</ol>`,
      ),
      section("limits", t.sbomLimitsHeading, "", `<p class="prose">${escape(t.sbomLimits)}</p>`),
    ].join("\n"),
  };
}

function startPage(data, lang) {
  const t = texts[lang];
  const root = lang === "de" ? "" : "../";
  return {
    title: t.title,
    description: t.description,
    main: [
      section(
        "",
        t.heading,
        t.lead,
        `<dl class="answers">${each(t.answers, ([question, answer]) => `<div><dt>${escape(question)}</dt><dd>${escape(answer)}</dd></div>`)}</dl>`,
        1,
      ),
      section("apps", t.layersHeading, t.layersLead, street(data, t) + asOf(data.made, lang)),

      section(
        "rule",
        t.ruleHeading,
        t.ruleLead,
        `<ul class="rows rule">${each(TONES, (id) => {
          const { name, list, asks, rule } = t.kinds[id];
          return `<li><div><h3><span class="key tone-${id}">${sign(id)}</span>${escape(name)}</h3>${quiet(list)}</div><div><p><strong>${escape(rule)}</strong></p><p>${escape(asks)}</p></div></li>`;
        })}</ul>
  <h3 class="ba-site-h3">${escape(t.whyHeading)}</h3>
  <dl class="why">${each(t.whyRule, ([what, because]) => `<div><dt>${escape(what)}</dt><dd>${escape(because)}</dd></div>`)}</dl>
  ${quiet(t.ruleNote)}<p><a href="${links.guide[lang]}">${escape(t.guide)}</a></p>`,
      ),
      section("origin", t.originHeading, t.originLead, origin(data, lang)),
      section(
        "texts",
        t.textsHeading,
        t.textsLead,
        `<ul class="texts">${each(licences, ([id, name, note]) => `<li><a href="${root}texts/${id}.txt" hreflang="en">${escape(name)}</a>${note ? ` <span class="quiet">(${escape(note[lang])})</span>` : ""}</li>`)}</ul>
  <p>${escape(t.missing)} <a href="mailto:${t.mail}">${escape(t.write)}</a></p>`,
      ),
    ].join("\n"),
  };
}

/** Every page as [path, HTML]. */
export function pages(data) {
  const make = {
    index: (lang) => startPage(data, lang),
    base: (lang) => basePage(data.ground, lang, data.made),
    modules: (lang) => modulesPage(data, lang),
    sources: (lang) => sourcesPage(data, lang),
    sbom: (lang) => sbomPage(data, lang),
    ...Object.fromEntries(data.shown.map((one) => [one.app.id, (lang) => appPage(one, lang, data.made)])),
  };
  return Object.entries(make).flatMap(([id, page]) =>
    ["de", "en"].map((lang) => [
      `${lang === "de" ? "" : "en/"}${id}.html`,
      shell(lang, id, page(lang), data.stamps),
    ]),
  );
}

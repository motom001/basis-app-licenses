/** Every word of the pages, German and English. */

const github = "https://github.com/motom001/";
export const links = {
  apt: "https://apt.basis-app.de/",
  releases: `${github}basis-app-licenses/releases`,
  repository: `${github}basis-app-licenses`,
  runs: `${github}basis-app-licenses/actions/workflows/keep.yml`,
  support: "https://github.com/sponsors/motom001",
  guide: {
    de: "https://basis-app.de/handbuch/licenses.html",
    en: "https://basis-app.de/en/handbook/licenses.html",
  },
  family: { de: "https://basis-app.de/", en: "https://basis-app.de/en/" },
  notice: {
    de: "https://basis-app.de/impressum.html",
    en: "https://basis-app.de/en/legal-notice.html",
  },
  privacy: {
    de: "https://basis-app.de/datenschutz.html",
    en: "https://basis-app.de/en/privacy.html",
  },
};

/** The licence texts kept in texts/, by file name. */
export const licences = [
  ["Apache-2.0", "Apache License 2.0", { de: "unser eigener Code", en: "our own code" }],
  ["GPL-2.0", "GNU General Public License 2"],
  ["GPL-3.0", "GNU General Public License 3"],
  ["LGPL-2.1", "GNU Lesser General Public License 2.1"],
  ["LGPL-3.0", "GNU Lesser General Public License 3"],
  ["GCC-exception-3.1", "GCC Runtime Library Exception 3.1"],
  ["MPL-2.0", "Mozilla Public License 2.0"],
];

const PROGRAM = "Ein eigenes Programm neben der App; nichts davon steckt in unserem Code.";
const GCC =
  "Node.js braucht sie. Die GCC Runtime Library Exception erlaubt Programmen unter anderen Lizenzen, sie zu nutzen.";

/** The reasons of BASE_REASONS (@basis-app/licenses) in German; a test finds one that is missing. */
export const reasons = {
  "alpine-baselayout": `Ordner und Grunddateien von Alpine. ${PROGRAM}`,
  "alpine-baselayout-data": `Grundeinstellungen von Alpine, etwa Benutzer und Gruppen. ${PROGRAM}`,
  "apk-tools": `Die Paketverwaltung von Alpine, bringt Sicherheitsupdates ins Image. ${PROGRAM}`,
  busybox: `Shell und kleine Werkzeuge, für die Zustandsprüfung und den Blick in einen Container. ${PROGRAM}`,
  "busybox-binsh": `Macht BusyBox zur Shell /bin/sh. ${PROGRAM}`,
  "ca-certificates-bundle": "Zertifikate für sichere Verbindungen, unverändert weitergegeben.",
  libapk: `Teil der Paketverwaltung von Alpine. ${PROGRAM}`,
  libatomic: GCC,
  libgcc: GCC,
  "libstdc++": GCC,
  "musl-utils": `Kleine Werkzeuge der C-Bibliothek, die Alpine braucht. ${PROGRAM}`,
  scanelf: `Liest Programmdateien, musl-utils braucht es. ${PROGRAM}`,
  ssl_client: `Damit öffnet das wget von BusyBox sichere Adressen. ${PROGRAM}`,
};

/** What an app adds to the base on purpose. The rest comes along with these, as the tree shows. */
export const systemReasons = {
  "poppler-utils": {
    de: "Liest Text aus PDF-Dateien und macht Bilder aus ihren Seiten.",
    en: "Reads the text of PDF files and makes pictures of their pages.",
  },
  qpdf: { de: "Repariert und zerlegt PDF-Dateien.", en: "Repairs and splits PDF files." },
  fontconfig: {
    de: "Findet die Schrift, die ein PDF braucht.",
    en: "Finds the font a PDF needs.",
  },
  "font-liberation": {
    de: "Ersatz für verbreitete Schriften, die in einem PDF fehlen.",
    en: "Stands in for common fonts a PDF does not bring.",
  },
  "font-dejavu": {
    de: "Schrift mit vielen Zeichen, wenn sonst keine passt.",
    en: "A font with many characters, for when no other fits.",
  },
  tini: {
    de: "Startet die App und räumt beendete Hilfsprogramme weg.",
    en: "Starts the app and clears away helpers that have ended.",
  },
  setpriv: {
    de: "Nimmt Hilfsprogrammen Rechte, die sie nicht brauchen.",
    en: "Takes rights from helpers that do not need them.",
  },
  "su-exec": {
    de: "Wechselt beim Start zum Benutzer ohne besondere Rechte.",
    en: "Changes to the user without special rights at the start.",
  },
};

/** The packages of basis-app. A test finds one that is missing. */
export const modules = {
  ui: {
    de: "Farben, Bedienelemente und der Rahmen mit drei Spalten.",
    en: "Colours, controls and the frame with three columns.",
  },
  workbench: {
    de: "Der Ort, an dem eine App betrieben wird.",
    en: "The place where an app is run.",
  },
  server: {
    de: "Konten, Anmeldung, Sicherung und der Anschluss für KI-Assistenten.",
    en: "Accounts, sign-in, backup and the connection for AI assistants.",
  },
  packages: {
    de: "Installiert Erweiterungen aus signierten Katalogen.",
    en: "Installs additions from signed catalogues.",
  },
  rules: {
    de: "Entscheidet anhand von Regeln, wer was darf.",
    en: "Decides by rules who may do what.",
  },
  postgres: {
    de: "Verbindung zu einer PostgreSQL-Datenbank.",
    en: "Connection to a PostgreSQL database.",
  },
  licenses: {
    de: "Die Lizenzregel und die Hinweise auf fremden Code.",
    en: "The licence rule and the notices about the work of others.",
  },
  tooling: {
    de: "Prüfregeln für den Code. Steckt in keinem Image.",
    en: "Checks for the code. It is in no image.",
  },
  create: {
    de: "Legt eine neue App an. Steckt in keinem Image.",
    en: "Starts a new app. It is in no image.",
  },
};

export const texts = {
  de: {
    title: "Lizenzen und Quellcode der Basis-App-Familie",
    description:
      "Welche freie Software in den Apps der Basis-App-Familie steckt, unter welchen Lizenzen, und ihr Quellcode zum Herunterladen.",
    heading: "Lizenzen und Quellcode",
    lead: "In den Apps der Basis-App-Familie steckt auch freie Software von anderen. Hier steht, was es ist, unter welcher Lizenz, und hier liegt ihr Quellcode.",
    brand: "Lizenzen",
    skip: "Zum Inhalt",
    language: "Sprache",
    nav: {
      index: "Übersicht",
      base: "Grundlage",
      modules: "Module",
      sources: "Quellcode",
      sbom: "Stücklisten",
    },
    navLabel: "Seiten",
    answers: [
      [
        "Darf ich die Apps nutzen?",
        "Ja, zu Hause und in der Firma. Unser eigener Code steht unter Apache-2.0. Auch die Teile unter GPL darfst du ohne Weiteres benutzen.",
      ],
      [
        "Darf ich ein Image weitergeben?",
        "Ja. Dann gelten die Pflichten der Lizenzen auch für dich: Gib die Lizenztexte mit und biete den Quellcode der GPL-Teile an. Beides findest du hier.",
      ],
      [
        "Wo ist der Quellcode?",
        "Der Code unserer Apps liegt auf GitHub. Den Quellcode der Teile von Alpine Linux, deren Lizenz ihn verlangt, findest du unter „Quellcode“.",
      ],
    ],
    layersHeading: "Jede App, Schicht für Schicht",
    layersLead:
      "Unten liegt immer Node.js auf Alpine Linux. Darüber kommen die Module der Basis-App, Pakete von anderen und ganz oben ihr eigener Code. Wähle eine App, um alles darin zu sehen.",
    asOf: (when) => `Stand: ${when} Uhr. Die Übersicht erneuert sich jeden Tag von selbst.`,
    originLink: "So entsteht sie",
    originHeading: "So entsteht diese Übersicht",
    originLead:
      "Ein Programm auf GitHub baut sie jeden Tag neu, ohne dass jemand etwas einträgt. Es sieht in die Images, die du auch selbst herunterlädst.",
    originSteps: [
      [
        "Image ansehen",
        "Das Programm holt zu jeder App die Stückliste ihres veröffentlichten Images. Darin stehen alle installierten Teile mit Version und Lizenz. Bringt ein Image keine mit, erstellt Syft sie aus dem Image.",
      ],
      [
        "Code dazunehmen",
        "Was in die Webseite einer App eingebaut ist, fehlt in der Stückliste. Es kommt aus der Paketliste (package-lock.json) genau des Standes, aus dem das Image gebaut wurde; ist er nicht zu erkennen, aus dem neuesten. Daraus stammt auch, welches Paket welches andere braucht.",
      ],
      [
        "Einordnen",
        "Jede Lizenz wird mit der Regel der Familie verglichen. Daher kommen die Farben. Die Angaben zur Lizenz stammen von den Herstellern der Teile; wofür ein Teil gebraucht wird, haben wir dazugeschrieben.",
      ],
      [
        "Veröffentlichen",
        "Lässt sich etwas nicht lesen, bleibt die bisherige Seite stehen. Dann ist das Datum unter der Übersicht älter als einen Tag.",
      ],
    ],
    originData: "Woraus dieser Stand entstanden ist",
    originNote: "Gezählt sind die Teile der Images für amd64. Die Stücklisten gibt es auch für arm64.",
    fromImage: "Stückliste aus dem Image",
    madeHere: "Stückliste mit Syft erstellt",
    runs: "Protokoll der täglichen Läufe",
    program: "Das Programm dahinter",
    layers: {
      own: ["Eigener Code", "Was wir für diese App schreiben"],
      packages: ["Pakete anderer", "JavaScript-Pakete von npm"],
      modules: ["Module der Basis-App", "Was alle Apps gemeinsam nutzen"],
      system: ["Zusätzliche Programme", "Was nur diese App aus Alpine Linux hinzunimmt"],
      base: ["Grundlage", "Node.js auf Alpine Linux, in jedem Image"],
    },
    parts: (number) => (number === 1 ? "1 Teil" : `${number} Teile`),
    groups: {
      allowed: "Erlaubt, auch in unserem Code",
      beside: "Nur als eigenes Programm daneben (GPL und ähnliche)",
      other: "Lizenz nicht in unserer Liste oder nicht angegeben",
    },
    noLicence: "nicht angegeben",
    appLead: (name) => `Was in ${name} steckt, unter welcher Lizenz, und wofür es gebraucht wird.`,
    inside: (name) => `Die Schichten von ${name}`,
    image: "Image",
    built: "Gebaut am",
    code: "Code",
    unsure: "Der genaue Stand des Codes war nicht zu erkennen, daher zeigt der Baum den neuesten.",
    download: "Stückliste herunterladen",
    downloadNote: "Format SPDX 2.3 (JSON), wie sie beim Bauen des Images entstanden ist.",
    scannedNote:
      "Format SPDX 2.3 (JSON). Dieses Image bringt keine eigene Stückliste mit, daher haben wir sie mit Syft aus dem fertigen Image erstellt.",
    formatNote: "Format SPDX 2.3 (JSON), je eine für amd64 und arm64.",
    pageNote:
      "Was in die Webseite der App eingebaut ist, fehlt in der Stückliste. Unten ist es mit aufgeführt.",
    howto: "Stückliste selbst erstellen oder prüfen",
    treeHeading: "Wer braucht was?",
    treeLead:
      "Öffne einen Eintrag, um zu sehen, was er mitbringt. So erkennst du, warum ein Teil dabei ist. Jeder Teil lässt sich nur einmal aufklappen; an anderen Stellen führt ein Link dorthin.",
    treeApp: "App, Module und Pakete",
    treeSystem: "Zusätzliche Programme",
    treeBase: "Alpine Linux und Node.js",
    again: "siehe dort",
    listHeading: "Alle Teile",
    layer: "Schicht",
    neededBy: "Gebraucht von",
    direct: "direkt dabei",
    inPage: "in die Webseite eingebaut",
    noParts: "Kein Teil passt zu dieser Suche.",
    baseLink: "Die Grundlage im Einzelnen",
    modulesHeading: "Module der Basis-App",
    modulesLead:
      "Aus diesen Modulen entstehen die Apps. Hier siehst du, was jedes Modul selbst braucht und welche App es nutzt.",
    usedBy: "Genutzt von",
    usedByNone: "keiner App in ihrem Image",
    needsNothing: "Braucht nichts weiter.",
    sbomHeading: "Stücklisten (SBOM)",
    sbomLead:
      "Eine Stückliste nennt alles, was in einem Image steckt: Name, Version und Lizenz. Lade sie für eine App herunter, oder erstelle und prüfe selbst eine.",
    sbomSteps: [
      [
        "Aus dem Image holen",
        "Die meisten unserer Images bringen ihre Stückliste mit. Docker zeigt sie, ohne das Image herunterzuladen. Für einen Raspberry Pi nimm linux/arm64.",
        `docker buildx imagetools inspect {image} --format '{{ json (index .SBOM "linux/amd64").SPDX }}' > {id}.spdx.json`,
      ],
      [
        "Selbst erstellen",
        "Syft sieht in ein beliebiges Image und schreibt auf, was es findet, unabhängig von uns. So kannst du unsere Liste vergleichen.",
        "docker run --rm anchore/syft {image} -o spdx-json > eigene.spdx.json",
      ],
      [
        "Lizenzen ansehen",
        "Das Programm jq macht daraus eine Liste mit Name, Version und Lizenz.",
        "jq -r '.packages[] | [.name, .versionInfo, .licenseDeclared] | @tsv' {id}.spdx.json",
      ],
      [
        "Auf bekannte Lücken prüfen",
        "Trivy vergleicht die Stückliste mit den Datenbanken bekannter Sicherheitslücken.",
        'docker run --rm -v "$PWD:/liste" aquasec/trivy sbom /liste/{id}.spdx.json',
      ],
      [
        "Für eigenen Code",
        "In einem Projekt mit package-lock.json erstellt npm die Stückliste. So entstehen auch die Listen zu unseren Modulen.",
        "npm sbom --sbom-format spdx --omit dev > projekt.spdx.json",
      ],
    ],
    sbomLimitsHeading: "Was eine Stückliste nicht zeigt",
    sbomLimits:
      "Ein Scanner findet installierte Pakete. Was beim Bauen in die Webseite einer App eingefügt wurde, etwa React, erkennt er nicht mehr. Diese Seite ergänzt es aus der Paketliste des Codes. Schriften, Bilder und einzelne übernommene Dateien stehen in den Hinweisen der App selbst.",
    sourcesHeading: "Quellcode zum Herunterladen",
    sourcesLead:
      "Suche den Namen und die Version aus der App: Werkbank, Versionen. Jeder Eintrag enthält die Originalarchive, das Rezept von Alpine Linux mit den Patches und Prüfsummen.",
    search: "Name, Paket oder Lizenz",
    count: (sources, names) => `${sources} Quellen von ${names} Programmen und Bibliotheken`,
    none: "Dazu liegt hier nichts. Vielleicht verlangt die Lizenz den Quellcode nicht, oder der Teil ist ein npm-Paket: Das bringt seinen Quellcode mit oder nennt, wo er liegt.",
    packages: "Pakete",
    licence: "Lizenz",
    version: "Version",
    files: (number, size) => `${number} Dateien, ${size}`,
    daily:
      "Einmal am Tag wird in jedes veröffentlichte Image gesehen, für amd64 und arm64. Was dazukommt, steht danach hier.",
    baseHeading: "Was in jedem Image steckt, und warum",
    baseLead:
      "Unter jeder App liegt Node.js auf Alpine Linux. Hier siehst du das Image, das wir dafür prüfen und freigeben. Noch nicht jede App ist darauf umgezogen; einzelne Versionen können dort abweichen.",
    part: "Teil",
    why: "Warum es dabei ist",
    ruleHeading: "Die Regel der Familie",
    ruleLead:
      "Entscheidend ist, wo eine Lizenz steht: in unserem eigenen Code oder als eigenes Programm daneben.",
    rule: [
      [
        "Erlaubt",
        "Apache-2.0, MIT, BSD, ISC, Zlib und ähnliche",
        "Überall, auch in unserem eigenen Code. Die Hinweise gehen mit.",
      ],
      [
        "Nur daneben",
        "GPL, LGPL, MPL, EPL, CDDL",
        "Als eigenes Programm oder Bibliothek des Systems in einem Image, mit Begründung.",
      ],
      [
        "Nie",
        "AGPL, SSPL, BUSL, Elastic, Commons Clause, CC mit NC oder ND",
        "Gar nicht in dem, was wir weitergeben.",
      ],
    ],
    ruleNote: "Das ist eine Festlegung des Projekts, keine Rechtsberatung.",
    guide: "Die ganze Regel im Handbuch",
    textsHeading: "Lizenztexte",
    textsLead: "Im vollen Wortlaut. Verbindlich ist das englische Original.",
    missing: "Fehlt hier etwas oder stimmt etwas nicht?",
    write: "Schreib uns",
    mail: "kontakt@basis-app.de",
    belongs: ["Diese Seite gehört zur ", "Basis-App-Familie", "."],
    footFamily: "Basis-App",
    site: "Webseite der Familie",
    apt: "Pakete für Debian",
    releases: "Alle Quellen auf GitHub",
    repository: "Diese Seite auf GitHub",
    support: "Projekt unterstützen",
    notice: "Impressum",
    privacy: "Datenschutz",
    footNote:
      "Die Archive sind Werke anderer, jedes unter seiner eigenen Lizenz. Texte und Skripte dieser Seite: Apache-2.0.",
  },
  en: {
    title: "Licences and source code of the basis-app family",
    description:
      "Which free software is in the apps of the basis-app family, under which licences, and its source code to download.",
    heading: "Licences and source code",
    lead: "The apps of the basis-app family also hold free software by others. This page says what it is and under which licence, and keeps its source code.",
    brand: "Licences",
    skip: "Skip to content",
    language: "Language",
    nav: {
      index: "Overview",
      base: "Base",
      modules: "Modules",
      sources: "Source code",
      sbom: "Software lists",
    },
    navLabel: "Pages",
    answers: [
      [
        "May I use the apps?",
        "Yes, at home and in a company. Our own code is under Apache-2.0. You may simply use the parts under the GPL too.",
      ],
      [
        "May I pass an image on?",
        "Yes. The duties of the licences then hold for you as well: pass the licence texts on and offer the source code of the GPL parts. You find both here.",
      ],
      [
        "Where is the source code?",
        'The code of our apps is on GitHub. The source of the parts of Alpine Linux whose licence asks for it is on the page "Source code".',
      ],
    ],
    layersHeading: "Every app, layer by layer",
    layersLead:
      "At the bottom there is always Node.js on Alpine Linux. Above it come the modules of basis-app, packages by others, and its own code on top. Choose an app to see everything in it.",
    asOf: (when) => `As of ${when} UTC. The overview renews itself every day.`,
    originLink: "How it is made",
    originHeading: "How this overview is made",
    originLead:
      "A program on GitHub builds it anew every day, without anybody typing anything in. It looks into the same images you download.",
    originSteps: [
      [
        "Look into the image",
        "For each app the program reads the software list of its published image. It names every installed part with version and licence. When an image brings none, Syft makes it from the image.",
      ],
      [
        "Add the code",
        "What is built into the web page of an app is missing from the software list. It comes from the package list (package-lock.json) of exactly the state the image was built from, or of the newest when that cannot be told. That list also says which package needs which.",
      ],
      [
        "Sort",
        "Every licence is compared with the rule of the family. That gives the colours. The licences are those the makers of the parts state; what a part is needed for is written by us.",
      ],
      [
        "Publish",
        "When something cannot be read, the page stays as it was. Then the date below the overview is more than a day old.",
      ],
    ],
    originData: "What this state was made from",
    originNote: "Counted are the parts of the images for amd64. The software lists are there for arm64 too.",
    fromImage: "Software list from the image",
    madeHere: "Software list made with Syft",
    runs: "Log of the daily runs",
    program: "The program behind it",
    layers: {
      own: ["Own code", "What we write for this app"],
      packages: ["Packages by others", "JavaScript packages from npm"],
      modules: ["Modules of basis-app", "What all apps share"],
      system: ["Further programs", "What only this app adds from Alpine Linux"],
      base: ["Base", "Node.js on Alpine Linux, in every image"],
    },
    parts: (number) => (number === 1 ? "1 part" : `${number} parts`),
    groups: {
      allowed: "Allowed, also inside our code",
      beside: "Only as a program of its own beside it (GPL and similar)",
      other: "Licence not in our list, or not named",
    },
    noLicence: "not named",
    appLead: (name) => `What is in ${name}, under which licence, and what it is needed for.`,
    inside: (name) => `The layers of ${name}`,
    image: "Image",
    built: "Built on",
    code: "Code",
    unsure: "The exact state of the code could not be told, so the tree shows the newest.",
    download: "Download the software list",
    downloadNote: "Format SPDX 2.3 (JSON), as made when the image was built.",
    scannedNote:
      "Format SPDX 2.3 (JSON). This image brings no software list of its own, so we made this one with Syft from the finished image.",
    formatNote: "Format SPDX 2.3 (JSON), one each for amd64 and arm64.",
    pageNote:
      "What is built into the web page of the app is missing from the software list. Below it is included.",
    howto: "Make or check a software list yourself",
    treeHeading: "What needs what?",
    treeLead:
      "Open an entry to see what it brings along. This shows why a part is there. Each part opens in one place only; elsewhere a link leads there.",
    treeApp: "App, modules and packages",
    treeSystem: "Further programs",
    treeBase: "Alpine Linux and Node.js",
    again: "see there",
    listHeading: "All parts",
    layer: "Layer",
    neededBy: "Needed by",
    direct: "there on its own",
    inPage: "built into the web page",
    noParts: "No part fits this search.",
    baseLink: "The base in detail",
    modulesHeading: "Modules of basis-app",
    modulesLead:
      "The apps are made from these modules. Here you see what each module needs itself and which app uses it.",
    usedBy: "Used by",
    usedByNone: "no app in its image",
    needsNothing: "Needs nothing else.",
    sbomHeading: "Software lists (SBOM)",
    sbomLead:
      "A software list names everything in an image: name, version and licence. Download the one of an app, or make and check one yourself.",
    sbomSteps: [
      [
        "Take it from the image",
        "Most of our images bring their software list. Docker shows it without downloading the image. For a Raspberry Pi take linux/arm64.",
        `docker buildx imagetools inspect {image} --format '{{ json (index .SBOM "linux/amd64").SPDX }}' > {id}.spdx.json`,
      ],
      [
        "Make your own",
        "Syft looks into any image and writes down what it finds, independent of us. So you can compare our list.",
        "docker run --rm anchore/syft {image} -o spdx-json > own.spdx.json",
      ],
      [
        "Look at the licences",
        "The program jq turns it into a list of name, version and licence.",
        "jq -r '.packages[] | [.name, .versionInfo, .licenseDeclared] | @tsv' {id}.spdx.json",
      ],
      [
        "Check for known holes",
        "Trivy compares the software list with the databases of known security holes.",
        'docker run --rm -v "$PWD:/list" aquasec/trivy sbom /list/{id}.spdx.json',
      ],
      [
        "For your own code",
        "In a project with a package-lock.json, npm makes the software list. The lists of our modules are made this way too.",
        "npm sbom --sbom-format spdx --omit dev > project.spdx.json",
      ],
    ],
    sbomLimitsHeading: "What a software list does not show",
    sbomLimits:
      "A scanner finds installed packages. What a build has put into the web page of an app, such as React, it no longer recognises. This site adds it from the package list of the code. Fonts, pictures and single files taken over are in the notices of the app itself.",
    sourcesHeading: "Source code to download",
    sourcesLead:
      "Look for the name and version the app shows: Workbench, Versions. Each entry holds the original archives, the recipe of Alpine Linux with its patches, and check sums.",
    search: "Name, package or licence",
    count: (sources, names) => `${sources} sources of ${names} programs and libraries`,
    none: "Nothing is kept for this. Perhaps its licence does not ask for the source, or the part is an npm package: those bring their source or name where it is.",
    packages: "Packages",
    licence: "Licence",
    version: "Version",
    files: (number, size) => `${number} files, ${size}`,
    daily:
      "Once a day every published image is looked into, for amd64 and arm64. Whatever is new then stands here.",
    baseHeading: "What is in every image, and why",
    baseLead:
      "Below every app is Node.js on Alpine Linux. Here you see the image we check and release for it. Not every app has moved to it yet, so single versions can differ there.",
    part: "Part",
    why: "Why it is there",
    ruleHeading: "The rule of the family",
    ruleLead:
      "What decides is where a licence stands: inside our own code, or as a program of its own beside it.",
    rule: [
      [
        "Allowed",
        "Apache-2.0, MIT, BSD, ISC, Zlib and similar",
        "Everywhere, also inside our own code. The notices go along.",
      ],
      [
        "Only beside",
        "GPL, LGPL, MPL, EPL, CDDL",
        "As a program of its own or a system library in an image, with a reason.",
      ],
      [
        "Never",
        "AGPL, SSPL, BUSL, Elastic, Commons Clause, CC with NC or ND",
        "Not at all in what we pass on.",
      ],
    ],
    ruleNote: "This is a decision of the project, not legal advice.",
    guide: "The whole rule in the handbook",
    textsHeading: "Licence texts",
    textsLead: "In full.",
    missing: "Is something missing or wrong?",
    write: "Write to us",
    mail: "contact@basis-app.de",
    belongs: ["This site belongs to the ", "basis-app family", "."],
    footFamily: "basis-app",
    site: "Website of the family",
    apt: "Packages for Debian",
    releases: "All sources on GitHub",
    repository: "This page on GitHub",
    support: "Support the project",
    notice: "Legal notice",
    privacy: "Privacy policy",
    footNote:
      "The archives are the work of others, each under its own licence. Texts and scripts of this page: Apache-2.0.",
  },
};

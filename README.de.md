# basis-app-licenses

[English](README.md) · **Deutsch**

[![Lizenz](https://img.shields.io/badge/Lizenz-Apache--2.0-blue)](LICENSE)
[![Projekt unterstützen](https://img.shields.io/badge/Unterst%C3%BCtzen-GitHub_Sponsors-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/motom001)

Der Quellcode der freien Software, die in den Images der [Basis-App](https://github.com/motom001/basis-app)-Familie steckt und deren Lizenz das verlangt.

Jede App mit ihren Teilen, Lizenzen und Quellen: **[licenses.basis-app.de](https://licenses.basis-app.de/)**. Hier ist der technische Teil.

## Was steckt drin?

- **[Releases](https://github.com/motom001/basis-app-licenses/releases):** eines für jede Quelle und Version, etwa `busybox-1.38.0-r13`. Darin liegen das Originalarchiv, das Rezept, nach dem Alpine Linux es baut, die Patches und Prüfsummen.
- **[licenses.basis-app.de](https://licenses.basis-app.de/):** die Webseite dazu, sie entsteht aus `site/`. Sie zeigt jede App Schicht für Schicht, welcher Teil welchen braucht, die Lizenzen, die Stückliste (SBOM) jedes Images und diese Quellen. Die Lizenztexte darauf liegen in `texts/`.
- **`images.json`:** die Images, in die hineingesehen wird.
- **`scripts/`:** was hineinsieht und die Quellen einsammelt.

## Wofür ist es?

Die Apps der Familie stehen unter Apache-2.0. Ihre Images bauen auf Alpine Linux auf, und das bringt Programme unter anderen Lizenzen mit, etwa BusyBox unter der GPL. Wer so ein Programm weitergibt, muss auch seinen Quellcode anbieten. Hier bleibt er, auch wenn sich die ursprüngliche Stelle ändert oder verschwindet.

## Wann brauchst du es?

- **Wenn du den Quellcode** eines Teils aus einem unserer Images willst: Sieh in der App nach seiner Version (Werkbank, Versionen) und öffne das Release mit diesem Namen.
- **Wenn du eines unserer Images selbst weitergibst:** Dann musst du diese Quellen ebenfalls anbieten.
- **Nicht,** um eine App zu benutzen. Von hier muss nichts installiert werden.

## So funktioniert es

Einmal am Tag liest ein Workflow die Paketliste von Alpine in jeder Schicht jedes Images, für amd64 und arm64. Was seinen Quellcode verlangt (GPL, LGPL, MPL, EPL, CDDL) und noch nicht hier liegt, wird eingesammelt, gegen die Prüfsummen im Rezept geprüft und veröffentlicht. Ist eine Quelle nicht zu finden, schlägt der Lauf fehl und nennt sie.

- Ein Release behält seinen Namen und seine Dateien. Gelöscht wird es erst, wenn kein Image es mehr braucht, und nur von einem Menschen.
- Vorgehalten werden die Quellen der Alpine-Pakete. npm-Pakete bringen ihren Quellcode schon mit oder nennen, wo er liegt.

Welche Lizenzen die Familie annimmt und warum, steht in der [Basis-App](https://github.com/motom001/basis-app/blob/main/docs/guides/licenses.de.md).

Die Webseite entsteht nach jedem täglichen Lauf und nach jeder Änderung an `site/` neu. Sie liest die Stückliste, die ein veröffentlichtes Image mitbringt, oder erstellt sie mit Syft, und die `package-lock.json` des Commits, aus dem es gebaut wurde. Welche Images sie zeigt, steht in `site/apps.mjs`. `npm ci && npm run build` erstellt sie in `dist/`.

## Lizenz

Skripte und Texte dieses Repositorys stehen unter [Apache-2.0](LICENSE). Die Archive in den Releases sind Werke anderer, jedes unter seiner eigenen Lizenz; das Release nennt sie.

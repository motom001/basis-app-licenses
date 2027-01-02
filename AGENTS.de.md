# Arbeitsregeln für basis-app-licenses

[English](AGENTS.md) · **Deutsch**

Hier gelten die [Regeln der Familie](https://github.com/motom001/basis-app/blob/main/AGENTS.de.md): Sprache, Commits und Pull Requests, persönliche Daten, CI. Diese Datei ergänzt nur, was hier besonders ist.

- **Was es ist:** der Ort, an dem die Quellen bleiben, nach denen die Lizenzen in unseren Images verlangen. Die Regel, die Gründe und die Prüfung liegen in basis-app (`packages/licenses`).
- **Releases sind dauerhaft.** Images und Texte nennen sie beim Namen. Nie eines umbenennen oder seine Dateien austauschen; gelöscht wird nur, wenn Thomas es sagt.
- **Nur öffentliche Images** kommen in `images.json` und `site/apps.mjs`.
- **Die Seite** licenses.basis-app.de entsteht aus `site/`, jedes Wort auf Deutsch und Englisch (`site/texts.mjs`). Kopf und Fuß kommen aus `@basis-app/tooling` (`site/frame.mjs`).
- **Issues** liegen in basis-app.
- **Keine eigene Version:** Jedes Release heißt nach der Quelle, die darin liegt.
- **Vor einem Pull Request prüfen:** `npm run check`. Der ganze Lauf braucht skopeo und passiert im Workflow „Keep“.

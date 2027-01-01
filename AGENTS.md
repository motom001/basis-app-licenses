# Working rules for basis-app-licenses

The [rules of the family](https://github.com/motom001/basis-app/blob/main/AGENTS.md) hold here: language, commits and pull requests, personal data, CI. This file adds only what is special to this repository.

- **What it is:** the place where the sources stay that the licences in our images ask for. The rule, the reasons and the check are in basis-app (`packages/licenses`).
- **Releases are permanent.** Images and texts refer to them by name. Never rename one or exchange its files; delete one only when Thomas says so.
- **Only public images** go into `images.json`.
- **Issues** are kept in basis-app.
- **No version of its own:** each release is named after the source it holds.
- **Check before a pull request:** `node --test scripts/*.test.mjs`. The full run needs skopeo and happens in the workflow "Keep".

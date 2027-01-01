import assert from "node:assert/strict";
import { test } from "node:test";
import { filesOf, packagesOf, sourcesOf } from "./needed.mjs";

const DATABASE = `P:busybox
V:1.38.0-r13
L:GPL-2.0-only
o:busybox
c:aaa

P:ssl_client
V:1.38.0-r13
L:GPL-2.0-only
o:busybox
c:aaa

P:zlib
V:1.3-r0
L:Zlib
o:zlib
c:bbb

P:libgcc
V:15.2.0-r9
L:GPL-2.0-or-later AND LGPL-2.1-or-later
o:gcc
c:ccc
`;

test("takes only what asks for the source, once for each origin and version", () => {
  const older = DATABASE.replaceAll("r13", "r9");
  const sources = sourcesOf([...packagesOf(older), ...packagesOf(DATABASE)]);
  assert.deepEqual(
    sources.map((one) => one.id),
    ["busybox-1.38.0-r13", "busybox-1.38.0-r9", "gcc-15.2.0-r9"],
  );
  assert.deepEqual(sources[0].packages, ["busybox", "ssl_client"]);
  assert.equal(sources[2].commit, "ccc");
});

test("reads the files of a recipe", () => {
  const sum = "0a".repeat(64);
  const recipe = `pkgname=x\nsha512sums="\n${sum}  x-1.0.tar.xz\n${sum}  fix.patch\n"\n`;
  assert.deepEqual(
    filesOf(recipe).map((file) => file.name),
    ["x-1.0.tar.xz", "fix.patch"],
  );
  assert.deepEqual(filesOf("pkgname=meta\n"), []);
});

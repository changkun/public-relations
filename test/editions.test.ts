// Both editions are one site: every page's address is `url` followed by its path, so an
// edition that adds its own folder to `url` names addresses that do not exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const field = (edition: string, name: string) =>
  readFileSync(new URL(`../${edition}/book.yml`, import.meta.url), "utf8").match(new RegExp(`^${name}: (.+)$`, "m"))?.[1];

for (const name of ["url"]) {
  test(`both editions name the same ${name}`, () => {
    assert.ok(field("zh", name));
    assert.equal(field("en", name), field("zh", name));
  });
}

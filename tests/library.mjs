import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import words from "../dist/words.js";
const read = (name) => fs.readFileSync("dist/" + name, "utf8");
const data = vm.runInNewContext(read("buttons.js") + "\nBUTTONS");
const assets = vm.runInNewContext(
  read("sw.js").split("const scope =")[0] + "\nfiles",
  { self: { registration: { scope: "https://example.test/" } } },
);
assert.equal(Object.keys(words).length, 48);
assert.equal(Object.keys(data).length, 39);
assert.equal(new Set(assets).size, assets.length);
for (const file of assets) assert(fs.existsSync("dist/" + file), file);
for (const [k, row] of Object.entries(words)) {
  assert.equal(row.length, 6);
  assert(row.every((x) => typeof x === "string" && x.trim()));
  assert(assets.includes("voice/" + k + ".mp3"), k);
  if (row[3] === "observed") assert(data[k], k);
}
for (const [k, [id, n, count]] of Object.entries(data)) {
  assert(words[k] && id && n > 0 && n <= 88 && count >= 0, k);
}
assert.deepEqual([...data.water], ["WATER", 56, 4863]);
assert.deepEqual([...data.bed], ["GO TO BED", 19, 759]);
console.log(
  "Board, 39 study crosswalks and " +
    assets.length +
    " offline assets verified.",
);

import { JSDOM } from "jsdom";
import fs from "node:fs";
import assert from "node:assert/strict";
const env = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
  url: "https://example.com/dogchat/",
  runScripts: "outside-only",
});
const w = env.window;
const doc = w.document;
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.HTMLElement.prototype.scrollIntoView = () => {};
w.HTMLCanvasElement.prototype.getContext = () => ({
  clearRect() {},
  beginPath() {},
  moveTo() {},
  lineTo() {},
  stroke() {},
});
const actions = [];
w.Sound = {
  boot() {},
  stop() {},
  cancel() {},
  play: async (data, vol, cb) => {
    actions.push(data);
    cb?.();
  },
  engine: () => "test",
  capture: async (duration, tick, cb) => {
    tick(0, [0]);
    cb({
      pcm: new Float32Array(900),
      features: { bands: [1, 0, 0, 0, 0, 0], duration: 0.05, bursts: 1 },
    });
  },
  distance: () => 0,
};
w.eval(
  ["dist/study.js", "dist/app.js"]
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n"),
);
await new Promise((r) => setTimeout(r, 20));
const click = (a) => {
  const i = doc.querySelector('[data-act="' + a + '"]');
  assert(i, "control " + a);
  i.click();
};
const el = (id) => doc.getElementById(id);
const text = () => el("workspace").textContent;
const go = async (page) => {
  w.location.hash = page;
  await new Promise((r) => setTimeout(r, 20));
};
click("say:play");
assert.equal(actions[0], "voice/play.mp3");
assert(el("log").disabled);
click("reply:none");
el("note").value = "<img src=x>";
click("log");
await go("journal");
assert(text().includes("No change"));
assert(text().includes("1 / 1"));
assert(!el("workspace").querySelector("img"));
await go("choice");
click("choose:outside:1");
click("close");
assert(doc.querySelector('[data-act="choose:play:0"]'));
await go("talk");
click("record:play");
click("begin");
click("use");
assert(text().includes("My voice"));
click("say:play");
assert.equal(actions.at(-1).length, 900);
click("close");
click("dogs");
el("person").value = "Luna";
el("newdog").requestSubmit();
assert(!text().includes("My voice"));
await go("journal");
assert(!text().includes("No change"));
await go("listen");
click("captureDog");
click("saveClip");
click("captureDog");
assert(el("extra").textContent.includes("Closest saved clip"));
click("answer");
await new Promise((r) => setTimeout(r, 25));
assert(text().includes("Soundboard"));
click("science");
assert(el("bars").textContent.includes("20 / 46"));
el("mode").value = "Speak";
el("mode").onchange();
assert(el("bars").textContent.includes("13 / 25"));
click("close");
click("language");
assert.equal(doc.documentElement.dir, "rtl");
assert(text().includes("לשחק"));
click("say:outside");
assert.equal(actions.at(-1), "voice/outside.mp3");
click("close");
env.window.close();
console.log(
  "UI tests passed for replies, escaping, choice, profile isolation, voice, matching, Hebrew and research filters.",
);

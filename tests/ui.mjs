import { JSDOM } from "jsdom";
import fs from "node:fs";
import assert from "node:assert/strict";
const env = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
  url: "https://example.com/dogchat/",
  runScripts: "outside-only",
});
const w = env.window;
const doc = w.document;
w.scrollTo = () => {};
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
  [
    "dist/study.js",
    "dist/words.js",
    "dist/buttons.js",
    "dist/board.js",
    "dist/app.js",
  ]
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
click("log");
el("note").value = "<img src=x>";
click("saveWord");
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
assert(el("toast").textContent.includes("Storage unavailable"));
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
el("context").value = "outside";
click("answer");
assert(el("sheet").textContent.includes("Outside"));
click("close");
await go("talk");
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
assert(el("playing").textContent.includes("אמרו"));
click("close");
// No English playback when Hebrew speech is unavailable.
const baseline = actions.length;
click("library");
assert.equal(doc.querySelectorAll(".wordRow").length, 48);
el("lookup").value = "walk";
el("lookup").dispatchEvent(new w.Event("input"));
assert.equal(doc.querySelectorAll(".wordRow").length, 1);
click("pin:walk");
click("detail:walk");
assert(el("sheet").textContent.includes("5,475"));
click("close");
click("say:walk");
assert.equal(actions.length, baseline);
click("close");
const localVoice = { lang: "he-IL", localService: true };
w.SpeechSynthesisUtterance = class {
  constructor(s) {
    this.text = s;
  }
};
w.speechSynthesis = {
  getVoices: () => [localVoice],
  speak(u) {
    assert.equal(u.lang, "he-IL");
    assert.equal(u.text, "טיול");
    u.onend();
  },
  cancel() {},
};
click("say:walk");
assert(el("playing").textContent.includes("בעברית"));
click("close");
click("language");
await go("play");
click("round:play:audio");
assert.equal(actions.at(-1), "voice/play.mp3");
click("round:pause:audio");
click("round:more:audio");
assert.equal(actions.at(-1), "voice/more.mp3");
click("round:pause:audio");
click("round:done:audio");
assert.equal(actions.at(-1), "voice/done.mp3");
click("close");
await go("home");
await go("play");
const prior = actions.length;
click("round:play:live");
click("round:stop");
click("close");
assert.equal(actions.length, prior);
await go("listen");
click("sign:rest");
assert(!doc.querySelector('[data-act^="offer:"]'));
assert(!el("otherOffer"));
click("endSignal");
click("sign:toy");
click("offer:fetch");
assert.equal(actions.at(-1), "voice/fetch.mp3");
click("reply:toy");
click("log");
click("outcome:joined");
click("saveWord");
click("sign:toy");
assert(el("sheet").textContent.includes("1 / 1"));
click("close");
await go("choice");
click("switches");
el("key2").value = "play";
el("key2").onchange();
assert(el("arm").disabled);
el("key2").value = "toy";
el("key2").onchange();
click("arm");
const hit = (key, repeat = false) =>
  doc.dispatchEvent(new w.KeyboardEvent("keydown", { key, repeat }));
Object.defineProperty(doc, "hidden", { value: false, configurable: true });
const beforePress = actions.length;
hit("2", true);
hit("3");
assert.equal(actions.length, beforePress);
hit("2");
hit("1");
assert.equal(actions.length, beforePress + 1);
assert.equal(actions.at(-1), "voice/toy.mp3");
click("reply:left");
click("log");
assert(!doc.querySelector('[data-act^="outcome:"]'));
click("saveWord");
await go("journal");
assert(text().includes("Switch 2"));
assert(text().includes("Joined after offer"));
assert(text().includes("No word offered"));
await go("talk");
click("mode:live");
const beforeLive = actions.length;
click("say:outside");
assert.equal(actions.length, beforeLive);
click("close");
click("mode:play");
click("dogs");
el("person").value = "Kiwi";
el("newdog").requestSubmit();
assert(!doc.querySelector('[data-act="say:walk"]'));
await go("journal");
assert(!text().includes("Switch 2"));
env.window.close();
console.log(
  "UI tests passed for replies, escaping, choice, profile isolation, voice, matching, Hebrew, research filters, pins, guided play, cues, optional switches and context-based replies.",
);

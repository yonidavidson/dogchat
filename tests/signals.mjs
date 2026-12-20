import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import Sound from "../dist/audio.js";
const {
  instance: { exports: wasm },
} = await WebAssembly.instantiate(fs.readFileSync("dist/dogchat.wasm"));
function parity(pcm) {
  const js = Sound.spectrum(pcm, null);
  const rs = Sound.spectrum(pcm, wasm);
  js.forEach((v, i) =>
    assert(Math.abs(v - rs[i]) < 1e-5 * Math.max(1, v), "engine consistency"),
  );
}
const tone = (f, a = 0.3) =>
  Float32Array.from(
    { length: 16000 },
    (_, i) => a * Math.sin((i * 2 * Math.PI * f) / 16000),
  );
for (const [idx, freq] of [187.5, 375, 750, 1500, 3000, 6000].entries()) {
  const pcm = tone(freq);
  parity(pcm);
  const info = Sound.inspect(pcm);
  const bands = info.features.bands;
  assert.equal(bands.indexOf(Math.max(...bands)), idx);
  assert.equal(info.features.bursts, 1);
  assert(
    Sound.distance(info.features, Sound.inspect(tone(freq, 0.1)).features) <
      0.00001,
  );
}
const x = new Float32Array(96000);
assert.equal(Sound.inspect(x), null);
x[700] = 1;
assert.equal(Sound.inspect(x), null);
x[700] = 0;
x.set(tone(400), 11000);
x.set(tone(400), 30000);
parity(x);
assert.equal(Sound.inspect(x).features.bursts, 2);
assert.equal(wasm.analyze(96001), 0);
const wav = new DataView(Sound.wav(x));
assert.equal(wav.getUint32(24, true), 16000);
assert.equal(wav.getUint32(40, true), 192000);
assert.equal(wav.getUint32(4, true), wav.byteLength - 8);
import words from "../dist/words.js";
for (const name of Object.keys(words)) {
  const data = execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-i",
    "dist/voice/" + name + ".mp3",
    "-ar",
    "16000",
    "-ac",
    "1",
    "-f",
    "f32le",
    "pipe:1",
  ]);
  const pcm = new Float32Array(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  );
  parity(pcm);
  assert(Sound.inspect(pcm));
  assert(pcm.length < 32000);
}
console.log(
  "Audio checks passed for six frequency bands, amplitude, pauses, silence, impulses, memory boundary, WAV, and all recorded cues.",
);

// Rebuild the extra English soundboard samples. The first four come from film/voice.mjs.
import { KokoroTTS } from "kokoro-js";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import words from "../dist/words.js";
const model = process.env.KOKORO_PATH || "onnx-community/Kokoro-82M-v1.0-ONNX";
const tts = await KokoroTTS.from_pretrained(model, {
  device: "cpu",
  dtype: "q8",
});
mkdirSync("film/work", { recursive: true });
for (const [id, [word, , group]] of Object.entries(words)) {
  if (process.argv[2] && !process.argv.slice(2).includes(id)) continue;
  if (["play", "outside", "bed", "water"].includes(id)) continue;
  const ask =
    ["fun", "go", "food", "care"].includes(group) &&
    !["done", "settle"].includes(id);
  const audio = await tts.generate(word + (ask ? "?" : "."), {
    voice: "af_heart",
    speed: 0.9,
  });
  const path = "film/work/" + id + ".wav";
  await audio.save(path);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-i",
    path,
    "-af",
    "afade=in:d=0.02",
    "-b:a",
    "80k",
    "dist/voice/" + id + ".mp3",
  ]);
  console.log(id, audio.audio.length / 24000);
}

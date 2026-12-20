import { KokoroTTS } from "kokoro-js";
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const model = process.env.KOKORO_PATH || "onnx-community/Kokoro-82M-v1.0-ONNX";
const k = await KokoroTTS.from_pretrained(model, {
  device: "cpu",
  dtype: "q8",
});
mkdirSync("film/work", { recursive: true });
const clips = {
  play: "Play?",
  outside: "Outside?",
  water: "Water?",
  bed: "Bedtime.",
};
const story = JSON.parse(readFileSync("film/story.json"));
for (const [id, phrase] of Object.entries({
  ...clips,
  ...Object.fromEntries(story.map((s, i) => ["s" + i, s[2]])),
})) {
  const cue = id in clips;
  const audio = await k.generate(phrase, {
    voice: cue ? "af_heart" : "bf_emma",
    speed: cue ? 0.88 : 0.99,
  });
  const target = "film/work/" + id + ".wav";
  await audio.save(target);
  if (cue)
    execFileSync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-i",
      target,
      "-af",
      "afade=in:d=0.02",
      "-b:a",
      "80k",
      "dist/voice/" + id + ".mp3",
    ]);
  console.log(id, audio.audio.length / 24000);
}

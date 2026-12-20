// Run from the repository root after voice.mjs. No browser or network needed.
import { execFileSync as run } from "node:child_process";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync as read, writeFileSync as write } from "node:fs";
const story = JSON.parse(read("film/story.json"));
const ff = (...args) =>
  run("ffmpeg", ["-loglevel", "error", "-y", ...args.map(String)]);
const work = "film/work/",
  img = {},
  W = 720,
  H = 900;
for (const name of ["play", "outside", "water", "bed", "meadow"]) {
  const buf = run(
    "convert",
    [
      "dist/media/" + name + ".webp",
      "-resize",
      name === "meadow" ? "1460x730" : "300x300",
      "png:-",
    ],
    { maxBuffer: 1e7 },
  );
  img[name] = "data:image/png;base64," + buf.toString("base64");
}
const text = (
  v,
  y,
  size = 32,
  fill = "#fffbec",
  family = "DejaVu Sans",
  weight = 500,
  x = 360,
) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="middle" font-size="' +
  size +
  '" fill="' +
  fill +
  '" font-family="' +
  family +
  '" font-weight="' +
  weight +
  '">' +
  v +
  "</text>";
const picture = (n, x, y, w, h = w) =>
  '<image preserveAspectRatio="xMidYMid meet" x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" xlink:href="' +
  img[n] +
  '"/>';
const rect = (x, y, w, h, c, r = 20) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const gold = "#ffce69",
  ink = "#063c39",
  pale = "#fff5dc",
  mint = "#a1e4cd";
const fmt = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
let vtt = ["WEBVTT\n\n", "WEBVTT\n\n"],
  cursor = 0,
  files = [];
const sample = read(work + "play.wav");
function wave() {
  let result = "",
    arr = new Int16Array(
      sample.buffer,
      sample.byteOffset + 44,
      (sample.length - 44) / 2,
    );
  let v = Array.from({ length: 74 }, (_, j) =>
    arr
      .slice((j * arr.length) / 74, ((j + 1) * arr.length) / 74)
      .reduce((m, v) => Math.max(m, Math.abs(v)), 0),
  );
  v.forEach((h, j) => {
    h = 5 + (172 * h) / Math.max(...v);
    result += rect(66 + 8 * j, 385 - h / 2, 5, h, gold, 2.5);
  });
  return result;
}
const card = (n, x, y, caption, color) =>
  rect(x, y, 269, 226, color, 28) +
  picture(n, x + 58, y + 16, 150) +
  text(caption, y + 200, 26, ink, "DejaVu Sans", 700, x + 134);
for (const [i, [title, he, en, translation]] of story.entries()) {
  const file = work + "s" + i;
  const duration = Number(
    run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "csv=p=0",
      file + ".wav",
    ])
      .toString()
      .trim(),
  );
  const length = Math.ceil((duration + (i === 2 ? 2.4 : 0.78)) * 24) / 24;
  let bg = rect(0, 0, W, H, ink, 0),
    figure = "",
    footer = "";
  switch (i) {
    case 0:
    case 7:
    case 6:
      bg +=
        picture("meadow", -706, 0, 1460, 730) + rect(0, 618, 720, 282, ink, 0);
      break;
    case 1:
      figure =
        card("play", 78, 106, "Play", "#ffe4be") +
        card("outside", 373, 106, "Outside", "#bcf0da") +
        card("water", 78, 354, "Water", "#cdeafe") +
        card("bed", 373, 354, "Bedtime", "#e3daf9");
      break;
    case 2:
      figure = picture("play", 165, 134, 390);
      break;
    case 3:
      figure = ["Looked at me", "Went to the toy", "No change"]
        .map(
          (s, j) =>
            rect(79, 134 + j * 144, 562, 112, j === 1 ? gold : pale, 26) +
            text(s, 201 + j * 144, 31, ink, "DejaVu Sans", 600),
        )
        .join("");
      break;
    case 4:
      figure =
        rect(36, 152, 648, 374, pale, 48) +
        picture("play", 76, 228, 209) +
        picture("outside", 414, 222, 227) +
        text("Toy", 481, 26, ink, "DejaVu Sans", 600, 178) +
        text("Leash", 481, 26, ink, "DejaVu Sans", 600, 527);
      break;
    case 5:
      figure =
        text("AUDIO  /  “PLAY?”", 233, 22, mint, "DejaVu Sans", 700) +
        wave() +
        text("0 s                                      1.55 s", 543, 21, mint);
      break;
  }
  footer +=
    text("D O G C H A T", 690, 19, gold, "DejaVu Sans", 700) +
    text(title, 770, 55, pale, "Liberation Serif", 700);
  for (let a = 0; a < 8; a++)
    footer += rect(218 + 36 * a, 828, 28, 5, a <= i ? gold : "#34645e", 2);
  const svg =
    '<svg width="720" height="900" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' +
    bg +
    figure +
    footer +
    "</svg>";
  write(file + ".png", new Resvg(svg).render().asPng());
  let extra = [];
  let audio = "[1:a]adelay=200,apad[a]";
  if (i === 2) {
    extra = ["-i", work + "play.wav"];
    audio =
      "[1:a]adelay=200[n];[2:a]adelay=" +
      Math.round(1000 * (duration + 0.45)) +
      ",volume=0.75[p];[n][p]amix=inputs=2:normalize=0,apad[a]";
  }
  if (!process.env.CAPTIONS_ONLY)
    ff(
      "-loop",
      1,
      "-framerate",
      24,
      "-i",
      file + ".png",
      "-i",
      file + ".wav",
      ...extra,
      "-filter_complex",
      audio,
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-vf",
      "fade=in:d=0.18,fade=out:st=" + (length - 0.19) + ":d=0.18",
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      23,
      "-threads",
      3,
      "-t",
      length,
      "-c:a",
      "aac",
      "-b:a",
      "88k",
      file + ".mp4",
    );
  files.push("file 's" + i + ".mp4'");
  for (const [lang, str] of [en, translation].entries()) {
    const words = str.split(" "),
      parts = [];
    while (words.length) {
      const n = Math.ceil(words.join(" ").length / 68);
      if (n === 1) {
        parts.push(words.join(" "));
        break;
      }
      const ideal = words.join(" ").length / n;
      let best = 1,
        score = Infinity;
      for (let count = 1; count < words.length; count++) {
        const chunk = words.slice(0, count).join(" ");
        if (chunk.length > 72) break;
        const d =
          Math.abs(ideal - chunk.length) - (/[.?!,]$/.test(chunk) ? 10 : 0);
        if (d < score) {
          score = d;
          best = count;
        }
      }
      parts.push(words.splice(0, best).join(" "));
    }
    let off = cursor + 0.12;
    const sum = parts.reduce((s, x) => s + x.length, 0);
    for (const p of parts) {
      const end = off + ((duration + 0.21) * p.length) / sum;
      vtt[lang] += fmt(off) + " --> " + fmt(end) + "\n" + p + "\n\n";
      off = end;
    }
    if (i === 2)
      vtt[lang] +=
        fmt(off + 0.05) +
        " --> " +
        fmt(cursor + length - 0.1) +
        "\n" +
        (lang ? "[קול מוקלט באנגלית] לשחק?" : "[Recorded voice] Play?") +
        "\n\n";
  }
  console.log(fmt(cursor), title);
  cursor += length;
}
write(work + "list.txt", files.join("\n"));
if (!process.env.CAPTIONS_ONLY)
  ff(
    "-f",
    "concat",
    "-safe",
    0,
    "-i",
    work + "list.txt",
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    "dist/media/guide.mp4",
  );
for (const [i, lang] of ["en", "he"].entries())
  write("dist/media/" + lang + ".vtt", vtt[i]);
console.log(fmt(cursor));

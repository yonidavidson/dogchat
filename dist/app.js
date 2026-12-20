"use strict";
const $ = (id) => document.getElementById(id);
const sheet = $("sheet");
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const pick = (k, d) => {
  try {
    return localStorage.getItem("dc." + k) ?? d;
  } catch {
    return d;
  }
};
const pref = (k, v) => {
  try {
    localStorage.setItem("dc." + k, v);
  } catch {}
};
const url = new URL(location.href);
let he = (url.searchParams.get("lang") || pick("lang", "en")) === "he";
const t = (en, il) => (he ? il : en);
let tab = "talk",
  level = 0.4,
  timer,
  db,
  state,
  trial,
  clip,
  generation = 0,
  busy = false,
  editing = false;
const key = () =>
  crypto.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
const fresh = (name = "") => ({
  id: key(),
  name,
  custom: [],
  voices: {},
  entries: [],
});
const dog = () => state.dogs.find((d) => d.id === state.active);
const dogName = (d) => esc(d.name || t("My dog", "הכלב שלי"));
const icons = {
  mic: "M9 5a3 3 0 016 0v6a3 3 0 01-6 0z M5 10v1a7 7 0 0014 0v-1M12 18v4m-3 0h6",
  talk: "M2 9v6m5-10v14m5-17v20m5-16v12m5-9v6",
  listen:
    "M5 10a7 7 0 1112 5c-1 1-2 2-2 4a4 4 0 01-8 0 M9 10a3 3 0 116 0c0 3-4 3-4 6",
  choice:
    "M7 3a4 4 0 100 8 4 4 0 000-8Zm10 10a4 4 0 100 8 4 4 0 000-8ZM15 6h6m-3-3v6M3 17h7",
  journal: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  volume: "M2 9h4l5-5v16l-5-5H2zM15 8a6 6 0 010 8m3-11a10 10 0 010 14",
  dog: "M5 12L3 11Q1 9 3 5L4 3l5 2a14 14 0 016 0l5-2 1 2q2 4 0 6l-2 1M6 7l-1 6q-1 8 7 8t7-8l-1-6M9 11v1m6-1v1m-4 3h2l-1 1z",
  down: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 118 0v3m-4 5v2",
  film: "M22 12a10 10 0 11-20 0 10 10 0 0120 0zM10 8l6 4-6 4z",
  play: "M6 4l13 8L6 20Z",
  stop: "M6 6h12v12H6Z",
  check: "M4 13l5 5L20 6",
  help: "M22 12a10 10 0 11-20 0 10 10 0 0120 0zM9 9a3 3 0 116 0c0 2-3 2-3 4m0 3v.3",
  edit: "M3 21l5-1L21 7l-4-4L4 16Zm11-15 4 4",
  save: "M12 3v12M7 10l5 5 5-5M4 16v5h16v-5",
  bin: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 3v8m4-8v8",
  clock: "M22 12a10 10 0 11-20 0 10 10 0 0120 0zM12 6v6l4 2",
};
const I = (n, size = 21) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${["play", "stop"].includes(n) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
const b = (a, txt, ic = "", cls = "soft", extra = "") =>
  `<button class="${cls}" type="button" data-act="${a}" ${extra}>${ic ? I(ic) : ""}${txt}</button>`;
const label = (s) => `aria-label="${esc(s)}" title="${esc(s)}"`;
const base = () => ({
  play: t("Play", "לשחק"),
  outside: t("Outside", "החוצה"),
  water: t("Water", "מים"),
  bed: t("Bedtime", "לישון"),
});
const names = () => ({
  ...base(),
  ...Object.fromEntries(dog().custom.map((c) => [c.id, c.name])),
});
const letters = (k) => esc(names()[k] || k);
const replies = () => ({
  look: t("Looked at me", "הסתכל עליי"),
  toy: t("Went to a toy", "ניגש לצעצוע"),
  door: t("Went to the door", "ניגש לדלת"),
  bowl: t("Went to the bowl", "ניגש לקערה"),
  rest: t("Settled down", "נשכב לנוח"),
  sound: t("Made a sound", "השמיע קול"),
  none: t("No change", "ללא שינוי"),
  left: t("Moved away", "התרחק"),
  other: t("Something else", "משהו אחר"),
});
const contexts = () => ({
  play: t("Playing", "במשחק"),
  outside: t("Near the door", "ליד הדלת"),
  food: t("At mealtime", "בזמן האוכל"),
  rest: t("Resting", "במנוחה"),
  visitor: t("Someone arrived", "מישהו הגיע"),
  unknown: t("Something else", "משהו אחר"),
});
const choices = () => ({
  play: t("Toy", "צעצוע"),
  outside: t("Leash", "רצועה"),
  neither: t("Neither", "אף אחד"),
  both: t("Unclear", "לא ברור"),
});
const titles = () => ({
  talk: t("Talk", "לדבר"),
  listen: t("Listen", "להקשיב"),
  choice: t("Choice game", "משחק בחירה"),
  journal: t("Journal", "יומן"),
});
const art = (k) =>
  k in base()
    ? `<img class="spot" alt="" src="media/${k}.webp">`
    : I("talk", 60);
function notify(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").classList.remove("on"), 3400);
}
async function start() {
  Sound.boot();
  try {
    db = await new Promise((ok, no) => {
      const req = indexedDB.open("dogchat.local.1", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("profiles");
      req.onsuccess = () => ok(req.result);
      req.onerror = no;
      req.onblocked = no;
    });
    state = await new Promise((ok, no) => {
      let r = db.transaction("profiles").objectStore("profiles").get("all");
      r.onsuccess = () => ok(r.result);
      r.onerror = no;
    });
  } catch {
    db = null;
  }
  if (!state) {
    const d = fresh();
    state = { active: d.id, dogs: [d] };
  }
  render();
  if (location.hash) route();
}
function persist() {
  if (!db) return;
  try {
    const tx = db.transaction("profiles", "readwrite");
    tx.onabort = () => {
      db = null;
      warn();
    };
    tx.objectStore("profiles").put(state, "all");
  } catch {
    db = null;
    warn();
  }
}
function warn() {
  const s = t(
    "Storage unavailable. This tab will forget changes when closed.",
    "אין גישה לאחסון. השינויים ייעלמו בסגירת הלשונית.",
  );
  notify(s);
  $("warning")?.replaceChildren(s);
}
function hush() {
  generation++;
  Sound.cancel();
  Sound.stop();
  sheet.querySelector("video")?.pause();
  busy = false;
}
function close() {
  hush();
  sheet.close();
  sheet.innerHTML = "";
  clip = null;
}
function modal(title, body, wide = false) {
  hush();
  sheet.className = wide ? "wide" : "";
  sheet.innerHTML = `<div class="modalhead"><h2 id="sheetTitle">${title}</h2>${b("close", "", "close", "circle", label(t("Close", "סגירה")))}</div>${body}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
sheet.addEventListener("cancel", (e) => {
  e.preventDefault();
  close();
});
sheet.addEventListener("click", (e) => {
  if (e.target === sheet) {
    let r = sheet.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
});
function header() {
  $("head").innerHTML =
    `<a href="#home" class="brand" dir="ltr"><img src="icon.svg" alt="">DogChat</a><div class="row">${b("about", t("How it works", "איך זה עובד"), "help", "plain help")}${b("language", he ? "English" : "עברית", "", "plain language")}${b("dogs", `<span dir="auto">${dogName(dog())}</span>${I("down", 16)}`, "dog", "dog")}</div>`;
}
function render() {
  document.documentElement.lang = he ? "he" : "en";
  document.documentElement.dir = he ? "rtl" : "ltr";
  header();
  $("hero").innerHTML =
    `<div><h1>${t("Talk to<br>your <em>dog.</em>", "לדבר עם<br><em>הכלב שלך.</em>")}</h1>
 <p>${t("Play familiar words in your own voice. Listen to your dog and learn what a reply looks like.", "משמיעים מילים מוכרות בקול שלכם, מקשיבים לכלב ולומדים לזהות איך הוא מגיב.")}</p>
 <div class="row"><a href="#talk" class="sun">${I("talk", 23)}${t("Start talking", "בואו נתחיל")}</a>${b("film", t("Watch the guide", "צפו במדריך"), "film", "plain watch")}</div></div>`;
  $("foot").innerHTML =
    `<span id="warning">${I("lock", 16)}${db ? t("Recordings and notes stay in this browser.", "הקלטות ורשומות נשמרות בדפדפן הזה בלבד.") : t("Temporary session. Changes disappear on close.", "השינויים ייעלמו בסגירת הלשונית.")}</span><div class="row">${b("about", t("How it works", "איך זה עובד"), "", "plain")}${b("science", t("The research", "המחקר"), "", "plain")}<a href="https://yonidavidson.github.io/batchat/" target="_blank" rel="noopener">BatChat</a></div>`;
  panel();
}
function panel() {
  $("nav").innerHTML = Object.entries(titles())
    .map(
      ([id, s]) =>
        `<a href="#${id}" ${id === tab ? 'aria-current="page"' : ""}>${I(id)}${s}</a>`,
    )
    .join("");
  $("workspace").innerHTML = { talk, listen, choice, journal }[tab]();
  if (tab === "listen") plot($("scope"));
}
function route() {
  const want = location.hash.slice(1);
  if (want === "home" || !want) {
    window.scrollTo(0, 0);
    return;
  }
  if (want === "research") {
    science();
    return;
  }
  if (!Object.hasOwn(titles(), want)) return;
  close();
  tab = want;
  panel();
  $("lab").scrollIntoView({ block: "start" });
}
function go(id) {
  if (location.hash === "#" + id) route();
  else location.hash = id;
}
window.addEventListener("hashchange", route);
function volume() {
  return `<label class="volume">${I("volume", 19)}<input type="range" id="volume" aria-label="${t("Volume", "עוצמה")}" min="5" max="85" step="5" value="${Math.round(level * 100)}"><output id="amount">${Math.round(level * 100)}%</output></label>`;
}
function talk() {
  return `<div class="heading"><div><h2>${t("Soundboard", "לוח מילים")}</h2><p>${t("Tap a word to play it, or use the mic to record your own voice.", "לחצו על מילה לדוגמה באנגלית או על המיקרופון להקלטת המילה בעברית.")}</p></div>${volume()}</div>
 <div class="tiles">${Object.keys(names())
   .map((k) => {
     let own = dog().voices[k];
     return `<article class="tile ${k in base() ? k : "mine"}">
 <button class="say" data-act="say:${k}" aria-label="${t("Play", "השמעת")} · ${letters(k)}">${art(k)}<span>${I("play", 16)}${letters(k)}</span></button>
 ${b("record:" + k, own ? t("My voice", "בקול שלי") : t("Record voice", "הקלטת קול"), "mic", "rec" + (own ? " own" : ""), `aria-label="${t("Record voice", "הקלטת קול")} · ${letters(k)}"`)}</article>`;
   })
   .join(
     "",
   )}</div><div class="row under">${b("add", t("Add a word", "הוספת מילה"), "plus", "outline")}<p>${t("Keep volume low. Stop if your dog stiffens or moves away.", "התחילו בעוצמה נמוכה עם כלב אחד. אם הכלב נדרך או מתרחק, עצרו.")}</p></div>
 <details><summary>${t("Trying this for the first time?", "בפעם הראשונה?")}</summary><p>${t("Try “Play” just before a game you can offer. Pause for a few seconds and watch without pointing. Then offer the toy, even if nothing changed. New words take practice. Always leave water available.", "נסו את המילה ״לשחק״ לפני משחק. חכו כמה שניות בלי להצביע ואז הציעו צעצוע גם אם לא הייתה תגובה. מילים חדשות דורשות תרגול. השאירו מים זמינים תמיד.")}</p><p>${t("The built-in examples use a synthetic English voice. Record your usual words in any language.", "דוגמאות ברירת המחדל מושמעות באנגלית בקול מלאכותי. הקליטו את המילים המוכרות לכלב בכל שפה.")} </p></details>`;
}
function askWord(k) {
  let voice = dog().voices[k],
    word = letters(k);

  const source = voice ? "own" : "demo";
  const cue =
    {
      play: t("Offer a game with a familiar toy.", "הציעו משחק בצעצוע מוכר."),
      outside: t(
        "Offer a chance to go outside safely.",
        "אפשרו יציאה בטוחה החוצה.",
      ),
      water: t(
        "Check that fresh water is available.",
        "ודאו שיש מים טריים זמינים.",
      ),
      bed: t(
        "Give your dog a quiet place to rest.",
        "אפשרו לכלב לנוח במקום שקט.",
      ),
    }[k] || t("Follow through with the activity.", "הציעו את הפעילות המתאימה.");
  modal(
    `<span class="wordTitle">${art(k)}${word}</span>`,
    `<div id="playing" role="status">${t("Playing once…", "משמיעים פעם אחת…")}</div>
 <p>${t("Pause and watch without pointing.", "חכו רגע והביטו בלי להצביע.")} ${cue}</p>
 <h3>${t("What did you notice first?", "מה ראיתם קודם?")}</h3>
 <div class="picks">${Object.entries(replies())
   .map(([a, name]) => b("reply:" + a, name, "", "pick"))
   .join("")}</div>
 <p class="small">${t("If your dog turns away, give them space.", "אם הכלב מתרחק, תנו לו מרחב.")}</p>
 <input id="note" maxlength="160" placeholder="${t("Optional note", "הערה (לא חובה)")}" aria-label="${t("Note", "הערה")}">
 <div class="row end">${b("close", t("Skip", "דילוג"), "", "plain")}${b("log", t("Save reply", "שמירת תגובה"), "check", "primary", 'id="log" disabled')}</div>`,
  );
  trial = { kind: "word", k, word: names()[k], source };
  const n = generation;
  Sound.play(voice || "voice/" + k + ".mp3", level, () => {
    if (n === generation)
      $("playing").textContent = t("Your dog’s turn", "עכשיו תור הכלב");
  })
    .then(() => {
      if (
        n === generation &&
        $("playing")?.textContent === t("Playing once…", "משמיעים פעם אחת…")
      )
        $("playing").innerHTML = b(
          "stop",
          t("Stop sound", "עצירת שמע"),
          "stop",
          "plain",
        );
    })
    .catch(() => {
      if (n === generation) {
        $("playing").textContent = t(
          "Audio unavailable. Say the word yourself.",
          "אין שמע. אמרו את המילה בעצמכם.",
        );
        trial.source = "live";
      }
    });
}
function log(e) {
  dog().entries.unshift({ ...e, id: key(), date: Date.now() });
  persist();
  close();
  panel();
  notify(t("Saved in the journal", "נשמר ביומן"));
}
function dogs() {
  modal(
    t("Your dogs", "הכלבים שלכם"),
    `<p>${t("Each dog has a separate voice bank, recordings and journal.", "לכל כלב שמורים מילים, הקלטות ויומן משלו.")}</p>
 <div class="doglist">${state.dogs.map((d) => `<div class="row">${b("switch:" + d.id, dogName(d), d === dog() ? "check" : "dog", "soft grow")}${b("rename:" + d.id, "", "edit", "circle", label(t("Rename", "שינוי שם")))}${b("removeDog:" + d.id, "", "bin", "circle", label(t("Remove dog", "מחיקת פרופיל")))}</div>`).join("")}</div>
 <form id="newdog" class="row"><input id="person" maxlength="24" required placeholder="${t("Dog’s name", "שם הכלב")}" aria-label="${t("Dog’s name", "שם הכלב")}"><button class="primary">${I("plus")}${t("Add dog", "הוספה")}</button></form>`,
  );
  $("newdog").onsubmit = (e) => {
    e.preventDefault();
    const s = $("person").value.trim();
    if (!s) return;
    const d = fresh(s);
    state.dogs.push(d);
    activate(d.id);
  };
}
function activate(id) {
  state.active = id;
  trial = null;
  persist();
  close();
  render();
}
function rename(id) {
  const d = state.dogs.find((x) => x.id === id);
  modal(
    t("Dog’s name", "שם הכלב"),
    `<form id="rename" class="row"><input id="person" value="${esc(d.name)}" maxlength="24" required aria-label="${t("Name", "שם")}"><button class="primary">${t("Save", "שמירה")}</button></form>`,
  );
  $("rename").onsubmit = (e) => {
    e.preventDefault();
    if ($("person").value.trim()) {
      d.name = $("person").value.trim();
      persist();
      header();
      panel();
      dogs();
    }
  };
}
function confirmRemoval(title, body, yes) {
  modal(
    title,
    `<p>${body}</p><div class="row end">${b("close", t("Cancel", "ביטול"), "", "plain")}${b("confirm", t("Delete", "מחיקה"), "bin", "danger", 'id="confirm"')}</div>`,
  );
  $("confirm").onclick = yes;
}

function plot(canvas, pcm) {
  if (!canvas) return;
  const g = canvas.getContext("2d"),
    w = (canvas.width = 900),
    h = (canvas.height = 186);
  g.clearRect(0, 0, w, h);
  g.lineCap = "round";
  g.strokeStyle = "#ffcf6a";
  g.lineWidth = 5;
  for (let j = 0; j < 112; j++) {
    let amp = 0;
    if (pcm)
      for (
        let i = Math.floor((j * pcm.length) / 112);
        i < ((j + 1) * pcm.length) / 112;
        i++
      )
        amp = Math.max(amp, Math.abs(pcm[i] || 0));
    const d = pcm ? Math.min(85, 2 + 100 * Math.sqrt(amp)) : 2;
    g.beginPath();
    g.moveTo(5 + j * 8, h / 2 - d);
    g.lineTo(5 + j * 8, h / 2 + d);
    g.stroke();
  }
}
function listen() {
  return `<div class="heading"><div><h2>${t("Listen to your dog", "להקשיב לכלב")}</h2><p>${t("Catch a sound that happens naturally. There’s no need to prompt a bark.", "הקליטו קול שהכלב משמיע באופן טבעי. אין צורך לעודד נביחות.")}</p></div></div>
 <div class="duo"><div class="console"><div class="row spread"><strong>${t("Microphone", "מיקרופון")}</strong><span dir="ltr">0:00 / 0:06</span></div>
 <canvas id="scope" aria-label="${t("Waiting for audio", "בהמתנה לשמע")}"></canvas>
 <div class="row">${b("captureDog", t("Record sound", "הקלטת צליל"), "mic", "sun")}${b("import", t("Open audio", "פתיחת קובץ"), "", "light")}</div>
 <input type="file" accept="audio/*,.wav,.m4a,.mp3,.ogg,.webm" hidden id="upload">
 <p>${t("Up to 6 seconds. Microphone access is optional.", "עד 6 שניות. ניתן להשתמש גם בקובץ קיים.")}</p></div>
 <div class="explain"><h3>${t("What will I hear?", "מה אפשר ללמוד?")}</h3><p>${t("Tag the setting and save the clip. Next time, compare it with the closest recording from this dog’s journal.", "תייגו את המצב ושמרו את ההקלטה. בפעם הבאה תוכלו להשוות להקלטה הדומה ביותר ביומן של הכלב הזה.")}</p>
 <p>${t("DogChat measures timing and frequency. Similarity can come from background noise. It can’t tell what a bark means.", "המדידה מתייחסת לתזמון ולתדר. דמיון יכול לנבוע גם מרעשי רקע. אין כאן תרגום של נביחות.")}</p>${b("example", t("Try a voice sample", "נסו דוגמה קולית"), "talk", "outline")}</div></div>`;
}
function record(k) {
  editing = k || "new";
  clip = null;
  const isWord = !!k;
  const has = isWord && dog().voices[k],
    example = k in base();
  modal(
    isWord ? letters(k) : t("Add a word", "הוספת מילה"),
    `<p>${t("Say the word the way you do at home. Use any language.", "אמרו את המילה כמו בבית. אפשר להקליט בכל שפה.")}</p>
 ${isWord ? "" : `<input id="word" required maxlength="28" aria-label="${t("Word", "מילה")}" placeholder="${t("Word or phrase", "מילה או ביטוי")}">`}
 <div id="recorder"></div>
 <input id="voiceFile" type="file" accept="audio/*,.wav,.m4a,.mp3,.ogg,.webm" hidden>
 <div class="row wrapline">${b("loadVoice", t("Open voice file", "פתיחת קובץ קולי"), "", "plain")}${has ? b("old", t("Hear saved voice", "השמעת הקול השמור"), "play", "plain") : ""}${example ? b("sample", t("Hear English example", "דוגמה באנגלית"), "volume", "plain") : ""}
 ${has ? b("forget:" + k, example ? t("Reset voice", "איפוס קול") : t("Delete word", "מחיקת מילה"), "bin", "plain") : ""}</div>
 <p class="small">${t("Only saved on this device. Recordings replace the voice for this dog only.", "נשמר במכשיר הזה בלבד, עבור הכלב הנבחר בלבד.")}</p>`,
  );
  recorder();
}
function recorder(msg = "") {
  const isDog = editing === "dog",
    seconds = isDog ? 6 : 4;
  $("recorder").innerHTML =
    `<div class="console"><div class="row spread"><strong id="status" role="status">${t("Ready", "מוכן")}</strong><span id="meter" dir="ltr">0.0 / ${seconds} s</span></div><canvas id="live" aria-label="${t("Waveform", "גל קול")}"></canvas><div id="buttons" class="row wrapline">${b("begin", t("Start recording", "התחלת הקלטה"), "mic", "sun")}</div><p id="issue" role="alert">${msg}</p></div>`;
  plot($("live"));
}
function failed() {
  recorder(
    t(
      "Couldn’t record. Check microphone permission, or open an audio file.",
      "ההקלטה נכשלה. בדקו הרשאת מיקרופון או פתחו קובץ שמע.",
    ),
  );
}
async function begin() {
  if (busy) return;
  busy = true;
  const n = generation,
    seconds = editing === "dog" ? 6 : 4;
  $("status").textContent = t(
    "Allow microphone access…",
    "אשרו גישה למיקרופון…",
  );
  $("issue").textContent = "";
  $("buttons").innerHTML = b("close", t("Cancel", "ביטול"), "", "light");
  try {
    let started = false;
    await Sound.capture(
      seconds,
      (s, data) => {
        if (!started) {
          $("status").textContent = t("Recording…", "מקליט…");
          $("buttons").innerHTML = b(
            "finish",
            t("Stop recording", "סיום הקלטה"),
            "stop",
            "sun",
          );
          started = true;
        }
        plot($("live"), data);
        $("meter").textContent =
          Math.min(s, seconds).toFixed(1) + " / " + seconds + " s";
      },
      (x) => {
        busy = false;
        review(x);
      },
      () => {
        busy = false;
        failed();
      },
    );
  } catch {
    if (n === generation) {
      busy = false;
      failed();
    }
  }
}
function review(x, demo = false) {
  clip = x;
  if (!x) {
    recorder(
      t(
        "No clear sound. Try again in a quieter place.",
        "לא זוהה קול ברור. נסו שוב במקום שקט יותר.",
      ),
    );
    return;
  }
  const f = x.features;
  $("status").textContent = demo
    ? t("English voice sample", "דוגמה באנגלית")
    : t("Recorded", "הוקלט");

  $("meter").textContent = (x.pcm.length / 16000).toFixed(2) + " s";
  plot($("live"), x.pcm);
  $("buttons").innerHTML =
    b("preview", t("Play clip", "השמעה"), "play", "sun") +
    (demo ? "" : b("again", t("Try again", "ניסיון חוזר"), "", "light")) +
    (editing === "dog"
      ? ""
      : b("use", t("Save voice", "שמירת קול"), "check", "light"));
  $("issue").textContent = x.noisy
    ? t(
        "Continuous sound. Background noise may dominate.",
        "צליל רצוף. ייתכן שרעש רקע משפיע על התוצאה.",
      )
    : "";
  if (editing !== "dog") return;
  const rank = dog()
    .entries.filter((e) => e.kind === "clip")
    .map((e) => [Sound.distance(e.features, f), e])
    .sort((a, b) => a[0] - b[0]);
  const best = rank[0]?.[1];
  $("extra").innerHTML =
    details(f) +
    `<p class="small">${t("Bursts can include other sounds. Play clips away from your dog.", "ייתכן שנכללים גם צלילים אחרים. השמיעו את ההקלטות הרחק מהכלב.")}</p>` +
    (demo
      ? `<p>${t("This is the built-in “Play?” recording. The analyzer responds to any sound, including speech.", "זו ההקלטה המובנית של המילה Play. הניתוח מתאים לכל צליל, גם לדיבור.")}</p>`
      : (best
          ? `<div class="match"><strong>${t("Closest saved clip", "ההקלטה הקרובה ביותר")} · ${contexts()[best.context]}</strong><p>${stamp(best.date)} · ${t("Compare by ear. Even unrelated sounds have a nearest match.", "השוו בהאזנה. תמיד יש הקלטה קרובה ביותר גם אם אין קשר.")}</p>${b("hear:" + best.id, t("Compare", "השוואה"), "play")}</div>`
          : "") +
        `<label>${t("What was happening?", "מה קרה באותו רגע?")}<select id="context">${Object.entries(
          contexts(),
        )
          .map(([v, n]) => `<option value="${v}">${n}</option>`)
          .join("")}</select></label>
 <input id="note" maxlength="160" placeholder="${t("Optional note", "הערה (לא חובה)")}" aria-label="${t("Note", "הערה")}"><div class="row wrapline">${b("saveClip", t("Save clip", "שמירת הקלטה"), "check", "primary")}${b("answer", t("Save & reply", "שמירה ומענה"), "talk", "outline")}</div>`);
}
function details(f) {
  const band = [
    "125–250",
    "250–500",
    "500–1000",
    "1000–2000",
    "2000–4000",
    "4000–8000",
  ][f.bands.indexOf(Math.max(...f.bands))];
  return `<div class="metrics"><div>${t("Bursts", "מקטעים")}<b>${f.bursts}</b></div><div>${t("Active span", "משך")}<b dir="ltr">${f.duration.toFixed(2)} s</b></div><div>${t("Top band", "תחום בולט")}<b dir="ltr">${band} Hz</b></div></div>`;
}
function listenDialog() {
  editing = "dog";
  clip = null;
  modal(
    t("Sound check", "בדיקת צליל"),
    '<div id="recorder"></div><div id="extra"></div>',
  );
  recorder();
}
async function loadSound(file, demo = false, forVoice = false) {
  if (forVoice) {
    hush();
    clip = null;
    recorder();
  } else listenDialog();
  const n = generation;
  $("status").textContent = t("Opening…", "בטעינה…");
  $("buttons").innerHTML = "";
  try {
    Sound.init();
    if (!demo && file.size > 20 * 1024 * 1024) throw Error();
    const a = demo ? await fetch("voice/play.mp3") : file;
    const pcm = await Sound.decode(await a.arrayBuffer(), forVoice ? 4 : 6);
    if (n === generation) review(Sound.inspect(pcm), demo);
  } catch {
    if (n === generation)
      recorder(
        t(
          "Try a short WAV or MP3 file under 20 MB.",
          "נסו קובץ WAV או MP3 קצר עד 20 מ״ב.",
        ),
      );
  }
}
function useVoice() {
  let k = editing;
  if (k === "new") {
    const s = $("word").value.trim();
    if (!s) {
      $("word").focus();
      $("word").reportValidity();
      return;
    }
    k = "w" + key();
    dog().custom.push({ id: k, name: s });
  }
  dog().voices[k] = clip.pcm;
  persist();
  close();
  panel();
  notify(
    t(
      "Voice saved. Tap the word to try it.",
      "הקול נשמר. לחצו על המילה להשמעה.",
    ),
  );
}
function choice() {
  const last = dog().entries.find((e) => e.kind === "choice");
  const side = last ? !last.toyLeft : true;
  return `<div class="heading"><div><h2>${t("Toy or leash?", "צעצוע או רצועה?")}</h2><p>${t("Offer two activities you can do now. Your dog can choose either one or neither.", "הציעו שתי פעילויות שזמינות עכשיו. מותר גם לא לבחור.")}</p></div></div>
 <div class="duo"><div><div class="objects" dir="ltr">${(side ? ["play", "outside"] : ["outside", "play"]).map((a, i) => `<div class="${a}">${art(a)}<b>${choices()[a]}</b><span>${i ? t("Right", "ימין") : t("Left", "שמאל")}</span></div>`).join("")}</div>
 <p>${last ? t("The sides have switched since your last round.", "המיקומים התחלפו מאז הפעם הקודמת.") : t("Use the real objects. Keep the phone in your hand.", "השתמשו בחפצים עצמם. השאירו את הטלפון ביד.")}</p></div>
 <div><h3>${t("Which did your dog approach first?", "למה הכלב ניגש קודם?")}</h3><p>${t("Set them apart at equal distance. Step back without pointing or speaking. Wait a moment, then offer the chosen activity. If your dog hesitates, stop here.", "הניחו את החפצים בנפרד ובמרחק שווה. התרחקו בלי להצביע או לדבר. המתינו רגע והציעו את הפעילות שנבחרה. אם הכלב מהסס, עצרו כאן.")}</p>
 <div class="picks">${Object.entries(choices())
   .map(([a, s]) => b("choose:" + a + ":" + Number(side), s, "", "pick"))
   .join(
     "",
   )}</div><p class="small">${t("Tap once to log the first approach. Scent, position and habit can all influence it.", "לחיצה אחת מתעדת את הגישה הראשונה. ריח, מיקום והרגל יכולים להשפיע.")}</p></div></div>`;
}
function stamp(date) {
  return new Date(date).toLocaleString(he ? "he-IL" : "en-GB", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
const getEntry = (id) => dog().entries.find((e) => e.id === id);
function journal() {
  const entries = dog().entries;
  const words = entries.filter((e) => e.kind === "word");
  const acts = entries.filter((e) => e.kind === "choice");
  const sums = Array.from(new Set(words.map((e) => e.k)))
    .map((k) => {
      const group = words.filter((e) => e.k === k);
      return (
        `<h3>${esc(group[0].word)} · ${group.length}</h3>` +
        Object.entries(replies())
          .map(([a, v]) => {
            const n = group.filter((e) => e.reply === a).length;
            return n ? bar(v, n, group.length) : "";
          })
          .join("")
      );
    })
    .join("");
  const spread = acts.length
    ? `<h3>${titles().choice} · ${acts.length}</h3>` +
      Object.entries(choices())
        .map(([a, v]) =>
          bar(v, acts.filter((e) => e.reply === a).length, acts.length),
        )
        .join("")
    : "";
  return `<div class="heading"><div><h2>${t("Journal", "יומן")} · <bdi>${dogName(dog())}</bdi></h2><p>${t("Your observations on this device. Switch dogs using the menu at the top.", "התצפיות שלכם במכשיר הזה. להחלפת פרופיל השתמשו בתפריט העליון.")}</p></div>
 ${entries.length ? b("export", t("Export notes", "ייצוא רשומות"), "save", "outline") : b("dogs", t("My dogs", "הכלבים שלי"), "dog", "outline")}</div>
 ${
   !entries.length
     ? `<div class="empty"><h3>${t("Your first conversation starts with a word.", "השיחה הראשונה מתחילה במילה.")}</h3><p>${t("Try a word and save what happens. You can also record a sound or offer a choice.", "השמיעו מילה ושמרו את התגובה. אפשר גם להקליט צליל או להציע בחירה.")}</p><a href="#talk" class="primary">${titles().talk}</a></div>`
     : `<div class="duo journal"><div><h3>${t("Recent entries", "רשומות אחרונות")}</h3>${entries.map(entry).join("")}</div>
 <div class="stats"><h3>${t("Patterns so far", "דפוסים עד כה")}</h3><p>${t("Counts include quiet moments. They describe these sessions only.", "הספירה כוללת גם רגעים שקטים ומתארת רק את המפגשים האלו.")}</p>${sums + spread || t("Save a word response or a choice to see counts.", "שמרו תגובה למילה או בחירה כדי לראות ספירה.")}</div></div>`
 }`;
}
function bar(v, n, m) {
  return `<div class="bar"><span>${v}</span><meter value="${n}" max="${m}" aria-label="${v}"></meter><strong dir="ltr">${n} / ${m}</strong></div>`;
}
function entry(e) {
  const { kind, id } = e;
  const s =
    kind === "word"
      ? esc(e.word) + " · " + replies()[e.reply]
      : kind === "choice"
        ? titles().choice + " · " + choices()[e.reply]
        : t("Sound", "צליל") + " · " + contexts()[e.context];
  const desc =
    kind === "choice"
      ? e.toyLeft
        ? t("Toy on left", "צעצוע משמאל")
        : t("Toy on right", "צעצוע מימין")
      : kind === "word"
        ? {
            own: t("My voice", "בקול שלי"),
            live: t("Spoken", "דיבור"),
            demo: t("English sample", "דוגמה באנגלית"),
          }[e.source]
        : "";
  return `<div class="entry"><div class="row spread"><strong>${s}</strong>${b("delete:" + id, "", "bin", "circle", label(t("Delete entry", "מחיקת רשומה")))}</div><small>${stamp(e.date)} ${desc}</small>
 ${e.note ? `<p dir="auto">${esc(e.note)}</p>` : ""}${kind === "clip" ? details(e.features) + `<div class="row">${b("hear:" + id, t("Play quietly", "השמעה חלשה"), "play", "plain")}${b("wav:" + id, "WAV", "save", "plain")}</div>` : ""}</div>`;
}
function download(name, body, mime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: mime }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

function about() {
  modal(
    t("How it works", "איך זה עובד"),
    `<p>${t("Use a shared routine to start a conversation. Try one dog at a time, in a quiet place, with room to walk away.", "מתחילים בשגרה משותפת. נסו עם כלב אחד בכל פעם, במקום שקט עם מרחב להתרחק.")}</p>
 <h3>${titles().talk}</h3><p>${t("Record “Play” in your usual voice. Tap it once at low volume. Pause, notice the first response and offer the toy. You can also use our built-in English examples.", "הקליטו ״לשחק״ בקול הרגיל שלכם. השמיעו פעם אחת בעוצמה נמוכה. המתינו, שימו לב לתגובה והציעו את הצעצוע. יש גם דוגמאות באנגלית.")}</p>
 <h3>${titles().listen}</h3><p>${t("Record up to six seconds and note the setting. Similar sounds may occur for different reasons. DogChat cannot translate barks or read emotions.", "הקליטו עד שש שניות ותעדו את המצב. צלילים דומים מופיעים בהקשרים שונים. אין אפשרות לתרגם נביחות או לקרוא רגשות.")}</p>
 <h3>${titles().choice}</h3><p>${t("Offer a toy and leash. Let your dog approach either object or leave. Keep the phone out of reach. Stop if your dog freezes, stiffens or moves away.", "הציעו צעצוע ורצועה. תנו לכלב לגשת לחפץ או לעזוב. השאירו את הטלפון מחוץ להישג יד. עצרו אם הכלב קופא, נדרך או מתרחק.")}</p>
 <h3>${titles().journal}</h3><p>${t("Saved clips, words and names stay in this browser. Anyone using this browser profile can see them. Clearing site data erases them. Export notes or download individual WAV clips before clearing.", "שמות, מילים וצלילים נשמרים בדפדפן זה בלבד וגלויים למשתמשים בו. ניקוי נתוני האתר מוחק אותם. לפני כן אפשר לייצא רשומות ולהוריד הקלטות בנפרד.")}</p>
 <div class="row wrapline">${b("film", t("Watch the guide", "צפו במדריך"), "film", "primary")}${b("science", t("The research", "המחקר"), "", "plain")}</div>`,
  );
}
function science() {
  modal(
    t("What the research found", "מה המחקר מצא"),
    `<p>${t("In a 2024 study, dogs already using soundboards showed more play-related or outside-related behavior after hearing the matching word. This does not establish that dogs understand sentences or that a new dog knows these words.", "במחקר מ־2024 כלבים שכבר השתמשו בלוחות מילים הראו יותר התנהגות הקשורה למשחק או ליציאה כששמעו את המילה המתאימה. אין מכאן הוכחה להבנת משפטים או להיכרות של כלב חדש עם המילים.")}</p>
 <h3>${t("Explore the recorded trials", "בדקו את התצפיות")}</h3><div class="row"><select id="mode" aria-label="${t("Source", "מקור")}"><option value="Press">${t("Button press", "לחיצה")}</option><option value="Speak">${t("Spoken", "דיבור")}</option></select><select id="cue" aria-label="${t("Word", "מילה")}"><option>Play</option><option>Outside</option><option>Food</option><option>Daxing</option></select></div><div id="bars"></div>
 <p class="small">${t("Counts show trials with at least one behavior toward each target. A trial can appear in several bars. Only 287 trials with listed events are represented. Missing trials are excluded. “Daxing” was a made-up comparison word. The authors used a separate statistical model.", "הנתונים מראים בכמה ניסיונות הופיעה לפחות התנהגות אחת לכיוון כל יעד. ניסיון יכול להיספר בכמה שורות. נכללו רק 287 ניסיונות עם אירועים בקובץ. ״Daxing״ הייתה מילת השוואה מומצאת. החוקרים השתמשו במודל סטטיסטי נפרד.")}</p>
 <h3>${t("How clips are compared", "איך משווים הקלטות")}</h3><p>${t("The browser compares energy in six frequency bands, the shape of the volume over time, duration and bursts. Voices, rooms and microphones affect the result. The nearest example is a listening aid with no validated meaning.", "הדפדפן משווה אנרגיה בשישה תחומי תדר, מעטפת עוצמה, משך ומספר מקטעים. דיבור, חדרים ומיקרופונים משפיעים. הדוגמה הקרובה נועדה להאזנה בלבד ואין לה פירוש מוכח.")} <span dir="ltr">${Sound.engine()} · 16 kHz</span></p>
 <div class="sources"><a href="https://doi.org/10.1371/journal.pone.0307189">Bastos et al. (2024) · PLOS ONE</a><a href="https://github.com/znhoughton/comprehension">Study data · GitHub</a><a href="https://pubmed.ncbi.nlm.nih.gov/19596426/">Molnár et al. (2009) · Bark discrimination</a><a href="https://avsab.org/resources/position-statements/">AVSAB · Humane training</a></div>`,
  );
  function draw() {
    const [total, ...values] = STUDY[$("mode").value][$("cue").value];
    $("bars").innerHTML = values
      .map((v, i) =>
        bar(
          [t("Toy", "צעצוע"), t("Door", "דלת"), t("Food", "אוכל")][i],
          v,
          total,
        ),
      )
      .join("");
  }
  $("mode").onchange = $("cue").onchange = draw;
  draw();
}
function film() {
  modal(
    t("A familiar word", "מילה מוכרת"),
    `<video id="guide" src="media/guide.mp4" playsinline controls preload="metadata" crossorigin="anonymous"><track kind="captions" label="English" srclang="en" src="media/en.vtt" ${!he ? "default" : ""}><track kind="captions" label="עברית" srclang="he" src="media/he.vtt" ${he ? "default" : ""}></video><div class="row wrapline">${b("try", t("Try a word", "נסו מילה"), "talk", "primary")}<a href="media/guide.mp4" target="_blank">${t("Open video", "פתיחת סרטון")}</a></div>`,
  );
  $("guide").volume = 0.45;
  $("guide")
    .play()
    .catch(() => {});
}
function playClip(pcm) {
  const n = generation;
  Sound.play(pcm, Math.min(level, 0.32), () => {}).catch(() => {
    if (n === generation)
      notify(t("Cannot play this clip.", "לא ניתן להשמיע."));
  });
}
document.addEventListener("input", (e) => {
  if (e.target.id === "volume") {
    level = Number(e.target.value) / 100;
    $("amount").textContent = e.target.value + "%";
  }
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.hash === location.hash) {
    e.preventDefault();
    route();
    return;
  }
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const [action, id, side] = btn.dataset.act.split(":");
  switch (action) {
    case "close":
      close();
      break;
    case "stop":
      Sound.stop();
      $("playing").textContent = t("Stopped", "נעצר");
      break;
    case "dogs":
      dogs();
      break;
    case "switch":
      activate(id);
      break;
    case "rename":
      rename(id);
      break;
    case "removeDog":
      confirmRemoval(
        dogName(state.dogs.find((d) => d.id === id)),
        t(
          "Delete this dog’s profile, recordings and journal from this device?",
          "למחוק מהמכשיר את הפרופיל, ההקלטות והיומן של הכלב הזה?",
        ),
        () => {
          state.dogs = state.dogs.filter((d) => d.id !== id);
          if (!state.dogs.length) state.dogs.push(fresh());
          activate(id === state.active ? state.dogs[0].id : state.active);
        },
      );
      break;
    case "language":
      he = !he;
      pref("lang", he ? "he" : "en");
      url.searchParams.set("lang", he ? "he" : "en");
      url.hash = location.hash;
      history.replaceState(null, "", url);
      close();
      render();
      break;
    case "about":
      about();
      break;
    case "science":
      science();
      break;
    case "film":
      film();
      break;
    case "try":
      close();
      go("talk");
      break;
    case "say":
      askWord(id);
      break;
    case "reply":
      trial.reply = id;
      document
        .querySelectorAll(".picks .pick")
        .forEach((el) => el.setAttribute("aria-pressed", el === btn));
      $("log").disabled = false;
      if (id === "left") {
        Sound.stop();
        $("playing").textContent = t(
          "Stop here and give your dog space.",
          "עצרו ותנו לכלב מרחב.",
        );
      }
      break;
    case "log":
      if (trial.reply) log({ ...trial, note: $("note").value.trim() });
      break;
    case "record":
      record(id);
      break;
    case "add":
      record();
      break;
    case "begin":
      begin();
      break;
    case "finish":
      Sound.finish();
      $("buttons").textContent = t("Reading audio…", "מעבד שמע…");
      break;
    case "preview":
      playClip(clip.pcm);
      break;
    case "sample":
      playClip("voice/" + editing + ".mp3");
      break;
    case "old":
      playClip(dog().voices[editing]);
      break;
    case "again":
      hush();
      clip = null;
      recorder();
      if ($("extra")) $("extra").innerHTML = "";
      break;
    case "use":
      useVoice();
      break;
    case "forget":
      confirmRemoval(
        letters(id),
        t(
          "Remove this recording? Earlier journal entries will stay.",
          "למחוק הקלטה זו? רשומות קודמות יישמרו.",
        ),
        () => {
          delete dog().voices[id];
          dog().custom = dog().custom.filter((c) => c.id !== id);
          persist();
          close();
          panel();
        },
      );
      break;
    case "captureDog":
      listenDialog();
      begin();
      break;
    case "example":
      loadSound(null, true);
      break;
    case "loadVoice": {
      const f = $("voiceFile");
      f.value = "";
      f.onchange = () => {
        if (f.files[0]) loadSound(f.files[0], false, true);
      };
      f.click();
      break;
    }
    case "import": {
      const f = $("upload");
      f.value = "";
      f.onchange = () => {
        if (f.files[0]) loadSound(f.files[0]);
      };
      f.click();
      break;
    }
    case "saveClip":
    case "answer":
      log({
        kind: "clip",
        context: $("context").value,
        note: $("note").value.trim(),
        pcm: clip.pcm,
        features: clip.features,
      });
      if (action === "answer") go("talk");
      break;
    case "choose":
      log({ kind: "choice", reply: id, toyLeft: !!Number(side) });
      modal(
        choices()[id],
        `<p>${id === "play" ? t("Offer a game with the toy.", "הציעו משחק בצעצוע.") : id === "outside" ? t("Offer a safe outing if your dog is comfortable.", "אם הכלב נינוח, הציעו טיול בטוח.") : t("Let your dog be. No need to repeat the choice.", "תנו לכלב לנוח. אין צורך לחזור על הבחירה.")}</p>${b("close", t("Done", "סיום"), "check", "primary")}`,
      );
      break;
    case "hear":
      playClip(getEntry(id).pcm);
      break;
    case "delete":
      confirmRemoval(
        t("Delete entry?", "מחיקת רשומה?"),
        t(
          "This also removes any attached audio from this device.",
          "גם כל הקלטה מצורפת תימחק מהמכשיר.",
        ),
        () => {
          dog().entries = dog().entries.filter((x) => x.id !== id);
          persist();
          close();
          panel();
        },
      );
      break;
    case "wav":
      download(
        "DogChat-" + getEntry(id).date + ".wav",
        Sound.wav(getEntry(id).pcm),
        "audio/wav",
      );
      break;
    case "export":
      download(
        "DogChat-notes.json",
        JSON.stringify(
          {
            dog: dog().name,
            version: 1,
            entries: dog().entries.map(({ pcm, ...rest }) => rest),
          },
          null,
          2,
        ),
        "application/json",
      );
      break;
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (busy) close();
    else if (!$("guide")) hush();
  }
});
window.addEventListener("pagehide", hush);
start();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {}),
  );
}

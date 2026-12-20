// All state stays in the selected dog profile. Old profiles start with four pins.
const groups = () => ({
  all: t("All words", "כל המילים"),
  fun: t("Playtime", "משחקים"),
  go: t("Going out", "יציאות"),
  care: t("Care & rest", "טיפול ומנוחה"),
  food: t("Food", "אוכל"),
  skills: t("Training", "תרגול"),
  social: t("Greetings", "ברכות"),
  mine: t("My recordings", "ההקלטות שלי"),
});
const tiers = () => ({
  tested: t("Response in a study", "תגובה בניסוי"),
  mixed: t("Tested · inconclusive", "נבדק ללא ממצא ברור"),
  observed: t("Button use", "שימוש בלחצנים"),
  reported: t("Owner reports", "דיווחי בעלים"),
  personal: t("Your own word", "מילה אישית"),
});
const tier = (k) => WORDS[k]?.[3] || "personal";
const guidance = (k) =>
  WORDS[k]?.[he ? 5 : 4] ||
  t(
    "Offer the familiar activity that goes with this word.",
    "הציעו את הפעילות המוכרת שמתאימה למילה.",
  );
const pins = () =>
  dog().pins ?? [
    "play",
    "outside",
    "water",
    "bed",
    ...dog().custom.map((c) => c.id),
  ];
function pinWord(k, include) {
  const list = new Set(pins());
  if (include) list.add(k);
  else list.delete(k);
  dog().pins = [...list];
}
const sources = {
  comprehension: [
    "Bastos et al. · PLOS ONE (2024)",
    "https://doi.org/10.1371/journal.pone.0307189",
  ],
  buttons: [
    "Bastos et al. · Scientific Reports (2024)",
    "https://doi.org/10.1038/s41598-024-79517-6",
  ],
  data: [
    "Question 1 · GitHub",
    "https://github.com/znhoughton/Modeling/blob/23b3d2c933d9b72ca7f57cbe66ef247551d0b9fd/Methods/Button%20Combinations/Data/question1_data.csv",
  ],
  report: [
    "Reeve & Jacques (2022)",
    "https://doi.org/10.1016/j.applanim.2021.105513",
  ],
  object: ["Boros et al. (2024)", "https://doi.org/10.1016/j.cub.2024.02.029"],
  showing: ["Miklósi et al. (2000)", "https://real.mtak.hu/3674/"],
  gesture: [
    "Worsley & O’Hara (2018)",
    "https://doi.org/10.1007/s10071-018-1181-3",
  ],
  bark: ["Molnár et al. (2009)", "https://pubmed.ncbi.nlm.nih.gov/19596426/"],
  training: ["AVSAB", "https://avsab.org/resources/position-statements/"],
};
function cite(...keys) {
  return (
    '<div class="refs">' +
    keys
      .map(
        (k) =>
          `<a dir="ltr" href="${sources[k][1]}" rel="noopener" target="_blank">${sources[k][0]}</a>`,
      )
      .join("") +
    "</div>"
  );
}
function evidence(k) {
  let text = {
    tested:
      t(
        "Dogs familiar with soundboards showed more activity related to play or going outside after hearing a word from the corresponding group. The study grouped variants together.",
        "כלבים שהכירו לוחות מילים הגיבו יותר במשחק או בהתנהגות הקשורה ליציאה לאחר ששמעו מילה מהקבוצה המתאימה. החוקרים בדקו כמה ניסוחים יחד.",
      ) + cite("comprehension"),
    mixed:
      t(
        "Food words were tested together. The study found no clear increase in food-directed behavior after those words.",
        "מילות אוכל נבדקו כקבוצה. לא נמצאה עלייה ברורה בהתנהגות שקשורה לאוכל בעקבותיהן.",
      ) + cite("comprehension"),
    observed: t(
      "Researchers logged use of a related button concept. Its label could differ between homes. A press alone cannot tell us the dog’s intent.",
      "החוקרים תיעדו שימוש בלחצן הקשור למושג הזה. הניסוח השתנה מבית לבית. לחיצה לבדה לא מגלה מה הייתה הכוונה.",
    ),
    reported:
      t(
        "This is a household cue based on owner reports. The survey measured what people observed, without testing each dog in a controlled setting.",
        "זו דוגמה ביתית לפי דיווחים של בעלי כלבים. הסקר תיעד מה ראו בבית ללא ניסוי מבוקר לכל כלב.",
      ) + cite("report"),
    personal: t(
      "You added this word for this dog. It has no assigned study result.",
      "הוספתם את המילה לפרופיל הזה. לא שויכה לה תוצאת מחקר.",
    ),
  }[tier(k)];
  if (BUTTONS[k]) {
    const [concept, n, count] = BUTTONS[k];
    text += `<div class="sourceCount"><bdi>${concept}</bdi><p>${t(`${count.toLocaleString("en")} recorded dog presses across ${n} of 88 household IDs with this concept listed in the public table.`, `בטבלה הפומבית תועדו ${count.toLocaleString("en")} לחיצות של כלבים. המושג מופיע אצל ${n} מתוך 88 מזהי משקי בית.`)}</p>${cite("buttons", "data")}</div>`;
  }
  return `<div class="proof"><strong>${tiers()[tier(k)]}</strong><div class="proofText">${text}</div><p class="small">${t("The prompts and Hebrew wording are DogChat suggestions. The studies didn’t test this app.", "ההצעות והניסוחים בעברית נכתבו עבור האתר. המחקרים לא בדקו את האפליקציה.")}</p></div>`;
}
function researchGuide() {
  return `<h3>${t("Where the words come from", "מאיפה באו המילים")}</h3>
<p>${t("The 48 examples combine controlled tests, observed button use and owner surveys. Tap a word’s information button to see its source. Food words showed no clear effect in the controlled study.", "48 הדוגמאות מבוססות על ניסויים, תיעוד לחיצות וסקרי בעלים. לחצו על כפתור המידע של כל מילה למקור שלה. למילות אוכל לא נמצאה השפעה ברורה בניסוי המבוקר.")}</p>
<p>${t("The button study covered 152 dogs. We matched 39 cues to concepts in its public Question 1 table, which has 88 household IDs. Counts sum reported spontaneous dog presses across buttons, including repeat presses. Labels vary. The counts don’t measure comprehension.", "מחקר הלחצנים כלל 152 כלבים. התאמנו 39 מילים למושגים בטבלה הפומבית של שאלה 1, שבה 88 מזהי משקי בית. הספירה כוללת לחיצות ספונטניות מדווחות, גם חוזרות. הניסוח משתנה. הספירה לא מודדת הבנה.")}</p>${cite("buttons", "data")}
<p>${t("In a survey of 165 owners the average was 89 reported words per dog, with wide variation. A separate brain activity study found evidence of expectations about familiar objects. Try the name your dog hears for a real toy at home.", "בסקר של 165 בעלים דווח על 89 מילים בממוצע לכלב, עם שונות גדולה. מחקר נפרד על פעילות מוחית מצא עדות לציפיות לגבי חפצים מוכרים. נסו את השם שבו אתם משתמשים בבית לצעצוע אמיתי.")}</p>${cite("report", "object")}
<h3>${t("Why start with a gesture?", "למה להתחיל במחווה?")}</h3>
<p>${t("Dogs sometimes alternate their gaze between a person and an object. Studies of gestures inspired the Listen prompts. We suggest a possible activity for you to offer. Watch what your dog does next. The word suggestions, choice game and switch mode are untested.", "כלבים לפעמים מעבירים מבט בין אדם לחפץ. מחקרי מחוות נתנו השראה להצעות בלשונית ההקשבה. הציעו פעילות ובדקו מה הכלב עושה בהמשך. ההצעות, משחק הבחירה ומצב המתגים לא נבדקו בניסוי.")}</p>${cite("showing", "gesture")}
<p>${t("Dogs can distinguish some barks by caller and situation. We use your description of the situation to suggest a response. The sound comparison never selects a word.", "כלבים מבחינים בין נביחות לפי הכלב והמצב. הצעת מענה מבוססת על התיאור שלכם בלבד. ההשוואה הקולית לא בוחרת מילה.")}</p>${cite("bark")}
<p>${t("Use rewards and short, voluntary interactions. Never delay water, meals, rest or bathroom breaks to get a response. Stop if your dog freezes, stiffens or avoids you.", "השתמשו בתגמולים ובמפגשים קצרים ומרצון. אל תעכבו מים, אוכל, מנוחה או יציאה לצרכים כדי לקבל תגובה. אם הכלב קופא, נדרך או מתרחק, עצרו.")}</p>${cite("training")}`;
}
let shelf = "all",
  query = "",
  direct = false;
const hebrewVoice = () =>
  window.speechSynthesis
    ?.getVoices?.()
    .find((v) => v.localService && /^(he|iw)(-|_|$)/i.test(v.lang));
function playMode(k) {
  if (direct) return "live";
  if (dog().voices[k]) return "own";
  if (!WORDS[k]) return "live";
  return !he ? "demo" : hebrewVoice() ? "he" : "live";
}
const modeNames = () => ({
  stopped: t("Playback stopped", "ההשמעה נעצרה"),
  own: t("My voice", "בקול שלי"),
  demo: t("English sample", "דוגמה באנגלית"),
  he: t("Device voice · Hebrew", "קול המכשיר בעברית"),
  live: t("Say it aloud", "אמרו בקול"),
});
function board() {
  const list = pins().filter((k) => Object.hasOwn(names(), k));
  return `<div class="heading talkHead"><div><h2>${t("Soundboard", "לוח מילים")}</h2><p>${t("Choose something you can offer now. Say it once and watch.", "בחרו פעילות שאפשר להציע עכשיו. אמרו פעם אחת והמתינו לתגובה.")}</p></div>${volume()}</div>
<div class="boardtools"><div class="switcher">${b("mode:play", t("Play audio", "השמעה"), "volume", "", `aria-pressed="${!direct}"`)}${b("mode:live", t("I’ll say it", "אומר בעצמי"), "talk", "", `aria-pressed="${direct}"`)}</div>
${b("library", t("All 48 words", "כל 48 המילים"), "journal", "primary")}</div>
${he && !direct && !hebrewVoice() ? '<p class="small languageHint">אין קול עברי מקומי זמין. הקליטו את המילה או אמרו אותה בעצמכם.</p>' : ""}
<div class="tiles">${list
    .map(
      (
        k,
      ) => `<article class="tile ${k in base() ? k : "mine " + (WORDS[k]?.[2] || "")}">
${b("info:" + k, "", "info", "info", label(t("About", "מידע על") + " " + names()[k]))}
<button class="say" data-act="say:${k}" aria-label="${modeNames()[playMode(k)]} · ${letters(k)}">${art(k)}<span>${I(playMode(k) === "live" ? "talk" : "play", 16)}<bdi>${letters(k)}</bdi></span></button>
${b("record:" + k, dog().voices[k] ? t("My voice", "בקול שלי") : t("Record voice", "הקלטת קול"), "mic", "rec" + (dog().voices[k] ? " own" : ""), label(t("Record voice", "הקלטת קול") + " · " + names()[k]))}</article>`,
    )
    .join("")}</div>
${list.length ? "" : b("library", t("Choose your first word", "בחרו מילה ראשונה"), "plus", "soft")}
<div class="row under">${b("add", t("Add a word", "הוספת מילה"), "plus", "outline")}<p>${t("Use low volume. Stop if your dog stiffens or moves away.", "התחילו בעוצמה נמוכה. אם הכלב נדרך או מתרחק, עצרו.")}</p></div>
<div class="otherway"><div><h3>${t("Did your dog start it?", "הכלב פנה אליכם?")}</h3><p>${t("Start with a glance, a toy or a sound.", "התחילו ממבט, מצעצוע או מצליל.")}</p></div><a href="#listen" class="primary">${I("listen")}${t("Help me reply", "איך לענות")}</a></div>
<details><summary>${t("Trying this for the first time?", "בפעם הראשונה?")}</summary><p>${t("Tap Play just before a game. Pause without pointing, then offer a toy. Try the word you say at home in your usual voice. A synthetic example may sound unfamiliar.", "לחצו על ״לשחק״ לפני משחק. המתינו בלי להצביע ואז הציעו צעצוע. השתמשו במילה ובקול הרגילים בבית. דוגמה ממוחשבת עלולה להישמע לא מוכרת.")}</p><p>${t("Never delay meals, water, rest or an outing to get a response. Keep the phone in your hands.", "אל תעכבו מזון, מים, מנוחה או יציאה כדי לקבל תגובה. החזיקו את הטלפון אצלכם.")}</p>${b("science", t("See the research", "למחקר"), "journal", "plain")}</details>`;
}
function directory(reset = false) {
  if (reset) {
    query = "";
    shelf = "all";
  }
  modal(
    t("Word library", "ספריית מילים"),
    `<p>${t("Open a word for an example, its source and what to do next. Pin favorites to this dog’s board.", "פתחו מילה לדוגמה, למקור ולהצעת פעולה. הוסיפו מילים שימושיות ללוח של הכלב הזה.")}</p>
 <div class="searchbar"><input id="lookup" type="search" dir="auto" value="${esc(query)}" ${label(t("Find a word", "חיפוש מילה"))} placeholder="${t("Find a word", "חיפוש בעברית או באנגלית")}"><select id="shelf" ${label(t("Group", "קבוצה"))}>${Object.entries(
   groups(),
 )
   .map(
     ([k, n]) =>
       `<option value="${k}" ${k === shelf ? "selected" : ""}>${n}</option>`,
   )
   .join("")}</select></div><div id="results"></div>`,
    true,
  );
  $("lookup").oninput = () => {
    query = $("lookup").value;
    results();
  };
  $("shelf").onchange = () => {
    shelf = $("shelf").value;
    results();
  };
  results();
}
function results() {
  const items = Object.entries(names()).filter(
    ([k, n]) =>
      (shelf === "all" ||
        (shelf === "mine" ? dog().voices[k] : WORDS[k]?.[2] === shelf)) &&
      [n, ...(WORDS[k]?.slice(0, 2) || [])].some((s) =>
        s.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  $("results").innerHTML =
    `<div class="small" role="status">${t("Words found", "מילים שנמצאו")} · ${items.length}</div>` +
    items
      .map(
        ([k, n]) =>
          `<div class="wordRow"><button data-act="detail:${k}">${art(k)}<span><bdi>${esc(n)}</bdi><small>${tiers()[tier(k)]}</small></span></button>${pinButton(k)}</div>`,
      )
      .join("") +
    b("add", t("Record a new word", "הקלטת מילה חדשה"), "mic", "plain");
}
function pinButton(k) {
  const on = pins().includes(k);
  return b(
    "pin:" + k,
    on ? t("Pinned", "בלוח") : t("Pin", "ללוח"),
    on ? "check" : "plus",
    on ? "soft" : "outline",
    `aria-pressed="${on}" aria-label="${t("Pin to board", "הוספה ללוח")} · ${letters(k)}"`,
  );
}
function wordInfo(k, fromList = false) {
  const history = dog().entries.filter((x) => x.kind === "word" && x.k === k);
  modal(
    `<span class="wordTitle">${art(k)}${letters(k)}</span>`,
    `<p>${guidance(k)}</p><div class="row wrapline">${b("say:" + k, modeNames()[playMode(k)], playMode(k) === "live" ? "talk" : "play", "primary")}${b("record:" + k, t("Record voice", "הקלטת קול"), "mic", "outline")}${pinButton(k)}</div>
 ${
   history.length
     ? `<h3>${t("Your observations", "התצפיות שלכם")} · ${history.length}</h3>${Object.entries(
         replies(),
       )
         .map(([r, name]) => {
           const n = history.filter((e) => e.reply === r).length;
           return n ? bar(name, n, history.length) : "";
         })
         .join("")}`
     : ""
 }
 ${evidence(k)}
 ${b(fromList ? "backList" : "library", t("Word library", "ספריית מילים"), "journal", "plain")}`,
  );
}

// Routes are suggestions based on the user's observation. Audio never picks a route.
const signals = () => ({
  toy: [
    t("Brought a toy", "הביא צעצוע"),
    ["play", "fetch", "tug"],
    t(
      "Put a toy down within reach and see whether your dog comes back for a game.",
      "הניחו צעצוע קרוב ובדקו אם הכלב חוזר לשחק.",
    ),
  ],
  door: [
    t("Looked between me and the door", "הביט בי ובדלת לסירוגין"),
    ["outside", "walk", "potty"],
    t(
      "Check for a needed bathroom break first. If it’s safe to go out, offer a familiar word.",
      "בדקו קודם אם יש צורך ביציאה לצרכים. אם אפשר לצאת בבטחה, הציעו מילה מוכרת.",
    ),
  ],
  bowl: [
    t("Went to the bowl", "ניגש לקערה"),
    ["water", "food"],
    t(
      "Check for fresh water now. Offer food on the usual schedule.",
      "ודאו מיד שיש מים טריים. הציעו אוכל בזמן הרגיל.",
    ),
  ],
  gaze: [
    t("Looked back and forth", "העביר מבט ביני לבין חפץ"),
    ["help", "find"],
    t(
      "Follow the direction of the glance. Look for something out of reach. Check that it’s safe first.",
      "עקבו אחרי כיוון המבט. חפשו חפץ מחוץ להישג יד ובדקו אם הוא בטוח.",
    ),
  ],
  touch: [
    t("Nudged my hand", "נגע ביד שלי"),
    ["scratches", "cuddle"],
    t(
      "Offer an open hand without reaching. Let your dog decide whether to come closer.",
      "הציעו כף יד פתוחה בלי להתקרב. תנו לכלב לבחור אם להתקרב.",
    ),
  ],
  rest: [
    t("Turned away or froze", "התרחק או קפא"),
    [],
    t(
      "Stop here. Give your dog space and a clear way to leave. No sound or touch is needed.",
      "עצרו כאן. תנו לכלב מרחב ודרך פנויה להתרחק. אין צורך בצליל או במגע.",
    ),
  ],
  uncertain: [
    t("I’m unsure", "לא ברור לי"),
    [],
    t(
      "Pause and check the surroundings. If your dog is relaxed, you can offer two familiar objects in Choice. It’s fine to do nothing.",
      "עצרו ובדקו את הסביבה. אם הכלב נינוח, אפשר להציע שני חפצים מוכרים בלשונית הבחירה. מותר גם לא לעשות דבר.",
    ),
  ],
});
const outcomes = () => ({
  joined: t("Joined in", "הצטרף לפעילות"),
  stayed: t("No clear change", "אין שינוי ברור"),
  declined: t("Moved away", "התרחק"),
  skipped: t("Didn’t offer", "לא הצעתי"),
});
function signalPanel() {
  return `<div class="heading"><div><h2>${t("Your dog’s turn", "עכשיו תור הכלב")}</h2><p>${t("What did you notice? Choose a sign to get ideas for how to respond.", "מה שמתם לב שקרה? בחרו סימן כדי לקבל רעיונות למענה.")}</p></div></div>
 <div class="signs">${Object.entries(signals())
   .map(([k, [name]]) =>
     b(
       "sign:" + k,
       name,
       {
         toy: "toy",
         door: "door",
         bowl: "bowl",
         gaze: "eye",
         touch: "paw",
         rest: "stop",
         uncertain: "help",
       }[k],
       "signal",
     ),
   )
   .join("")}</div>
 <p class="small">${t("A gesture can have several explanations. You can also start with a sound below.", "למחווה יכולות להיות כמה סיבות. אפשר להתחיל גם בהקלטת צליל למטה.")}</p>`;
}
function signalName(seed) {
  if (seed.signal) return signals()[seed.signal][0];
  if (seed.context)
    return t("Sound", "צליל") + " · " + contexts()[seed.context];
  if (seed.switchKey) return t("Switch", "מתג") + " " + seed.switchKey;
  if (seed.choice) return choices()[seed.choice];
  return "";
}
function sameStart(e, s) {
  return ["context", "signal", "switchKey", "choice"].every(
    (x) => e[x] === s[x],
  );
}
function suggest(seed) {
  const part =
    seed.signal ||
    {
      play: "toy",
      outside: "door",
      food: "bowl",
      rest: "rest",
      visitor: "uncertain",
      unknown: "uncertain",
    }[seed.context];
  const [, list, advice] = signals()[part];
  const past = dog().entries.filter(
    (e) =>
      e.kind === "word" &&
      sameStart(e, seed) &&
      e.outcome &&
      e.outcome !== "skipped",
  );
  const rows = [...new Set(past.map((e) => e.k))]
    .map((k) => {
      const group = past.filter((e) => e.k === k);
      return bar(
        esc(group[0].word),
        group.filter((e) => e.outcome === "joined").length,
        group.length,
      );
    })
    .join("");
  modal(
    signalName(seed),
    `<p>${seed.context ? t("Suggestions follow your description of the setting. ", "לפי המצב שבחרתם בלבד. ") : ""}${seed.context === "rest" ? t("Let a resting dog rest.", "אפשרו לכלב להמשיך לנוח.") : advice}</p>
 ${list.length ? `<h3>${t("Offer one familiar word", "הציעו מילה מוכרת אחת")}</h3><div class="options">${list.map((k) => b("offer:" + k, `<span>${letters(k)}<small>${modeNames()[playMode(k)]}</small></span>`, playMode(k) === "live" ? "talk" : "play", "soft")).join("")}</div>` : ""}
 ${part === "uncertain" ? b("game", titles().choice, "choice", "soft") : ""}
 ${part !== "rest" ? `<div class="row"><select id="otherOffer" ${label(t("Another word", "מילה אחרת"))}><option value="">${t("Another word…", "מילה אחרת…")}</option>${wordOptions("")}</select>${b("otherOffer", t("Offer", "להציע"), "talk", "outline", 'disabled id="sendOther"')}</div>` : ""}
 ${rows ? `<div class="match"><strong>${t("After the same sign", "אחרי אותו סימן")}</strong><p>${t("Joined in / offers you logged", "הצטרפות לפעילות מתוך ההצעות שתיעדתם")}</p>${rows}</div>` : ""}
 <div class="row wrapline">${seed.signal ? b("endSignal", t("Save without a word", "שמירה בלי מילה"), "check", "primary") : ""}${b("close", t("Finish", "סיום"), "", "plain")}</div>`,
  );
  if ($("otherOffer"))
    $("otherOffer").onchange = () =>
      ($("sendOther").disabled = !$("otherOffer").value);
  trial = seed;
}
function wordOptions(selected) {
  return Object.entries(names())
    .map(
      ([k, n]) =>
        `<option value="${k}" ${k === selected ? "selected" : ""}>${esc(n)}</option>`,
    )
    .join("");
}
function playHebrew(k, done, fail) {
  const synth = window.speechSynthesis;
  const voice = hebrewVoice();
  if (!synth || !voice) {
    fail();
    return;
  }
  const u = new SpeechSynthesisUtterance(names()[k]);
  u.voice = voice;
  u.lang = voice.lang;
  u.volume = level;
  u.rate = 0.9;
  u.onend = done;
  u.onerror = fail;
  speaking = true;
  synth.speak(u);
}
let speaking = false;
function stopSpeech() {
  if (speaking) {
    speaking = false;
    window.speechSynthesis?.cancel();
  }
}
function converse(k, seed = {}) {
  const source = playMode(k);
  const start = signalName(seed);
  const title = `<span class="wordTitle">${art(k)}<bdi>${letters(k)}</bdi></span>`;
  modal(
    title,
    `${start ? `<small>${start}</small>` : ""}<div id="playing" role="status"></div>
 <p>${t("Pause without pointing. Watch the first response.", "המתינו בלי להצביע ושימו לב לתגובה הראשונה.")}</p>
 <div class="picks responses">${Object.entries(replies())
   .map(([r, name]) =>
     b("reply:" + r, name, "", "pick", 'aria-pressed="false"'),
   )
   .join("")}</div>
 <div id="follow" aria-live="polite">${guidance(k)}</div>
 <div class="row end">${b("close", t("Skip", "דילוג"), "", "plain")}${b("log", t("Next", "המשך"), "check", "primary", 'id="log" disabled')}</div>`,
  );
  trial = {
    ...seed,
    kind: "word",
    k,
    word: names()[k],
    source,
    lang: he ? "he" : "en",
  };
  speakOnce(k, source);
}
function speakOnce(k, source, after = t("Your dog’s turn", "עכשיו תור הכלב")) {
  const n = generation;
  function live() {
    if (n !== generation) return;
    trial.source = "live";
    $("playing").textContent =
      (source === "live" ? "" : t("No audio. ", "אין שמע. ")) +
      t("Say it once in your own voice.", "אמרו פעם אחת בקול שלכם.");
  }
  if (source === "live") {
    live();
    return;
  }
  $("playing").innerHTML = b(
    "stop",
    t("Stop sound", "עצירת שמע"),
    "stop",
    "plain",
  );
  function done() {
    if (n === generation)
      $("playing").textContent = modeNames()[source] + " · " + after;
  }
  if (source === "he") {
    try {
      playHebrew(k, done, live);
    } catch {
      live();
    }
    return;
  }
  Sound.play(dog().voices[k] || "voice/" + k + ".mp3", level, done).catch(live);
}
function firstReply(id, btn) {
  trial.reply = id;
  sheet
    .querySelectorAll(".responses .pick")
    .forEach((el) => el.setAttribute("aria-pressed", el === btn));
  $("log").disabled = false;
  if (id === "left") {
    hush();
    $("playing").textContent = t("Stop here", "עצרו כאן");
  }
  $("follow").textContent =
    id === "left"
      ? t(
          "Give your dog room to leave. End the interaction.",
          "תנו לכלב מרחב להתרחק וסיימו את המפגש.",
        )
      : guidance(trial.k);
}
function followThrough() {
  const ended = trial.reply === "left";
  modal(
    letters(trial.k),
    `<p class="small">${t("First response", "תגובה ראשונה")} · ${replies()[trial.reply]}</p><div id="follow">${ended ? t("Stop and give your dog space.", "עצרו ותנו לכלב מרחב.") : guidance(trial.k)}</div>
 ${
   ended
     ? ""
     : `<h3>${t("What happened next?", "מה קרה אחר כך?")}</h3>
 <div class="picks">${Object.entries(outcomes())
   .map(([o, name]) =>
     b("outcome:" + o, name, "", "pick", 'aria-pressed="false"'),
   )
   .join("")}</div>`
 }
 <p class="small" id="after" role="status">${t("No need to repeat the word. Stop if your dog moves away or freezes.", "אין צורך לחזור על המילה. אם הכלב מתרחק או קופא, עצרו.")}</p>
 <input id="note" maxlength="160" placeholder="${t("Optional note", "הערה (לא חובה)")}" ${label(t("Note", "הערה"))}>
 <div class="row end wrapline">${b("saveWord", t("Save conversation", "שמירת שיחה"), "check", "primary")}</div>`,
  );
  if (ended) trial.outcome = "skipped";
}
function nextStep(id, btn) {
  trial.outcome = id;
  sheet
    .querySelectorAll(".pick")
    .forEach((el) => el.setAttribute("aria-pressed", el === btn));
  $("after").textContent =
    id === "joined"
      ? t(
          "Let your dog set the pace. Pause occasionally to see if they want to continue.",
          "המשיכו בקצב של הכלב. עצרו מדי פעם ובדקו אם הוא רוצה להמשיך.",
        )
      : t(
          "Leave it there and give your dog space. No need to ask again.",
          "סיימו כאן ותנו לכלב מרחב. אין צורך לשאול שוב.",
        );
}

// Optional keyboard-emulating switches. Handle one key only, with explicit arming for each turn.
let switchesArmed = false;
function switches() {
  const pair = dog().pair || ["play", "outside"];
  modal(
    t("Two speaking buttons", "שני לחצנים מדברים"),
    `<p>${t("Connect two dog-safe floor switches that send keyboard keys 1 and 2. Choose two familiar words you can act on. Keep the phone and cables out of reach.", "חברו שני מתגי רצפה בטוחים לכלבים ששולחים את מקשי הספרות 1 ו־2. בחרו שתי מילים מוכרות שאפשר לממש. הרחיקו את הטלפון והכבלים.")}</p>
 <p>${t("Keep each switch in a consistent place. Demonstrate its word, then do the activity. Let your dog decide whether to approach. Never guide a paw.", "השאירו כל מתג במקום קבוע. הדגימו את המילה ואז בצעו את הפעילות. תנו לכלב לבחור אם לגשת. אל תכוונו את כף הרגל שלו.")}</p>
 <div id="keyPair">${[1, 2].map((i) => `<label><kbd>${i}</kbd><select id="key${i}">${wordOptions(pair[i - 1])}</select></label>`).join("")}</div>
 <p class="small" id="readyText" role="status"></p>
 <div class="row wrapline">${b("arm", t("Listen for one press", "המתנה ללחיצה אחת"), "listen", "primary", 'id="arm"')}${b("close", t("Cancel", "ביטול"), "", "plain")}</div>`,
  );
  function validate() {
    const keys = [$("key1").value, $("key2").value];
    const error =
      keys[0] === keys[1]
        ? t("Use two different words.", "בחרו מילים שונות.")
        : keys.some((k) => playMode(k) === "live")
          ? t(
              "Choose audio playback on the board and record any missing voices first.",
              "בחרו השמעה בלוח והקליטו קודם את המילים שחסר להן קול.",
            )
          : "";
    $("readyText").textContent =
      error ||
      t(
        "Only the next press plays a word. A press can be accidental.",
        "רק הלחיצה הבאה תשמיע מילה. לחיצה יכולה להיות מקרית.",
      );
    $("arm").disabled = !!error;
  }
  $("key1").onchange = $("key2").onchange = validate;
  validate();
}
function arm() {
  if ($("arm").disabled) return;
  dog().pair = [$("key1").value, $("key2").value];
  persist();
  try {
    Sound.init?.();
  } catch {}
  modal(
    t("Waiting for one press", "בהמתנה ללחיצה אחת"),
    `<div class="waiting">${dog()
      .pair.map(
        (k, i) => `<div><kbd>${i + 1}</kbd><bdi>${letters(k)}</bdi></div>`,
      )
      .join("")}</div>
 <p>${t("Keep this window open. Stop if your dog walks away. No response is fine.", "השאירו את החלון פתוח. עצרו אם הכלב מתרחק. גם ללא לחיצה זה בסדר.")}</p>
 ${b("close", t("Stop waiting", "הפסקת המתנה"), "stop", "primary")}`,
  );
  switchesArmed = true;
}
document.addEventListener("keydown", (e) => {
  if (
    !switchesArmed ||
    !sheet.open ||
    document.hidden ||
    e.repeat ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey ||
    !["1", "2"].includes(e.key)
  )
    return;
  e.preventDefault();
  switchesArmed = false;
  converse(dog().pair[Number(e.key) - 1], { switchKey: e.key });
});
window.addEventListener("blur", () => {
  if (switchesArmed) close();
});
function boardAction(action, id, btn) {
  switch (action) {
    case "library":
      directory(true);
      break;
    case "backList":
      directory();
      break;
    case "detail":
      wordInfo(id, true);
      break;
    case "info":
      wordInfo(id);
      break;
    case "pin": {
      const y = sheet.scrollTop;
      pinWord(id, !pins().includes(id));
      persist();
      panel();
      btn.outerHTML = pinButton(id);
      sheet.scrollTop = y;
      break;
    }
    case "mode":
      direct = id === "live";
      panel();
      break;
    case "sign":
      suggest({ signal: id });
      break;
    case "endSignal":
      log({ ...trial, kind: "sign" });
      break;
    case "offer":
      converse(id, trial);
      break;
    case "otherOffer":
      if ($("otherOffer").value) converse($("otherOffer").value, trial);
      break;
    case "game":
      close();
      go("choice");
      break;
    case "switches":
      switches();
      break;
    case "arm":
      arm();
      break;
    case "outcome":
      nextStep(id, btn);
      break;
    case "saveWord":
      log({ ...trial, note: $("note").value.trim() });
      break;
    case "choiceOffer":
      converse(id, { choice: id });
      break;
  }
}

// A short voluntary game. The dog never needs to touch the screen.
function gameIntro() {
  modal(
    t("Play together", "משחק משותף"),
    `<div class="gamepic">${art("play")}</div>
 <p>${t("Have a favorite toy ready. Keep your phone in your hand at low volume. You’ll invite your dog to play, pause the game and see if they come back.", "הכינו צעצוע אהוב. החזיקו את הטלפון ביד בעוצמה נמוכה. נזמין את הכלב למשחק, נעצור לרגע ונראה אם הוא חוזר.")}</p>
 <p class="small">${t("Use the words your dog knows. If a word is new, say it just before the activity. Stop at any sign of discomfort.", "השתמשו במילים שהכלב מכיר. מילה חדשה אומרים ממש לפני הפעילות. עצרו עם כל סימן לאי נוחות.")}</p>
 <div class="gameButtons">
 ${playMode("play") !== "live" ? b("round:play:audio", modeNames()[playMode("play")] + " · " + letters("play"), "play", "primary") : ""}
 ${b("round:play:live", t("I’ll say it myself", "אומר בעצמי"), "talk", playMode("play") === "live" ? "primary" : "outline")}
 ${b("openBoard", t("Choose a different word", "בחירת מילה אחרת"), "journal", "plain")}</div>`,
  );
}
function gameRound(stage, mode) {
  const k = stage === "pause" ? "more" : stage;
  const stop = b(
    "round:stop",
    t("Stop quietly", "עצירה בשקט"),
    "stop",
    "outline",
  );
  const name = {
    play: t("Invite", "הזמנה"),
    pause: t("Pause and watch", "עוצרים ומתבוננים"),
    more: t("Another round", "עוד סיבוב"),
    done: t("Finish", "סיום"),
    stop: t("Give them space", "נותנים מרחב"),
  }[stage];
  const message = {
    play: t(
      "Offer the toy and wait. If your dog joins in, play for a little while, then pause and keep the toy still.",
      "הציעו את הצעצוע והמתינו. אם הכלב מצטרף, שחקו קצת ואז עצרו והחזיקו את הצעצוע ללא תנועה.",
    ),
    pause: t(
      "Wait without calling or pointing. Does your dog bring the toy back or actively try to restart the game?",
      "חכו בלי לקרוא או להצביע. האם הכלב מביא את הצעצוע בחזרה או מנסה לחדש את המשחק?",
    ),
    more: t(
      "Resume the game for a short round. Pause again before deciding whether to continue.",
      "שחקו עוד קצת. עצרו שוב וראו אם הכלב מעוניין להמשיך.",
    ),
    done: t(
      "Set the toy down and take a break. Give your dog room to settle.",
      "הניחו את הצעצוע וצאו להפסקה. אפשרו לכלב לנוח.",
    ),
    stop: t(
      "The game ends here. Give your dog space. There’s no need for another sound or a second invitation.",
      "המשחק הסתיים. תנו לכלב מרחב. אין צורך להשמיע צליל נוסף או להזמין שוב.",
    ),
  }[stage];
  const next = (id) => (mode === "live" ? "live" : playMode(id));
  const actions = {
    play:
      b(
        "round:pause:" + mode,
        t("We played and paused", "שיחקנו ועצרנו"),
        "check",
        "primary",
      ) + stop,
    pause:
      b(
        "round:more:" + mode,
        t("Came back", "חזר לשחק") + " · " + letters("more"),
        next("more") === "live" ? "talk" : "play",
        "primary",
      ) +
      b(
        "round:done:" + mode,
        t("I’m ending the game", "אני רוצה לסיים") + " · " + letters("done"),
        next("done") === "live" ? "talk" : "play",
        "soft",
      ) +
      stop,
    more:
      b(
        "round:pause:" + mode,
        t("We paused again", "עצרנו שוב"),
        "check",
        "primary",
      ) + stop,
  };
  const prompt = ["play", "more", "done"].includes(stage);
  modal(
    name,
    `<div class="gamepic">${art(["stop", "done"].includes(stage) ? "bed" : "play")}${prompt ? `<h3>${letters(k)}</h3>` : ""}</div>
 ${prompt ? '<div id="playing" role="status"></div>' : ""}
 <p>${message}</p>
 ${actions[stage] ? `<p class="small">${t("If your dog turns away, freezes or doesn’t engage, stop quietly.", "אם הכלב מתרחק, קופא או לא מצטרף, עצרו בשקט.")}</p>` : ""}
 <div class="gameButtons">${actions[stage] || b("close", t("Done", "סיום"), "check", "primary")}</div>`,
  );
  if (prompt) {
    trial = { source: next(k) };
    speakOnce(
      k,
      trial.source,
      stage === "done" ? t("Time for a break", "זמן להפסקה") : undefined,
    );
  }
}

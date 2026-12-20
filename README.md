# DogChat

[Open DogChat](https://yonidavidson.github.io/dogchat/) · [עברית](https://yonidavidson.github.io/dogchat/?lang=he) · [Watch the 67-second guide](https://yonidavidson.github.io/dogchat/media/guide.mp4) · [Explore the evidence](https://yonidavidson.github.io/dogchat/#research)

[![A golden terrier listening in a sunlit grove](dist/media/meadow.webp)](https://yonidavidson.github.io/dogchat/)

[Play together](https://yonidavidson.github.io/dogchat/#play) · [משחק משותף](https://yonidavidson.github.io/dogchat/?lang=he#play) · [Word library](https://yonidavidson.github.io/dogchat/#words) · [Respond to a gesture](https://yonidavidson.github.io/dogchat/#listen)

DogChat helps you pair familiar words with real activities and pay attention to what your dog does next. Inspired by [BatChat](https://yonidavidson.github.io/batchat/).

## Start with a game

Have a favorite toy ready. In **Play together**, choose an audio example or say your usual word for play. Offer the toy. If your dog joins in, play for a short while and pause. If your dog actively restarts the game, try **More** and resume. Use **All done** when you want to end an enjoyable game. If your dog loses interest, turns away, freezes or stiffens, choose **Stop quietly** and give them space. The game has no timer and makes no journal entry.

## Start with your dog

- **Listen** lets you pick a gesture, such as bringing a toy or glancing between you and a door. Check the surroundings first. Choose a familiar word only if you can offer that activity. You can save the observation without playing anything. When the same sign comes up again, DogChat shows how often your dog joined in after different offers you logged.
- **Save a sound** records up to six seconds or opens an audio file. Choose the setting before you tap **Save & reply**. Suggestions come from the setting you select. The microphone supplies no word or emotion label. After the first saved clip you can compare with the closest earlier clip for this dog. Play clips away from the dog.
- **Choice game** works without extra equipment. Set a familiar toy and leash apart, at equal distances. Step back without pointing. Record the first approach, neither, or unclear. The layout swaps sides between rounds. Offer the chosen activity if your dog is comfortable. A familiar word can accompany the activity.
- **Two physical switches** is optional. Use two dog-safe floor switches configured to send the standard keyboard characters 1 and 2. Keep each switch in its usual position. Demonstrate the word and corresponding activity. Choose two different playable cues and tap **Listen for one press**. One keydown plays one cue, disarms input and opens the observation screen. Focus loss or cancellation disarms the switches. The app cannot tell a deliberate press from an accidental one. The phone stays in your hands.

## Build a shared vocabulary

1. Choose **My dog** to name or switch profiles. Start with one dog, in a quiet place, at low volume.
2. In **Talk**, tap **All 48 words**. Search in English or Hebrew, filter by activity and pin a few familiar words. Tap a word in the library or its information icon on the board for the action, evidence and prior responses. **Add a word** lets you record any phrase. A new recording pins that word.
3. Select **I’ll say it** for direct speech or **Play audio** for playback. Your recording for that dog takes priority in both languages. English includes 48 synthetic samples. Hebrew uses an installed local Hebrew speech voice when available, otherwise the app prompts you to speak. Record the exact words and intonation you use at home, including the gendered forms your dog knows.
4. Say the word once before the activity and watch without pointing. You can record the first response and what happened when you followed through, including no change. Skip logging whenever you like.
5. **Journal** reports first responses and participation separately. Participation uses only offers with an outcome of joined, no clear change or moved away. Skipped and unreported outcomes stay out of that denominator. JSON export includes observations, switches and any linked clip IDs. Download individual clips as WAV files.

Never withhold food, water, rest or a needed outing to elicit a response. Avoid startling or provoking a dog. Never ask a dog to interact physically with the screen. See [AVSAB's position on humane training](https://avsab.org/resources/position-statements/).

## What the measurements mean

A household cue can become associated with an activity. This app cannot translate a bark, determine emotion or diagnose a problem. No dogs were used to validate this implementation.

[Bastos et al. (2024)](https://doi.org/10.1371/journal.pone.0307189) found context-appropriate responses to play and outside words in dogs already trained on soundboards. The study grouped word variants. We use Play, Toy and Outside from the responsive groups. Food, Eat, Dinner and Hungry are marked inconclusive. Water and Bedtime started as everyday suggestions, and we subsequently found corresponding concepts in the separate observational study below.

- [Bastos et al., Scientific Reports (2024)](https://doi.org/10.1038/s41598-024-79517-6) analyzed soundboard use in 152 dogs. We matched 39 library entries to concepts in [the public Question 1 file](https://github.com/znhoughton/Modeling/blob/23b3d2c933d9b72ca7f57cbe66ef247551d0b9fd/Methods/Button%20Combinations/Data/question1_data.csv). That file has 2,577 button rows with 88 distinct household IDs. For each concept we count distinct households with a listed button and sum reported spontaneous dog presses. The figures include repeated presses and depend on availability, reporting and observation time. They cannot estimate understanding. English prompts such as Bedtime correspond to concepts such as GO TO BED. There is no exact audio or translation match implied.
- [Reeve & Jacques (2022)](https://doi.org/10.1016/j.applanim.2021.105513) surveyed 165 owners. The mean of 89 reported words describes that sample. Familiar training and praise cues are examples informed by owner reports. The app’s 48 cues are a curated starter set. Evidence categories can overlap.
- [Boros et al. (2024)](https://doi.org/10.1016/j.cub.2024.02.029) studied responses to matches and mismatches between known object names and objects. Use your own name for a familiar toy.
- [Miklósi et al. (2000)](https://real.mtak.hu/3674/) and [Worsley & O’Hara (2018)](https://doi.org/10.1007/s10071-018-1181-3) describe showing behavior and gestures. The gesture-to-activity suggestions, game sequence, localized labels and switch interface are our design choices. No study validates these exact prompts or assigns a fixed meaning to each sign.

 The physical choice exercise is an informal activity. Location, scents, routine and body language can influence the response.

The research panel summarizes [the authors’ observation file](https://github.com/znhoughton/comprehension/blob/dc31ba790b9528f809a1c13bfca08317ee494eb1/data/All_Observations_Combined.csv). We group rows by Source and count whether at least one toy-, door- or food-directed event occurred. Among 287 represented trials, 191 involved presses and 96 involved speech. For example, 20 of 46 represented Play button trials have a toy-directed event. Some trials contain several categories. Trials absent from the event file cannot be counted as negative responses. The authors used separate statistical models. Our counts pool the available press trials across studies and should not be read as an effect estimate.

[Molnár et al. (2009)](https://pubmed.ncbi.nlm.nih.gov/19596426/) examined dogs distinguishing barks from different situations and individuals. A similar sound in a different room may have a different cause. Our comparison is a listening aid only.

### Signal path

- AudioContext decodes and resamples the first 4 seconds of a word or 6 seconds of a listening clip to 16 kHz mono. MediaRecorder stops on a timer. Closing the dialog or backgrounding the page cancels capture. Short files up to 20 MiB are accepted where supported by the browser.
- The envelope uses 10 ms RMS frames, a threshold of 16% of the peak with a fixed floor, and a 100 ms separation. Spans under 40 ms are discarded. The displayed active span covers the interval from first onset to last offset. Some silence is retained around the trimmed recording.
- A Rust/WASM Goertzel bank measures six octave bands from 125 Hz to 8 kHz on 256-sample Hann windows. A JavaScript fallback uses the same bins. The upper endpoint of each band is exclusive.
- The nearest earlier clip minimizes a weighted sum of band total variation (50%), mean absolute envelope difference (25%), capped absolute log duration ratio (15%) and capped burst-count difference (10%). These hand-chosen weights have no behavioral validation. There is no probability of meaning. The nearest result always exists if any prior clip is available.

### Privacy and offline use

Audio, per-dog entries and recordings stay in browser storage (IndexedDB). The app has no audio upload, third-party analytics, accounts or remote inference. Hosting providers can log requests for static files. Browser storage is shared with the same web origin. Anyone with access to that browser profile may see saved material. Keep one tab open for edits. Private browsing, storage eviction or clearing site data can remove records. Export valuable notes and clips first. Profiles, custom voices and audio are excluded from the JSON export apart from the selected dog’s name, notes, cue metadata and acoustic measurements.

On HTTPS the service worker caches the core app after a successful first installation. Reopen the site online once before taking it offline. The film and linked sources need a connection. The English voice guide has English and Hebrew captions in the player.

## Build and test

The [served branch](https://github.com/yonidavidson/dogchat/tree/gh-pages) contains the files from `dist/` at the root. Serve that directory as-is over HTTPS or localhost. No API key, build system or server database is required.

```sh
python3 -m http.server --directory dist 8000
```

To rebuild the optional Rust module and run checks with stable Rust, Node 22+, FFmpeg and Python 3, run

```sh
rustup target add wasm32-unknown-unknown
cargo test --release
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/dogchat.wasm dist/
node tests/signals.mjs
npm install --no-save jsdom@26
node tests/ui.mjs
node tests/library.mjs
python3 tools/evidence.py
python3 tools/buttons.py
```

Both study scripts check the pinned CSV digests. An optional argument supplies an identical local CSV. Signal tests compare both engines, exercise silence, short impulses, two separated bursts, known tones, WAV headers and bundled voice samples. DOM tests use simulated recording and playback. The checked-in browser assets are ready to serve. Bump the cache name in `dist/sw.js` when publishing a new build.

### Film and artwork

The guide uses original AI-assisted gouache illustrations and Kokoro synthesized voices (bf_emma and af_heart). The audio chart in the film comes from the generated Play cue. DM Sans, Fraunces and Heebo are bundled with their OFL notices under `dist/fonts`. For the additional 44 word samples run `node tools/words.mjs` with Kokoro and FFmpeg installed. Optional arguments limit generation to selected cue IDs. For a new render, install ImageMagick, FFmpeg, DejaVu Sans, Liberation Serif and the following tools. Kokoro downloads its model on first use or reads a local model directory via `KOKORO_PATH`.

```sh
npm install --no-save kokoro-js@1.2.1 @resvg/resvg-js@2.6.2
node film/voice.mjs
node film/render.mjs
ffmpeg -v error -i dist/media/guide.mp4 -f null -
```


# DogChat

[Open DogChat](https://yonidavidson.github.io/dogchat/) · [עברית](https://yonidavidson.github.io/dogchat/?lang=he) · [Watch the 67-second guide](https://yonidavidson.github.io/dogchat/media/guide.mp4) · [Explore the evidence](https://yonidavidson.github.io/dogchat/#research)

[![A golden terrier listening in a sunlit grove](dist/media/meadow.webp)](https://yonidavidson.github.io/dogchat/)

A browser lab for you and your dog, inspired by [BatChat](https://yonidavidson.github.io/batchat/). Try a familiar word, look for a response and follow through. You can also start the conversation by listening.

## Try it together

1. Choose **My dog** to name the current profile or add another dog. Try one dog at a time. Keep your phone in your hand and the volume low.
2. In **Talk**, tap **Record voice** under **Play**. Say the word you normally use, in any language. Preview the clip and save it. Four synthetic English examples work without a microphone. **Add a word** creates a new button.
3. When you can offer a game, tap the picture once. Pause without pointing. Record the first thing you see, including no change. Offer the toy. Give your dog room to decline. Stop if they tense up, freeze or move away.
4. In **Listen**, capture up to six seconds of a spontaneous sound or choose a local audio file. Tag the setting and tap **Save & reply** to return to the board. After the first recording you can compare with the closest saved sound for this dog. Listen to those clips away from your dog.
5. In **Choice game**, put a toy and a leash equally far from your dog. Stand back. Record the first approach, or neither. Offer the corresponding activity if your dog wants it. The suggested positions swap on each round to help you notice side preferences.
6. In **Journal**, review counts, play saved clips, export notes as JSON or download a clip as a 16-bit mono WAV. These are observations of individual sessions. Expect variation.

Never withhold food, water, rest or a needed outing to elicit a response. Avoid startling or provoking a dog. Never ask a dog to interact physically with the screen. See [AVSAB's position on humane training](https://avsab.org/resources/position-statements/).

## What the measurements mean

A household cue can become associated with an activity. This app cannot translate a bark, determine emotion or diagnose a problem. No dogs were used to validate this implementation.

[Bastos et al. (2024)](https://doi.org/10.1371/journal.pone.0307189) found context-appropriate responses to play and outside words in dogs already trained on soundboards. The four examples are a starting vocabulary. Water and bedtime were chosen for everyday use here. The physical choice exercise is an informal activity. Location, scents, routine and body language can influence the response.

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
python3 tools/evidence.py
```

The evidence script checks the pinned CSV digest. An optional argument supplies an identical local CSV. Signal tests compare both engines, exercise silence, short impulses, two separated bursts, known tones, WAV headers and bundled voice samples. DOM tests use simulated recording and playback. The checked-in browser assets are ready to serve. Bump the cache name in `dist/sw.js` when publishing a new build.

### Film and artwork

The guide uses original AI-assisted gouache illustrations and Kokoro synthesized voices (bf_emma and af_heart). The audio chart in the film comes from the generated Play cue. DM Sans, Fraunces and Heebo are bundled with their OFL notices under `dist/fonts`. For a new render, install ImageMagick, FFmpeg, DejaVu Sans, Liberation Serif and the following tools. Kokoro downloads its model on first use or reads a local model directory via `KOKORO_PATH`.

```sh
npm install --no-save kokoro-js@1.2.1 @resvg/resvg-js@2.6.2
node film/voice.mjs
node film/render.mjs
ffmpeg -v error -i dist/media/guide.mp4 -f null -
```


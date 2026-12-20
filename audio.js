// All signal processing takes place on the device. No classifier or telemetry.
const Sound = (() => {
  const rate = 16000,
    N = 256,
    max = 6 * rate;
  const hann = Float32Array.from(
    { length: N },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N),
  );
  const cos = Float32Array.from(
    { length: N / 2 },
    (_, i) => 2 * Math.cos((2 * Math.PI * i) / N),
  );
  let wasm;
  async function boot() {
    try {
      const bin = await (await fetch("./dogchat.wasm")).arrayBuffer();
      wasm = (await WebAssembly.instantiate(bin)).instance.exports;
    } catch {
      /* Inline/offline or a host without WASM. */
    }
  }
  function spectrum(x, w = wasm) {
    if (x.length > max) throw RangeError("6 seconds maximum");
    if (w) {
      const m = new Float32Array(w.memory.buffer, w.buf(), max + 384);
      m.set(x);
      m.set(hann, max);
      m.set(cos, max + N);
      return Array.from(
        new Float32Array(w.memory.buffer, w.analyze(x.length), 6),
      );
    }
    const result = Array(6).fill(0),
      z = new Float64Array(N);
    for (let i = 0; i <= x.length - N; i += N) {
      for (let j = 0; j < N; j++) z[j] = hann[j] * x[i + j];
      for (let k = 2; k < N / 2; k++) {
        let a = 0,
          b = 0;
        for (let j = 0; j < N; j++) {
          const c = z[j] + cos[k] * a - b;
          b = a;
          a = c;
        }
        result[Math.floor(Math.log2(k)) - 1] += Math.max(
          0,
          a * a + b * b - cos[k] * a * b,
        );
      }
    }
    return result;
  }
  // Merge pauses shorter than 100 ms and ignore isolated, very brief clicks.
  function inspect(input) {
    const wave = input.subarray(0, max),
      levels = [];
    for (let i = 0; i + 160 <= wave.length; i += 160) {
      let s = 0;
      for (let j = i; j < i + 160; j++) s += wave[j] * wave[j];
      levels.push(Math.sqrt(s / 160));
    }
    let peak = Math.max(0, ...levels);
    if (peak < 0.004 || !Number.isFinite(peak)) return null;
    const limit = Math.max(0.003, peak * 0.16);
    const spans = [];
    levels.forEach((v, i) => {
      if (v < limit) return;
      if (!spans.length || i - spans.at(-1)[1] >= 10) spans.push([i, i + 1]);
      else spans.at(-1)[1] = i + 1;
    });
    const voiced = spans.filter(([a, b]) => b - a >= 4);
    if (!voiced.length) return null;
    const a = voiced[0][0],
      b = voiced.at(-1)[1];
    const pcm = wave.slice(Math.max(0, a * 160 - 1600), (b + 14) * 160);
    const raw = spectrum(pcm),
      total = raw.reduce((x, y) => x + y, 0);
    if (total <= 0) return null;
    const bands = raw.map((z) => z / total);
    const env = Array.from({ length: 24 }, (_, i) => {
      const start = a + Math.floor((i * (b - a)) / 24);
      return (
        Math.max(
          ...levels.slice(
            start,
            Math.max(start + 1, a + Math.floor(((i + 1) * (b - a)) / 24)),
          ),
        ) / peak
      );
    });
    const duration = (b - a) / 100;
    return {
      pcm,
      features: { bands, env, duration, bursts: voiced.length },
      noisy: b - a > 0.92 * levels.length && levels.every((v) => v > limit / 2),
    };
  }
  function distance(x, y) {
    const mean = (a, b) =>
      a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length;
    return (
      0.5 * 3 * mean(x.bands, y.bands) +
      0.25 * mean(x.env, y.env) +
      0.15 * Math.min(1, Math.abs(Math.log(x.duration / y.duration))) +
      0.1 * Math.min(1, Math.abs(x.bursts - y.bursts) / 3)
    );
  }
  function wav(x) {
    const a = new ArrayBuffer(44 + x.length * 2),
      v = new DataView(a);
    const put = (o, s) =>
      [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    put(0, "RIFF");
    v.setUint32(4, 36 + 2 * x.length, true);
    put(8, "WAVEfmt ");
    [16, 0, 1, 1, 16000, 0, 32000, 0, 2, 16].forEach((n, i) =>
      v.setUint16(16 + i * 2, n, true),
    );
    put(36, "data");
    v.setUint32(40, x.length * 2, true);
    x.forEach((s, i) =>
      v.setInt16(i * 2 + 44, 32767 * Math.max(-1, Math.min(1, s)), true),
    );
    return a;
  }
  let ctx,
    source,
    sequence = 0;
  function init() {
    if (!ctx || ctx.state === "closed")
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return ctx;
  }
  function stop() {
    sequence++;
    if (source) {
      try {
        source.stop();
      } catch {}
      source = null;
    }
  }
  async function decode(bytes, seconds = 6) {
    const ac = init(),
      audio = await ac.decodeAudioData(bytes);
    const dest = new OfflineAudioContext(
      1,
      Math.max(1, Math.floor(Math.min(seconds, audio.duration) * rate)),
      rate,
    );
    const src = dest.createBufferSource();
    src.buffer = audio;
    src.connect(dest.destination);
    src.start();
    return (await dest.startRendering()).getChannelData(0).slice();
  }
  async function play(data, vol, done) {
    stop();
    const ticket = sequence,
      ac = init();
    if (ac.state !== "running") await ac.resume();
    if (typeof data === "string") {
      const r = await fetch(data);
      if (!r.ok) throw Error("file");
      data = await decode(await r.arrayBuffer());
    }
    if (ticket !== sequence) return;
    const buf = ac.createBuffer(1, data.length, rate);
    buf.copyToChannel(data, 0);
    const gain = ac.createGain();
    gain.gain.value = vol;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(gain);
    gain.connect(ac.destination);
    src.onended = () => {
      if (ticket === sequence) {
        source = null;
        done?.();
      }
    };
    source = src;
    src.start();
  }
  let pending = 0,
    session;
  function cancel() {
    pending++;
    const old = session;
    session = null;
    old?.dispose();
  }
  async function capture(seconds, onFrame, onFinish, onError) {
    cancel();
    stop();
    const id = pending,
      ac = init();
    const mic = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: false,
        autoGainControl: false,
        noiseSuppression: false,
      },
    });
    const release = () => mic.getTracks().forEach((t) => t.stop());
    if (id !== pending) {
      release();
      return;
    }
    let recorder, node, analyser, timer;
    try {
      recorder = new MediaRecorder(mic);
      node = ac.createMediaStreamSource(mic);
      analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      node.connect(analyser);
      const data = new Float32Array(512),
        parts = [];
      const dispose = () => {
        clearInterval(timer);
        node.disconnect();
        if (recorder.state !== "inactive") recorder.stop();
        release();
      };
      session = { dispose };
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      recorder.onerror = () => {
        if (id === pending) {
          cancel();
          onError();
        }
      };
      recorder.onstop = async () => {
        release();
        clearInterval(timer);
        if (id !== pending) return;
        session = null;
        try {
          const x = await decode(
            await new Blob(parts, { type: recorder.mimeType }).arrayBuffer(),
            seconds,
          );
          if (id === pending) onFinish(inspect(x));
        } catch {
          if (id === pending) onError();
        }
      };
      recorder.start();
      const start = performance.now();
      const tick = () => {
        const ms = (performance.now() - start) / 1000;
        analyser.getFloatTimeDomainData(data);
        onFrame(ms, data);
        if (ms >= seconds) finish();
      };
      timer = setInterval(tick, 45);
      tick();
    } catch (e) {
      release();
      cancel();
      throw e;
    }
  }
  function finish() {
    if (session) {
      session.dispose();
      session = null;
    }
  }
  return {
    boot,
    spectrum,
    inspect,
    distance,
    wav,
    decode,
    play,
    stop,
    init,
    capture,
    finish,
    cancel,
    engine: () => (wasm ? "Rust / WebAssembly" : "JavaScript"),
  };
})();
if (typeof module !== "undefined") module.exports = Sound;

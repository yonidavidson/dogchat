//! Short-time band energy for on-device comparisons. Input is mono 16 kHz.
//! The web client owns the window, twiddles, thresholds and context labels.
const N: usize = 256;
const MAX: usize = 16_000 * 6;
const BINS: usize = N / 2;
#[repr(C)]
struct Memory {
    input: [f32; MAX],
    window: [f32; N],
    cos: [f32; BINS],
    output: [f32; 6],
}
static mut BUFFER: Memory = Memory {
    input: [0.; MAX],
    window: [0.; N],
    cos: [0.; BINS],
    output: [0.; 6],
};
#[no_mangle]
pub extern "C" fn buf() -> *mut f32 {
    std::ptr::addr_of_mut!(BUFFER).cast()
}

#[cfg(any(test, target_arch = "wasm32"))]
fn spectrum(wave: &[f32], window: &[f32; N], cos: &[f32; BINS]) -> [f32; 6] {
    let mut out = [0_f64; 6];
    for frame in wave.chunks_exact(N) {
        let mut x = [0_f64; N];
        for i in 0..N {
            x[i] = frame[i] as f64 * window[i] as f64;
        }
        for (k, &c) in cos.iter().enumerate().skip(2) {
            let (mut a, mut b) = (0., 0.);
            for sample in x {
                let z = sample + (c as f64) * a - b;
                b = a;
                a = z;
            }
            let bucket = match k {
                2..=3 => 0,
                4..=7 => 1,
                8..=15 => 2,
                16..=31 => 3,
                32..=63 => 4,
                _ => 5,
            };
            out[bucket] += (a * a + b * b - (c as f64) * a * b).max(0.);
        }
    }
    out.map(|x| x as f32)
}
// The JS caller writes one block and reads back six energies synchronously.
// This wasm module has no threads, imported callbacks or reentry.
#[no_mangle]
pub extern "C" fn analyze(n: usize) -> *const f32 {
    if n > MAX {
        return std::ptr::null();
    }
    #[cfg(target_arch = "wasm32")]
    unsafe {
        let m = &mut *std::ptr::addr_of_mut!(BUFFER);
        m.output = spectrum(&m.input[..n], &m.window, &m.cos);
        m.output.as_ptr()
    }
    #[cfg(not(target_arch = "wasm32"))]
    std::ptr::null()
}
#[test]
fn bands() {
    let phase = |i: usize| std::f32::consts::TAU * i as f32 / N as f32;
    let c = std::array::from_fn(|k| 2. * phase(k).cos());
    let w = std::array::from_fn(|i| 0.5 - 0.5 * phase(i).cos());
    for (b, k) in [3, 6, 11, 18, 45, 80].into_iter().enumerate() {
        let x: [f32; N] = std::array::from_fn(|i| phase(i * k).sin());
        let y = spectrum(&x, &w, &c);
        assert!(y[b] > 0.75 * y.iter().sum::<f32>());
    }
    assert_eq!(spectrum(&[0.; N], &w, &c), [0.; 6]);
    assert!(analyze(MAX + 1).is_null());
}

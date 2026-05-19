// Audio engine — Chrome only
// All AudioContext creation happens after user gesture (called from click handler)

let audioCtx = null;
let analyser = null;
let dataArray = null;
let animFrameId = null;
let stream = null;

let currentVolume = 0;
let sessionPeak = 0;
let ambientBaseline = 0;

// Compute RMS from frequency byte data (returns 0.0 – 1.0 raw)
function computeRMS(data) {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const normalized = data[i] / 255;
    sum += normalized * normalized;
  }
  return Math.sqrt(sum / data.length);
}

// Internal RAF loop — samples at ~60fps
// Only runs after calibration is complete
function tick() {
  if (!analyser || !dataArray) return;
  analyser.getByteFrequencyData(dataArray);
  const rms = computeRMS(dataArray);

  // Subtract ambient noise floor
  const effective = Math.max(0, rms - ambientBaseline);

  // A loud scream typically produces RMS ~0.15–0.35 above baseline.
  // We map that range to 0–1 using a ceiling of 0.25.
  // Adjust SCREAM_CEILING lower to make it easier, higher to make it harder.
  const SCREAM_CEILING = 0.25;
  currentVolume = Math.min(1, effective / SCREAM_CEILING);

  if (currentVolume > sessionPeak) sessionPeak = currentVolume;
  animFrameId = requestAnimationFrame(tick);
}

// Call this inside a click handler
export async function initAudio() {
  // Clean up any previous session
  stopAudio();

  stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

  audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }

  const source = audioCtx.createMediaStreamSource(stream);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.5;
  dataArray = new Uint8Array(analyser.frequencyBinCount);

  source.connect(analyser);

  sessionPeak = 0;
  currentVolume = 0;
  ambientBaseline = 0;

  // Don't start tick yet — wait for calibration to finish first
  return () => stopAudio();
}

// Record 2s of silence to measure ambient noise floor, then start the tick loop
export function startCalibration() {
  return new Promise((resolve) => {
    const samples = [];
    const startTime = Date.now();

    function sample() {
      if (!analyser || !dataArray) { resolve(0); return; }
      analyser.getByteFrequencyData(dataArray);
      samples.push(computeRMS(dataArray));

      if (Date.now() - startTime < 2000) {
        requestAnimationFrame(sample);
      } else {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        // Add a small buffer on top of measured baseline so minor noise doesn't register
        ambientBaseline = avg * 1.2;

        // Now start the live tick loop
        animFrameId = requestAnimationFrame(tick);
        resolve(ambientBaseline);
      }
    }

    requestAnimationFrame(sample);
  });
}

export function getVolume() {
  return currentVolume;
}

export function getPeak() {
  return sessionPeak;
}

export function resetPeak() {
  sessionPeak = 0;
  currentVolume = 0;
}

export function stopAudio() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  analyser = null;
  dataArray = null;
  currentVolume = 0;
}

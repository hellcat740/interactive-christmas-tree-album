import { VINYL_TRACKS } from '../config/tracks.js';

/**
 * Built-in gentle Web Audio API celesta/music-box fallback melodies
 * used when a track's `src` is empty (so the public GitHub demo works with zero MP3 files!).
 */
const DEMO_MELODIES = [
  // 0: Silent Night
  [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3]],
  // 1: Jingle Bells
  [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 3]],
  // 2: We Wish You a Merry Christmas
  [[62, 1], [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5], [64, 1], [64, 1], [64, 1], [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [66, 1], [62, 2]],
  // 3: Winter Aurora arpeggio
  [[60, 1], [64, 1], [67, 1], [72, 2], [71, 1], [67, 1], [64, 1], [69, 2], [67, 1], [64, 1], [62, 2], [60, 3]],
  // 4: Starlight Waltz
  [[67, 1.5], [71, 0.5], [74, 1], [76, 2], [74, 1], [71, 1.5], [69, 0.5], [67, 1], [64, 3]],
  // 5: Snowfall Chimes
  [[72, 1], [71, 1], [67, 1], [64, 1.5], [67, 0.5], [69, 2], [67, 1], [64, 1], [62, 1], [60, 3]],
];

/**
 * Audio engine synchronized with the 3D Physical Gramophone.
 * Plays real MP3s when `track.src` is configured, or falls back smoothly to
 * the built-in Web Audio holiday music-box synth for zero-asset GitHub demos.
 */
export function createVinylEngine({ gramophone3d, onStateChange, onToast } = {}) {
  const audio = new Audio();
  audio.preload = 'auto';

  let audioCtx = null;
  let synthTimer = null;
  let synthStep = 0;

  let currentIndex = 0;
  let isPlaying = false;
  let isSwapping = false;
  let swapTimer = null;

  function notify() {
    gramophone3d?.setPlaying(isPlaying);
    gramophone3d?.setSwapping(isSwapping);
    gramophone3d?.setTrackIndex(currentIndex);
    onStateChange?.({
      currentIndex,
      track: VINYL_TRACKS[currentIndex],
      isPlaying,
      isSwapping,
    });
  }

  function stopSynth() {
    if (synthTimer) {
      clearTimeout(synthTimer);
      synthTimer = null;
    }
  }

  function playSynthChime(midi) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const freq = 440 * Math.pow(2, (midi + 12 - 69) / 12);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.07, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    osc.connect(env);
    env.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.95);
  }

  function startSynthLoop(melodyIdx) {
    stopSynth();
    const notes = DEMO_MELODIES[melodyIdx % DEMO_MELODIES.length];
    synthStep = 0;

    function tick() {
      if (!isPlaying) return;
      if (synthStep >= notes.length) {
        // Auto-advance to the next vinyl record when melody finishes!
        const nextIdx = (currentIndex + 1) % VINYL_TRACKS.length;
        selectTrack(nextIdx);
        return;
      }
      const [midi, beats] = notes[synthStep++];
      playSynthChime(midi);
      synthTimer = setTimeout(tick, beats * 460);
    }

    tick();
  }

  function loadAndPlay(idx) {
    const safeIdx = ((idx % VINYL_TRACKS.length) + VINYL_TRACKS.length) % VINYL_TRACKS.length;
    const track = VINYL_TRACKS[safeIdx];
    currentIndex = safeIdx;
    stopSynth();

    if (track.src) {
      const absoluteSrc = new URL(track.src, window.location.href).href;
      if (audio.src !== absoluteSrc) {
        audio.src = track.src;
        audio.load();
      } else {
        audio.currentTime = 0;
      }

      const promise = audio.play();
      isPlaying = true;
      notify();
      onToast?.(`♪ 落针播放 · 《${track.title}》 — ${track.artist}`);

      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          isPlaying = false;
          notify();
        });
      }
    } else {
      audio.pause();
      isPlaying = true;
      notify();
      onToast?.(`♪ 落针播放 · 《${track.title}》 — ${track.artist}`);
      startSynthLoop(track.melodyIndex ?? safeIdx);
    }
  }

  function toggleNeedle() {
    if (isSwapping) return;
    const track = VINYL_TRACKS[currentIndex];
    if (isPlaying) {
      audio.pause();
      stopSynth();
      isPlaying = false;
      notify();
      onToast?.(`✦ 抬起唱针 · 已暂停《${track.title}》`);
    } else if (track.src && audio.src) {
      const promise = audio.play();
      isPlaying = true;
      notify();
      onToast?.(`♪ 放下唱针 · 继续《${track.title}》`);
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          isPlaying = false;
          notify();
        });
      }
    } else {
      loadAndPlay(currentIndex);
    }
  }

  function selectTrack(idx) {
    if (swapTimer) {
      clearTimeout(swapTimer);
      swapTimer = null;
    }

    const safeIdx = ((idx % VINYL_TRACKS.length) + VINYL_TRACKS.length) % VINYL_TRACKS.length;
    if (safeIdx === currentIndex && isPlaying) {
      onToast?.(`♪ 正在播放 · 《${VINYL_TRACKS[safeIdx].title}》`);
      return;
    }

    audio.pause();
    stopSynth();
    isPlaying = false;
    isSwapping = true;
    notify();

    swapTimer = setTimeout(() => {
      currentIndex = safeIdx;
      isSwapping = false;
      loadAndPlay(safeIdx);
    }, 420);
  }

  audio.addEventListener('ended', () => {
    const nextIdx = (currentIndex + 1) % VINYL_TRACKS.length;
    selectTrack(nextIdx);
  });

  // Initialize Track 01 resting cleanly on the 3D platter (needle lifted)
  gramophone3d?.setTrackIndex(0);
  gramophone3d?.setPlaying(false);

  return {
    toggleNeedle,
    selectTrack,
    getState: () => ({
      currentIndex,
      track: VINYL_TRACKS[currentIndex],
      isPlaying,
      isSwapping,
    }),
  };
}

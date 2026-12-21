import { VINYL_TRACKS } from '../config/tracks.js';

/**
 * Physical Vinyl Record Stack Picker Modal ("旁边的一叠唱片可以互动选择").
 * Opened by clicking the 3D stack of vinyl records resting beside the 3D Gramophone.
 * Displays 6 physical square vinyl album jackets with glossy black vinyl discs peeking out;
 * clicking any record puts it on the 3D gramophone and lowers the tonearm needle to play it.
 */
export function createVinylStackOverlay({ onSelectTrack, onClose } = {}) {
  const modal = document.getElementById('vinyl-stack-modal');
  const backdrop = document.getElementById('vinyl-stack-backdrop');
  const grid = document.getElementById('vinyl-stack-grid');
  const closeBtn = document.getElementById('vinyl-stack-close');

  let isOpen = false;
  const cardEls = [];

  grid.innerHTML = '';

  VINYL_TRACKS.forEach((track, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'physical-vinyl-card';
    card.setAttribute('aria-label', `选择黑胶唱片：${track.title} - ${track.artist}`);
    card.innerHTML = `
      <div class="vinyl-jacket-stage">
        <div class="vinyl-disc-out">
          <div class="vinyl-disc-grooves"></div>
          <div class="vinyl-disc-sheen"></div>
          <div class="vinyl-disc-center" style="background: radial-gradient(circle at 35% 30%, ${track.labelAccent}, ${track.labelColor} 55%, #191313 100%); border-color: ${track.labelAccent}">
            <span>${String(idx + 1).padStart(2, '0')}</span>
          </div>
          <div class="vinyl-disc-hole"></div>
        </div>
        <div class="vinyl-jacket-sleeve" style="background: ${track.sleeveBg}; border-color: ${track.labelAccent}55">
          <div class="jacket-inner-frame" style="border-color: ${track.labelAccent}44">
            <span class="jacket-side-num" style="color: ${track.labelAccent}">SIDE ${String(idx + 1).padStart(2, '0')}</span>
            <span class="jacket-ring" style="border-color: ${track.labelAccent}55"></span>
            <h3 class="jacket-title">${track.title}</h3>
            <span class="jacket-artist">${track.artist}</span>
          </div>
        </div>
      </div>
    `;

    card.addEventListener('click', (ev) => {
      ev.stopPropagation();
      close();
      onSelectTrack?.(idx);
    });

    grid.appendChild(card);
    cardEls.push(card);
  });

  function syncActive(currentIndex, isPlaying) {
    cardEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === currentIndex);
      el.classList.toggle('is-playing', i === currentIndex && isPlaying);
    });
  }

  function open(currentIndex = 0, isPlaying = false) {
    isOpen = true;
    syncActive(currentIndex, isPlaying);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    close();
  });

  backdrop.addEventListener('click', close);

  window.addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'Escape') close();
  });

  return {
    open,
    close,
    syncActive,
    isOpen: () => isOpen,
  };
}

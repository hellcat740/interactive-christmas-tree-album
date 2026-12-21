import { TREE_PHOTOS } from '../config/photos.js';

/**
 * Interactive Polaroid-style magnified preview overlay (拍立得风格照片放大展示).
 * - Smoothly appears when cursor approaches a hanging photo on the tree.
 * - Positions gracefully beside the photo (never clipped by screen edges).
 * - Supports hover tilt, click-to-pin, prev/next navigation, and Escape to close.
 */
export function createPolaroidOverlay({ onActiveChange }) {
  const layer = document.getElementById('polaroid-layer');
  const backdrop = document.getElementById('polaroid-backdrop');
  const card = document.getElementById('polaroid-card');
  const img = document.getElementById('polaroid-img');
  const captionEl = document.getElementById('polaroid-caption');
  const dateEl = document.getElementById('polaroid-date');
  const indexEl = document.getElementById('polaroid-index');
  const closeBtn = document.getElementById('polaroid-close');
  const prevBtn = document.getElementById('polaroid-prev');
  const nextBtn = document.getElementById('polaroid-next');

  let currentIndex = -1;
  let isPinned = false;
  let isPointerOverCard = false;
  let hideTimer = null;

  function renderPhoto(idx) {
    const item = TREE_PHOTOS[idx];
    if (!item) return;

    img.src = item.src;
    img.alt = item.caption || item.date || `圣诞回忆 ${idx + 1}`;
    captionEl.textContent = item.caption || '';
    captionEl.style.display = item.caption ? '' : 'none';
    dateEl.textContent = item.date || '';
    indexEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(TREE_PHOTOS.length).padStart(2, '0')}`;
  }

  function positionCard(anchorX, anchorY, pinned) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isNarrow = vw < 760;

    if (pinned || isNarrow) {
      // Center showcase cleanly when clicked/pinned or on mobile screens
      card.style.left = `${vw * 0.5}px`;
      card.style.top = `${vh * 0.48}px`;
      return;
    }

    // Place card gracefully to the left or right of the hovered photo on desktop
    const cardHalfW = 165;
    const cardHalfH = 215;
    const margin = 24;
    const offset = 195;

    const placeRight = anchorX < vw * 0.52;
    let targetX = placeRight ? anchorX + offset : anchorX - offset;
    let targetY = anchorY - 12;

    targetX = Math.max(cardHalfW + margin, Math.min(vw - cardHalfW - margin, targetX));
    targetY = Math.max(cardHalfH + margin, Math.min(vh - cardHalfH - margin, targetY));

    card.style.left = `${targetX}px`;
    card.style.top = `${targetY}px`;
  }

  function show(idx, anchorX, anchorY, { pin = false } = {}) {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    const changed = idx !== currentIndex;
    currentIndex = idx;
    if (pin) isPinned = true;

    if (changed) {
      renderPhoto(idx);
      const baseTilt = TREE_PHOTOS[idx]?.tiltDeg || 0;
      card.style.setProperty('--base-tilt', `${Math.max(-4.5, Math.min(4.5, baseTilt * 0.65))}deg`);
    }

    positionCard(anchorX, anchorY, isPinned);
    layer.classList.add('is-visible');
    layer.classList.toggle('is-pinned', isPinned);
    layer.setAttribute('aria-hidden', 'false');
    onActiveChange?.(currentIndex);
  }

  function hide(force = false) {
    if (isPinned && !force) return;
    if (isPointerOverCard && !force) return;

    if (hideTimer) clearTimeout(hideTimer);
    if (force) {
      isPinned = false;
      currentIndex = -1;
      layer.classList.remove('is-visible', 'is-pinned');
      layer.setAttribute('aria-hidden', 'true');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      onActiveChange?.(-1);
      return;
    }

    hideTimer = setTimeout(() => {
      if (isPinned || isPointerOverCard) return;
      currentIndex = -1;
      layer.classList.remove('is-visible', 'is-pinned');
      layer.setAttribute('aria-hidden', 'true');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      onActiveChange?.(-1);
    }, 150);
  }

  function stepPhoto(delta) {
    if (currentIndex < 0) return;
    const nextIdx = (currentIndex + delta + TREE_PHOTOS.length) % TREE_PHOTOS.length;
    show(nextIdx, window.innerWidth * 0.5, window.innerHeight * 0.48, { pin: true });
  }

  // Subtle 3D tilt when moving cursor over the Polaroid card
  card.addEventListener('pointerenter', () => {
    isPointerOverCard = true;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  });

  card.addEventListener('pointerleave', () => {
    isPointerOverCard = false;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    if (!isPinned) hide(false);
  });

  card.addEventListener('pointermove', (ev) => {
    const rect = card.getBoundingClientRect();
    const nx = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
    card.style.setProperty('--tilt-y', `${(nx * 6.5).toFixed(2)}deg`);
    card.style.setProperty('--tilt-x', `${(-ny * 6.5).toFixed(2)}deg`);
  });

  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    hide(true);
  });

  backdrop.addEventListener('click', () => {
    hide(true);
  });

  prevBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    stepPhoto(-1);
  });

  nextBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    stepPhoto(1);
  });

  window.addEventListener('keydown', (ev) => {
    if (!isPinned && currentIndex < 0) return;
    if (ev.key === 'Escape') hide(true);
    if (isPinned && ev.key === 'ArrowLeft') stepPhoto(-1);
    if (isPinned && ev.key === 'ArrowRight') stepPhoto(1);
  });

  return {
    show,
    hide,
    isPinned: () => isPinned,
    getActiveIndex: () => currentIndex,
  };
}

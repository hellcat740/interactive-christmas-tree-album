import { SPECIAL_ENVELOPE_GIFT } from '../config/photos.js';

/**
 * Physical Two-Envelope Velvet Gift Box Modal.
 * - Two tangible wax-sealed envelopes rest tucked inside an open velvet gift box tray.
 * - Select an envelope (it lifts slightly out of the box), then drag/pull it outward to
 *   break the crimson wax seal, swing open the flap, and slide out the memories inside!
 * - Also supports clicking an already-selected lifted envelope to smoothly pull & open it.
 */
export function createEnvelopeGiftOverlay({ onOpenEnvelope, onClose } = {}) {
  const modal = document.getElementById('envelope-modal');
  const backdrop = document.getElementById('envelope-backdrop');
  const titleEl = document.getElementById('envelope-gift-title');
  const trayEl = document.getElementById('velvet-gift-tray');
  const gridEl = document.getElementById('envelope-grid');
  const closeBtn = document.getElementById('envelope-close');

  let isOpen = false;
  let selectedIdx = -1;
  let openingLock = false;

  titleEl.textContent = SPECIAL_ENVELOPE_GIFT.title;
  gridEl.innerHTML = '';

  const seals = ['Ⅰ', 'Ⅱ'];
  const postmarks = ['LETTER · 01', 'LETTER · 02'];
  const baseAngles = [-4.5, 4.2];
  const envelopeEls = [];

  function setSelected(idx) {
    selectedIdx = idx;
    envelopeEls.forEach((el, i) => {
      el.classList.toggle('is-selected', i === selectedIdx);
    });
  }

  function resetEnvelopeVisual(el) {
    el.classList.remove('is-dragging', 'is-unsealing', 'is-pulled-out');
    el.style.setProperty('--drag-x', '0px');
    el.style.setProperty('--drag-y', '0px');
    el.style.setProperty('--drag-rot', '0deg');
    el.style.setProperty('--pull-progress', '0');
    trayEl.classList.remove('is-pulling');
  }

  function triggerUnsealAndOpen(el, env) {
    if (openingLock) return;
    openingLock = true;

    el.classList.remove('is-dragging');
    el.classList.add('is-pulled-out', 'is-unsealing');
    el.style.setProperty('--drag-x', '0px');
    el.style.setProperty('--drag-y', '-135px');
    el.style.setProperty('--drag-rot', '0deg');
    el.style.setProperty('--pull-progress', '1');
    trayEl.classList.add('is-pulling');

    setTimeout(() => {
      hideOnly();
      resetEnvelopeVisual(el);
      openingLock = false;
      onOpenEnvelope?.(env);
    }, 520);
  }

  SPECIAL_ENVELOPE_GIFT.envelopes.forEach((env, idx) => {
    const card = document.createElement('div');
    card.className = 'physical-envelope';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `信封：${env.title}`);
    card.style.setProperty('--base-rot', `${baseAngles[idx] || 0}deg`);
    card.style.setProperty('--drag-x', '0px');
    card.style.setProperty('--drag-y', '0px');
    card.style.setProperty('--drag-rot', '0deg');
    card.style.setProperty('--pull-progress', '0');

    const previewImg = env.items.find((it) => it.type !== 'video')?.src || '';

    card.innerHTML = `
      <div class="envelope-depth-stack" aria-hidden="true"></div>
      <div class="envelope-body">
        <div class="envelope-inside-liner" aria-hidden="true"></div>
        <div class="envelope-letter-insert" aria-hidden="true">
          ${previewImg ? `<img src="${previewImg}" alt="" loading="lazy" draggable="false" />` : '<span>✦</span>'}
        </div>
        <div class="envelope-pocket-left" aria-hidden="true"></div>
        <div class="envelope-pocket-right" aria-hidden="true"></div>
        <div class="envelope-pocket-bottom" aria-hidden="true"></div>
        <div class="envelope-crease-lines" aria-hidden="true"></div>
        <div class="envelope-flap">
          <div class="envelope-flap-trim" aria-hidden="true"></div>
        </div>
        <div class="envelope-stamp" aria-hidden="true">
          <span class="stamp-star">❄</span>
          <span class="stamp-year">26</span>
        </div>
        <div class="envelope-wax-seal" aria-hidden="true">
          <svg class="wax-svg" viewBox="0 0 64 64">
            <defs>
              <radialGradient id="waxGrad-${idx}" cx="36%" cy="30%" r="68%">
                <stop offset="0%" stop-color="#ea455c"/>
                <stop offset="52%" stop-color="#ad162b"/>
                <stop offset="100%" stop-color="#690917"/>
              </radialGradient>
            </defs>
            <path fill="url(#waxGrad-${idx})" d="M32 3 C37 2 41 6 46 7 C51 8 56 12 57 17 C58 22 62 27 61 32 C62 38 58 42 57 47 C55 52 51 56 46 57 C41 58 37 62 32 61 C26 62 22 58 17 57 C12 56 8 52 7 47 C6 42 2 37 3 32 C2 27 6 22 7 17 C8 12 12 8 17 7 C22 6 26 2 32 3 Z"/>
            <circle cx="32" cy="32" r="20" fill="none" stroke="rgba(255,222,146,0.75)" stroke-width="1.6"/>
            <circle cx="32" cy="32" r="16.5" fill="none" stroke="rgba(255,222,146,0.38)" stroke-width="0.9" stroke-dasharray="2.5 2"/>
          </svg>
          <span class="wax-glyph">${seals[idx] || '✦'}</span>
        </div>
        <div class="envelope-content">
          <div class="envelope-nameplate">
            <span class="envelope-postmark">${postmarks[idx] || 'LETTER'}</span>
            <h3 class="envelope-title">${env.title}</h3>
            <span class="envelope-count">${env.items.length} 份回忆</span>
          </div>
        </div>
      </div>
    `;

    // Pointer-driven Select -> Drag Out -> Break Seal & Open interaction
    let dragging = false;
    let activePid = null;
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let lastDy = 0;
    let wasAlreadySelected = false;
    const PULL_THRESHOLD = 108;

    card.addEventListener('pointerdown', (ev) => {
      if (openingLock) return;
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.stopPropagation();

      wasAlreadySelected = selectedIdx === idx;
      setSelected(idx);

      dragging = true;
      activePid = ev.pointerId;
      startX = ev.clientX;
      startY = ev.clientY;
      lastDx = 0;
      lastDy = 0;
      card.classList.add('is-dragging');
      card.setPointerCapture?.(ev.pointerId);
    });

    card.addEventListener('pointermove', (ev) => {
      if (!dragging || ev.pointerId !== activePid || openingLock) return;
      ev.stopPropagation();

      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      lastDx = dx;
      lastDy = dy;

      // Measure pull distance outward (favoring upward pull out of the velvet box, or any pull away)
      const pullDist = Math.hypot(dx, dy);
      const upwardBonus = dy < 0 ? Math.abs(dy) * 0.25 : 0;
      const effectivePull = pullDist + upwardBonus;
      const progress = Math.max(0, Math.min(1, effectivePull / PULL_THRESHOLD));

      // Gentle physical tilt reacting to horizontal drag motion
      const tilt = Math.max(-14, Math.min(14, dx * 0.08));

      card.style.setProperty('--drag-x', `${dx.toFixed(1)}px`);
      card.style.setProperty('--drag-y', `${dy.toFixed(1)}px`);
      card.style.setProperty('--drag-rot', `${tilt.toFixed(1)}deg`);
      card.style.setProperty('--pull-progress', progress.toFixed(3));
      trayEl.classList.toggle('is-pulling', progress > 0.28);

      // Auto-unseal immediately if pulled decisively past 1.25x threshold
      if (effectivePull >= PULL_THRESHOLD * 1.25) {
        dragging = false;
        activePid = null;
        try {
          card.releasePointerCapture?.(ev.pointerId);
        } catch {
          // ignore
        }
        triggerUnsealAndOpen(card, env);
      }
    });

    function finishPointer(ev) {
      if (!dragging || ev.pointerId !== activePid) return;
      ev.stopPropagation();
      dragging = false;
      activePid = null;
      try {
        card.releasePointerCapture?.(ev.pointerId);
      } catch {
        // ignore
      }

      if (openingLock) return;

      const pullDist = Math.hypot(lastDx, lastDy);
      const upwardBonus = lastDy < 0 ? Math.abs(lastDy) * 0.25 : 0;
      const effectivePull = pullDist + upwardBonus;

      if (effectivePull >= PULL_THRESHOLD) {
        triggerUnsealAndOpen(card, env);
      } else if (pullDist < 8 && wasAlreadySelected) {
        // Clicking an already-selected lifted envelope also smoothly pulls it out & opens it
        triggerUnsealAndOpen(card, env);
      } else {
        // Elastic spring-back into the velvet box (staying selected & slightly lifted)
        resetEnvelopeVisual(card);
      }
    }

    card.addEventListener('pointerup', finishPointer);
    card.addEventListener('pointercancel', finishPointer);

    // Keyboard accessibility (Enter / Space selects, then opens)
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (selectedIdx === idx) {
          triggerUnsealAndOpen(card, env);
        } else {
          setSelected(idx);
        }
      }
    });

    gridEl.appendChild(card);
    envelopeEls.push(card);
  });

  function hideOnly() {
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function open() {
    openingLock = false;
    setSelected(-1);
    envelopeEls.forEach(resetEnvelopeVisual);
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function close() {
    if (!isOpen) return;
    hideOnly();
    setSelected(-1);
    envelopeEls.forEach(resetEnvelopeVisual);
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
    isOpen: () => isOpen,
  };
}

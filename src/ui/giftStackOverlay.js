/**
 * Dynamic Interactive Photo Stack Modal (礼盒 / 信封点开的一叠照片，支持图片与视频).
 * - Rebuilds dynamically for whichever gift box or envelope is opened.
 * - Supports layered physical stack clicking, fanned/grid "展开挑选" mode,
 *   scrollable bottom thumbnails, video playback, and optional "返回信封" back button.
 */
export function createGiftStackOverlay({ onClose } = {}) {
  const modal = document.getElementById('gift-stack-modal');
  const backdrop = document.getElementById('gift-stack-backdrop');
  const badgeEl = document.getElementById('gift-stack-badge');
  const titleEl = document.getElementById('gift-stack-title');
  const countEl = document.getElementById('gift-stack-count');
  const backBtn = document.getElementById('gift-stack-back-btn');
  const spreadBtn = document.getElementById('gift-stack-spread-btn');
  const closeBtn = document.getElementById('gift-stack-close');
  const bodyEl = document.getElementById('gift-stack-body');
  const stage = document.getElementById('gift-stack-stage');
  const gridPicker = document.getElementById('gift-stack-grid');
  const thumbsEl = document.getElementById('gift-stack-thumbs');
  const prevBtn = document.getElementById('gift-stack-prev');
  const nextBtn = document.getElementById('gift-stack-next');

  let isOpen = false;
  let currentItems = [];
  let activeIndex = 0;
  let isFanned = false;
  let backCallback = null;
  let cardEls = [];
  let thumbEls = [];

  const stackOffsets = [
    { x: 0, y: 0, rot: 0 },
    { x: 38, y: 8, rot: 6.5 },
    { x: -36, y: 12, rot: -6.2 },
    { x: 64, y: 18, rot: 11.5 },
    { x: -62, y: 20, rot: -10.8 },
    { x: 24, y: 26, rot: 4.0 },
    { x: -24, y: 28, rot: -4.2 },
    { x: 48, y: 30, rot: 8.5 },
  ];

  function pauseAllVideos() {
    stage.querySelectorAll('video').forEach((v) => {
      try {
        v.pause();
      } catch {
        // ignore
      }
    });
  }

  function buildCardsForItems(items) {
    pauseAllVideos();
    stage.innerHTML = '';
    gridPicker.innerHTML = '';
    thumbsEl.innerHTML = '';
    cardEls = [];
    thumbEls = [];

    const total = items.length;

    items.forEach((item, idx) => {
      const isVideo = item.type === 'video';
      const card = document.createElement('div');
      card.className = 'stack-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `第 ${idx + 1} 份回忆${item.caption ? '：' + item.caption : ''}`);

      const mediaHTML = isVideo
        ? `<video src="${item.src}" controls playsinline loop preload="metadata"></video>`
        : `<img src="${item.src}" alt="${item.caption || item.date || ''}" loading="lazy" draggable="false" />`;

      const captionHTML = item.caption ? `<div class="stack-card-caption">${item.caption}</div>` : '';
      const dateHTML = item.date ? `<span>${item.date}</span>` : `<span></span>`;

      card.innerHTML = `
        <div class="stack-card-photo${isVideo ? ' is-video' : ''}">
          ${mediaHTML}
          ${isVideo ? '' : '<div class="stack-card-gloss"></div>'}
        </div>
        <div class="stack-card-footer">
          ${captionHTML}
          <div class="stack-card-meta">
            ${dateHTML}
            <span>${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', (ev) => {
        ev.stopPropagation();
        // Let video controls work directly without cycling the card
        if (isVideo && ev.target.tagName === 'VIDEO' && idx === activeIndex) return;

        if (idx === activeIndex && !isFanned) {
          if (total > 1) selectIndex((activeIndex + 1) % total);
        } else {
          selectIndex(idx);
          if (isFanned) {
            isFanned = false;
            updateSpreadButton();
            layoutCards();
          }
        }
      });

      stage.appendChild(card);
      cardEls.push(card);

      // Grid picker item (used when "展开挑选" is active for large collections > 8 items)
      const gridItem = document.createElement('button');
      gridItem.type = 'button';
      gridItem.className = 'stack-grid-item';
      gridItem.innerHTML = `
        <div class="stack-grid-media">
          ${
            isVideo
              ? `<video src="${item.src}" muted playsinline preload="metadata"></video><span class="video-pill">▶ 视频</span>`
              : `<img src="${item.src}" alt="${item.caption || ''}" loading="lazy" draggable="false" />`
          }
        </div>
        <div class="stack-grid-label">
          <span>${item.caption || item.date || `#${idx + 1}`}</span>
        </div>
      `;
      gridItem.addEventListener('click', (ev) => {
        ev.stopPropagation();
        isFanned = false;
        updateSpreadButton();
        selectIndex(idx);
      });
      gridPicker.appendChild(gridItem);

      // Bottom scrollable thumbnail strip
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'stack-thumb';
      thumb.title = item.caption || item.date || `回忆 ${idx + 1}`;
      thumb.setAttribute('aria-label', `查看第 ${idx + 1} 份回忆`);
      thumb.innerHTML = isVideo
        ? `<span class="thumb-video-icon">▶</span>`
        : `<img src="${item.src}" alt="" loading="lazy" draggable="false" />`;
      thumb.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (isFanned) {
          isFanned = false;
          updateSpreadButton();
        }
        selectIndex(idx);
      });
      thumbsEl.appendChild(thumb);
      thumbEls.push(thumb);
    });
  }

  function updateSpreadButton() {
    spreadBtn.textContent = isFanned ? '收拢成叠' : '展开挑选';
    spreadBtn.classList.toggle('is-active', isFanned);
  }

  function layoutCards() {
    const total = currentItems.length;
    if (total === 0) return;

    const useGridPicker = isFanned && total > 8;
    bodyEl.classList.toggle('is-grid-mode', useGridPicker);
    prevBtn.style.visibility = total > 1 && !useGridPicker ? 'visible' : 'hidden';
    nextBtn.style.visibility = total > 1 && !useGridPicker ? 'visible' : 'hidden';

    // Sync active highlight in grid picker
    Array.from(gridPicker.children).forEach((el, i) => {
      el.classList.toggle('is-active', i === activeIndex);
    });

    if (!useGridPicker) {
      const vw = window.innerWidth;
      const compact = vw < 720;
      const maxVisibleDepth = Math.min(total - 1, 7);

      for (let idx = 0; idx < total; idx++) {
        const card = cardEls[idx];
        const depth = (idx - activeIndex + total) % total;
        const isTop = depth === 0;

        card.classList.toggle('is-top', isTop);
        card.classList.toggle('is-fanned', isFanned);

        // Pause videos on non-top cards
        const vid = card.querySelector('video');
        if (vid && !isTop) {
          try {
            vid.pause();
          } catch {
            // ignore
          }
        }

        if (isFanned) {
          const centerOffset = idx - (total - 1) / 2;
          const spreadX = compact ? 42 : Math.min(92, (vw - 260) / Math.max(total, 1));
          const tx = centerOffset * spreadX;
          const ty = Math.abs(centerOffset) * (compact ? 7 : 11) + (isTop ? -18 : 0);
          const rot = centerOffset * (compact ? 4.2 : 5.5);
          const scale = isTop ? 0.94 : 0.78;
          card.style.display = '';
          card.style.zIndex = String(isTop ? total + 5 : idx + 1);
          card.style.transform = `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`;
          card.style.opacity = '1';
        } else if (depth <= maxVisibleDepth) {
          const preset = stackOffsets[depth % stackOffsets.length];
          const scaleFactor = compact ? 0.65 : 1;
          const tx = preset.x * scaleFactor;
          const ty = preset.y * scaleFactor;
          const rot = preset.rot;
          const scale = Math.max(0.84, 1 - depth * 0.028);
          card.style.display = '';
          card.style.zIndex = String(total - depth);
          card.style.transform = `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`;
          card.style.opacity = depth > 5 ? '0.62' : '1';
        } else {
          // Hide deep unseen cards in large stacks (e.g. 35 photos) for crisp visuals & 60fps
          card.style.display = 'none';
        }
      }
    }

    thumbEls.forEach((t, i) => {
      const active = i === activeIndex;
      t.classList.toggle('is-active', active);
      if (active) {
        t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    countEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }

  function selectIndex(idx) {
    if (currentItems.length === 0) return;
    activeIndex = ((idx % currentItems.length) + currentItems.length) % currentItems.length;
    layoutCards();
  }

  function open({ title = '圣诞礼盒', badge = 'GIFT BOX', items = [], startIndex = 0, backLabel = '', onBack = null } = {}) {
    currentItems = items;
    backCallback = onBack;
    isOpen = true;
    isFanned = false;

    badgeEl.textContent = badge;
    titleEl.textContent = title;

    if (backLabel && onBack) {
      backBtn.textContent = backLabel;
      backBtn.style.display = '';
    } else {
      backBtn.style.display = 'none';
    }

    spreadBtn.style.display = items.length > 1 ? '' : 'none';
    buildCardsForItems(items);
    activeIndex = items.length > 0 ? ((startIndex % items.length) + items.length) % items.length : 0;
    updateSpreadButton();
    layoutCards();

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function close() {
    if (!isOpen) return;
    pauseAllVideos();
    isOpen = false;
    backCallback = null;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  backBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const cb = backCallback;
    close();
    cb?.();
  });

  spreadBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    isFanned = !isFanned;
    updateSpreadButton();
    layoutCards();
  });

  prevBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    selectIndex(activeIndex - 1);
  });

  nextBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    selectIndex(activeIndex + 1);
  });

  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    close();
  });

  backdrop.addEventListener('click', close);

  window.addEventListener('resize', () => {
    if (isOpen) layoutCards();
  });

  window.addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'Escape') close();
    if (ev.key === 'ArrowLeft') selectIndex(activeIndex - 1);
    if (ev.key === 'ArrowRight') selectIndex(activeIndex + 1);
  });

  return {
    open,
    close,
    isOpen: () => isOpen,
  };
}

import { ALBUMS } from '../config/photos.js';

/**
 * Dynamic Dual-Album 3D Page-Flipping Hardcover Book Modal.
 * Supports switching seamlessly between multiple albums configured in src/config/photos.js,
 * with authentic 3D sheet turning, lazy image loading, and graceful empty date/caption handling.
 */
export function createAlbumOverlay({ onClose } = {}) {
  const modal = document.getElementById('album-modal');
  const backdrop = document.getElementById('album-backdrop');
  const tabsEl = document.getElementById('album-tabs');
  const book = document.getElementById('album-book');
  const sheetsContainer = document.getElementById('album-sheets');
  const prevBtn = document.getElementById('album-prev');
  const nextBtn = document.getElementById('album-next');
  const indicatorEl = document.getElementById('album-page-indicator');
  const closeBtn = document.getElementById('album-close');

  let isOpen = false;
  let currentAlbum = ALBUMS[0];
  let currentSheet = 0;
  let totalSheets = 0;
  let sheetEls = [];
  let turningTimer = null;
  let openFlipTimer = null;

  // Build top album switcher tabs
  const tabBtns = [];
  ALBUMS.forEach((album) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'album-tab-btn';
    btn.textContent = `《${album.title}》`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (currentAlbum?.id !== album.id) {
        loadAlbum(album.id, true);
      }
    });
    tabsEl.appendChild(btn);
    tabBtns.push({ id: album.id, btn });
  });

  function renderPhotoPageHTML(item, pageNum) {
    if (!item) {
      return `
        <div class="album-page-inner album-page-dedication">
          <div class="dedication-star">✦</div>
          <h3>Merry Christmas</h3>
          <p>愿每一个冬夜都有极光与星辰相伴，<br/>愿与你走过的每一个瞬间永远闪亮。</p>
          <span class="dedication-year">— 2026 Winter —</span>
        </div>
      `;
    }

    const hasCaption = Boolean(item.caption);
    const hasDate = Boolean(item.date);
    const hasMeta = hasCaption || hasDate;

    return `
      <div class="album-page-inner${hasMeta ? '' : ' is-photo-only'}">
        <div class="album-photo-mount">
          <span class="photo-corner tl"></span>
          <span class="photo-corner tr"></span>
          <span class="photo-corner bl"></span>
          <span class="photo-corner br"></span>
          <img src="${item.src}" alt="${item.caption || item.date || ''}" loading="lazy" draggable="false" />
        </div>
        ${
          hasMeta
            ? `<div class="album-page-text">
                ${hasCaption ? `<p class="album-page-caption">${item.caption}</p>` : ''}
                ${hasDate ? `<span class="album-page-date">${item.date}</span>` : ''}
              </div>`
            : ''
        }
        <span class="album-page-num">${String(pageNum).padStart(2, '0')}</span>
      </div>
    `;
  }

  function renderCoverFrontHTML(album) {
    return `
      <div class="album-cover-face">
        <div class="album-cover-border">
          <div class="album-cover-star">✦</div>
          <div class="album-cover-subtitle">${album.subtitle || 'WINTER EDITION · 2026'}</div>
          <h2 class="album-cover-title">${album.title}</h2>
          <div class="album-cover-divider"></div>
          <p class="album-cover-hint">共 ${album.pages.length} 页回忆</p>
        </div>
      </div>
    `;
  }

  function updateBookState(turningIdx = -1) {
    const pages = currentAlbum.pages;

    book.classList.toggle('is-closed-front', currentSheet === 0);
    book.classList.toggle('is-open-spread', currentSheet > 0);
    book.classList.toggle('theme-emerald', currentAlbum.theme === 'emerald');

    sheetEls.forEach((sheet, i) => {
      const flipped = i < currentSheet;
      sheet.classList.toggle('is-flipped', flipped);

      if (i === turningIdx) {
        sheet.style.zIndex = String(totalSheets + 8);
      } else if (flipped) {
        sheet.style.zIndex = String(i + 1);
      } else {
        sheet.style.zIndex = String(totalSheets - i);
      }
    });

    if (turningIdx >= 0) {
      if (turningTimer) clearTimeout(turningTimer);
      turningTimer = setTimeout(() => {
        sheetEls.forEach((sheet, i) => {
          const flipped = i < currentSheet;
          sheet.style.zIndex = flipped ? String(i + 1) : String(totalSheets - i);
        });
      }, 720);
    }

    prevBtn.disabled = currentSheet <= 0;
    nextBtn.disabled = currentSheet >= totalSheets;

    if (currentSheet === 0) {
      indicatorEl.textContent = `封面 · 共 ${pages.length} 页`;
    } else if (currentSheet >= totalSheets) {
      indicatorEl.textContent = `封底寄语 · ${pages.length} / ${pages.length}`;
    } else {
      const leftPage = (currentSheet - 1) * 2 + 1;
      const rightPage = Math.min(pages.length, leftPage + 1);
      indicatorEl.textContent =
        leftPage === rightPage
          ? `第 ${leftPage} 页 / 共 ${pages.length} 页`
          : `第 ${leftPage}–${rightPage} 页 / 共 ${pages.length} 页`;
    }
  }

  function loadAlbum(albumId, autoOpenCover = true) {
    const found = ALBUMS.find((a) => a.id === albumId) || ALBUMS[0];
    currentAlbum = found;
    currentSheet = 0;

    if (openFlipTimer) clearTimeout(openFlipTimer);
    if (turningTimer) clearTimeout(turningTimer);

    tabBtns.forEach(({ id, btn }) => btn.classList.toggle('is-active', id === found.id));

    sheetsContainer.innerHTML = '';
    sheetEls = [];

    const pages = found.pages;
    const sheetSpecs = [];

    // Sheet 0: Front = Cover | Back = Page 1
    sheetSpecs.push({
      isCover: true,
      frontHTML: renderCoverFrontHTML(found),
      backHTML: renderPhotoPageHTML(pages[0] || null, 1),
    });

    let idx = 1;
    while (idx < pages.length) {
      const frontItem = pages[idx];
      const backItem = pages[idx + 1] || null;
      sheetSpecs.push({
        isCover: false,
        frontHTML: renderPhotoPageHTML(frontItem, idx + 1),
        backHTML: renderPhotoPageHTML(backItem, idx + 2),
      });
      idx += 2;
    }

    // Ensure closing dedication page when total page count is odd
    if (pages.length % 2 === 1) {
      sheetSpecs.push({
        isCover: false,
        frontHTML: renderPhotoPageHTML(null, pages.length + 1),
        backHTML: renderPhotoPageHTML(null, pages.length + 2),
      });
    }

    totalSheets = sheetSpecs.length;

    sheetSpecs.forEach((spec, sheetIdx) => {
      const sheet = document.createElement('div');
      sheet.className = `album-sheet${spec.isCover ? ' is-cover-sheet' : ''}`;
      sheet.dataset.sheetIndex = String(sheetIdx);

      const front = document.createElement('div');
      front.className = 'album-face album-face-front';
      front.innerHTML = spec.frontHTML;
      front.addEventListener('click', (ev) => {
        ev.stopPropagation();
        flipForward();
      });

      const back = document.createElement('div');
      back.className = 'album-face album-face-back';
      back.innerHTML = spec.backHTML;
      back.addEventListener('click', (ev) => {
        ev.stopPropagation();
        flipBackward();
      });

      sheet.appendChild(front);
      sheet.appendChild(back);
      sheetsContainer.appendChild(sheet);
      sheetEls.push(sheet);
    });

    updateBookState(-1);

    if (autoOpenCover) {
      openFlipTimer = setTimeout(() => {
        if (isOpen && currentSheet === 0) {
          flipForward();
        }
      }, 360);
    }
  }

  function flipForward() {
    if (currentSheet >= totalSheets) return;
    const turningIdx = currentSheet;
    currentSheet += 1;
    updateBookState(turningIdx);
  }

  function flipBackward() {
    if (currentSheet <= 0) return;
    currentSheet -= 1;
    const turningIdx = currentSheet;
    updateBookState(turningIdx);
  }

  function open(albumId = ALBUMS[0]?.id) {
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    loadAlbum(albumId, true);
  }

  function close() {
    if (!isOpen) return;
    if (openFlipTimer) clearTimeout(openFlipTimer);
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  prevBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    flipBackward();
  });

  nextBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    flipForward();
  });

  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    close();
  });

  backdrop.addEventListener('click', close);

  window.addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'Escape') close();
    if (ev.key === 'ArrowRight') flipForward();
    if (ev.key === 'ArrowLeft') flipBackward();
  });

  return {
    open,
    close,
    isOpen: () => isOpen,
  };
}

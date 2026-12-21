import './styles.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { TIMELINE, clamp01, smoothstep } from './scene/constants.js';
import { createSkyAndAurora } from './scene/skyAndAurora.js';
import { createLake } from './scene/lake.js';
import { createHeroStar } from './scene/heroStar.js';
import { createSpiralTrail } from './scene/spiralTrail.js';
import { createChristmasTree } from './scene/christmasTree.js';
import { createOrnaments } from './scene/ornaments.js';
import { createFallingSnow } from './scene/snow.js';
import { createHangingPolaroids } from './scene/polaroids.js';
import { createGiftsAndAlbum } from './scene/giftsAndAlbum.js';
import { createGramophone3D } from './scene/gramophone3d.js';
import { createPolaroidOverlay } from './ui/polaroidOverlay.js';
import { createGiftStackOverlay } from './ui/giftStackOverlay.js';
import { createEnvelopeGiftOverlay } from './ui/envelopeGiftOverlay.js';
import { createAlbumOverlay } from './ui/albumOverlay.js';
import { createVinylStackOverlay } from './ui/vinylStackOverlay.js';
import { createVinylEngine } from './audio/vinylEngine.js';
import { initAmbientCodeBackdrop } from './ui/ambientCodeBackdrop.js';

initAmbientCodeBackdrop();

// --- Renderer & Scene Setup ---
const canvas = document.getElementById('scene-canvas');
const hoverPill = document.getElementById('hover-pill');
const vinylToast = document.getElementById('vinyl-toast');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
let pixelRatio = Math.min(window.devicePixelRatio, 2);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#020817');

// Fixed Camera (镜头固定) — responsive framing so full tree + aurora + gramophone + gifts + albums fit cleanly
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 140);
function updateFixedCameraFraming() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  const baseZ = aspect < 0.78 ? 18.4 : aspect < 1.15 ? 16.2 : 14.2;
  const baseY = aspect < 0.78 ? 3.55 : 3.65;
  camera.position.set(0, baseY, baseZ);
  camera.lookAt(0, 3.35, 0);
  camera.updateProjectionMatrix();
}
updateFixedCameraFraming();

// --- Postprocessing (Cinema-grade Selective Bloom) ---
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.48,
  0.52,
  0.84
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// --- Balanced Nighttime Lighting for Metallic Bells, Baubles, Gramophone, Gifts & Albums ---
const ambientLight = new THREE.AmbientLight('#8fb6e8', 0.68);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight('#d8ecff', 1.28);
keyLight.position.set(4.5, 9.5, 9.5);
scene.add(keyLight);

const warmRimLight = new THREE.DirectionalLight('#ffd89a', 0.92);
warmRimLight.position.set(-5.0, 5.5, 6.5);
scene.add(warmRimLight);

const auroraFillLight = new THREE.DirectionalLight('#54f0cc', 0.45);
auroraFillLight.position.set(0, 11.0, -7.0);
scene.add(auroraFillLight);

const giftFillLight = new THREE.PointLight('#ffe2a8', 2.6, 15.0, 1.45);
giftFillLight.position.set(0, 2.1, 4.4);
scene.add(giftFillLight);

// Dedicated warm antique brass highlight for the left-side 3D Gramophone & stacked vinyls
const gramophoneLight = new THREE.PointLight('#ffdf9e', 2.5, 9.0, 1.5);
gramophoneLight.position.set(-4.6, 2.3, 3.6);
scene.add(gramophoneLight);

// --- Assemble Fixed Environment & Rotatable Christmas Tree Assembly ---
const skyAndAurora = createSkyAndAurora();
scene.add(skyAndAurora.group);

const lake = createLake();
scene.add(lake.mesh);

const fallingSnow = createFallingSnow();
scene.add(fallingSnow.points);

// Rotatable tree group (drag with mouse or touch to spin 360° around Y axis)
const treeAssembly = new THREE.Group();
scene.add(treeAssembly);

const heroStar = createHeroStar();
treeAssembly.add(heroStar.root);

const spiralTrail = createSpiralTrail();
treeAssembly.add(spiralTrail.group);

const christmasTree = createChristmasTree();
treeAssembly.add(christmasTree.group);

const ornaments = createOrnaments();
treeAssembly.add(ornaments.group);

const hangingPolaroids = createHangingPolaroids();
treeAssembly.add(hangingPolaroids.group);

// Ground props (independent of tree rotation): gifts, 2 hardcover albums, and 3D Gramophone + vinyl stack
const giftsAndAlbum = createGiftsAndAlbum();
scene.add(giftsAndAlbum.group);

const gramophone3d = createGramophone3D();
scene.add(gramophone3d.group);

// --- Subtle Auto-Fading Toast for Gramophone Feedback ---
let toastTimer = null;
function showVinylToast(text) {
  if (!vinylToast) return;
  vinylToast.textContent = text;
  vinylToast.classList.add('is-visible');
  vinylToast.setAttribute('aria-hidden', 'false');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    vinylToast.classList.remove('is-visible');
    vinylToast.setAttribute('aria-hidden', 'true');
  }, 2600);
}

// --- Tree Drag-to-Rotate State (with Smooth Inertia) ---
let treeRotY = 0;
let targetTreeRotY = 0;
let rotVelocity = 0;
let isDragging = false;
let activePointerId = null;
let dragStartX = 0;
let dragStartY = 0;
let lastDragX = 0;
let totalDragDist = 0;

function rotateTreeTowardAngle(photoAngleRad) {
  const desired = -photoAngleRad;
  let diff = ((desired - targetTreeRotY + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  targetTreeRotY += diff;
  rotVelocity = 0;
}

// --- Interactive Modals & 3D Gramophone Audio Engine ---
const polaroidOverlay = createPolaroidOverlay({
  onActiveChange(idx) {
    hangingPolaroids.setActiveIndex(idx);
    if (idx >= 0 && polaroidOverlay.isPinned()) {
      const entry = hangingPolaroids.entries[idx];
      if (entry) rotateTreeTowardAngle(entry.angleRad);
    }
  },
});

const giftStackOverlay = createGiftStackOverlay();

const envelopeGiftOverlay = createEnvelopeGiftOverlay({
  onOpenEnvelope(envelope) {
    giftStackOverlay.open({
      title: envelope.title,
      badge: 'LETTER',
      items: envelope.items,
      backLabel: '← 返回信封',
      onBack: () => envelopeGiftOverlay.open(),
    });
  },
});

const albumOverlay = createAlbumOverlay();

const vinylStackOverlay = createVinylStackOverlay({
  onSelectTrack(idx) {
    vinylEngine.selectTrack(idx);
  },
});

const vinylEngine = createVinylEngine({
  gramophone3d,
  onStateChange({ currentIndex, isPlaying }) {
    vinylStackOverlay.syncActive(currentIndex, isPlaying);
  },
  onToast: showVinylToast,
});

function isAnyModalOpen() {
  return (
    polaroidOverlay.isPinned() ||
    giftStackOverlay.isOpen() ||
    envelopeGiftOverlay.isOpen() ||
    albumOverlay.isOpen() ||
    vinylStackOverlay.isOpen()
  );
}

// --- Unified Raycaster for 3D Gifts, Albums, Gramophone & Vinyl Stack ---
const raycaster = new THREE.Raycaster();
const ndcPointer = new THREE.Vector2();
const groundInteractables = [...giftsAndAlbum.interactables, ...gramophone3d.interactables];

function pickGroundProp(clientX, clientY) {
  if (!giftsAndAlbum.isReady() && !gramophone3d.isReady()) return null;
  ndcPointer.x = (clientX / window.innerWidth) * 2 - 1;
  ndcPointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndcPointer, camera);

  const hits = raycaster.intersectObjects(groundInteractables, false);
  for (let i = 0; i < hits.length; i++) {
    const obj = hits[i].object;
    if (obj.visible && obj.userData.interactive) {
      return obj.userData.interactive;
    }
  }
  return null;
}

function setHoverPillText(text) {
  if (text) {
    hoverPill.textContent = text;
    hoverPill.classList.add('is-visible');
    hoverPill.setAttribute('aria-hidden', 'false');
  } else {
    hoverPill.classList.remove('is-visible');
    hoverPill.setAttribute('aria-hidden', 'true');
  }
}

const pointer = {
  x: -9999,
  y: -9999,
  inside: false,
};

function handleHoverCheck() {
  if (!pointer.inside || isDragging || isAnyModalOpen()) {
    setHoverPillText('');
    return;
  }

  // 1. Check front-facing hanging Polaroids on the tree
  const nearestPhoto = hangingPolaroids.findNearest(pointer.x, pointer.y, -1, window.innerWidth);
  if (nearestPhoto >= 0) {
    hangingPolaroids.setActiveIndex(nearestPhoto);
    giftsAndAlbum.setHoveredId(null);
    gramophone3d.setHoveredId(null);
    canvas.classList.add('is-hovering-photo');
    setHoverPillText('');
    return;
  }

  hangingPolaroids.setActiveIndex(-1);

  // 2. Check 3D gifts, photo albums, gramophone & stacked vinyl records on the ground
  const hitProp = pickGroundProp(pointer.x, pointer.y);
  if (hitProp) {
    canvas.classList.add('is-hovering-photo');
    if (hitProp.kind === 'gramophone') {
      giftsAndAlbum.setHoveredId(null);
      gramophone3d.setHoveredId(hitProp.id);
      const st = vinylEngine.getState();
      setHoverPillText(
        st.isPlaying
          ? `♪ 留声机 · 《${st.track.title}》 · 点击抬起唱针暂停`
          : `✦ 留声机 · 《${st.track.title}》 · 点击放下唱针播放`
      );
    } else if (hitProp.kind === 'vinyl-stack') {
      giftsAndAlbum.setHoveredId(null);
      gramophone3d.setHoveredId(hitProp.id);
      setHoverPillText('✦ 黑胶唱片叠（6张） · 点击挑选唱片');
    } else {
      gramophone3d.setHoveredId(null);
      giftsAndAlbum.setHoveredId(hitProp.id);
      if (hitProp.kind === 'album') {
        setHoverPillText(`✦ 相册 · ${hitProp.label}（${hitProp.pageCount}页） · 点击翻阅`);
      } else if (hitProp.kind === 'envelope-gift') {
        setHoverPillText(`✦ 特别礼盒 · ${hitProp.label}（内含两封信） · 点击拆开`);
      } else {
        setHoverPillText(`✦ 礼盒 · ${hitProp.label}（${hitProp.count}张照片） · 点击拆开`);
      }
    }
  } else {
    giftsAndAlbum.setHoveredId(null);
    gramophone3d.setHoveredId(null);
    canvas.classList.remove('is-hovering-photo');
    setHoverPillText('');
  }
}

canvas.addEventListener('pointerdown', (ev) => {
  if (ev.button !== 0 && ev.pointerType === 'mouse') return;
  if (isAnyModalOpen()) return;

  isDragging = true;
  activePointerId = ev.pointerId;
  dragStartX = ev.clientX;
  dragStartY = ev.clientY;
  lastDragX = ev.clientX;
  totalDragDist = 0;
  rotVelocity = 0;
  canvas.classList.add('is-dragging');
  setHoverPillText('');
  canvas.setPointerCapture?.(ev.pointerId);
});

canvas.addEventListener('pointermove', (ev) => {
  pointer.x = ev.clientX;
  pointer.y = ev.clientY;
  pointer.inside = true;

  if (isDragging && ev.pointerId === activePointerId) {
    const dx = ev.clientX - lastDragX;
    const dy = ev.clientY - dragStartY;
    lastDragX = ev.clientX;
    totalDragDist = Math.max(totalDragDist, Math.hypot(ev.clientX - dragStartX, dy));

    const sensitivity = 0.0075;
    const deltaAngle = dx * sensitivity;
    targetTreeRotY += deltaAngle;
    rotVelocity = deltaAngle * 0.85;
    return;
  }

  if (ev.pointerType === 'mouse') {
    handleHoverCheck();
  }
});

function endDrag(ev) {
  if (!isDragging || ev.pointerId !== activePointerId) return;

  const wasClick = totalDragDist < 6;
  isDragging = false;
  activePointerId = null;
  canvas.classList.remove('is-dragging');
  try {
    canvas.releasePointerCapture?.(ev.pointerId);
  } catch {
    // Ignore if capture already released
  }

  if (wasClick) {
    rotVelocity = 0;

    // 1. Click on a front-facing hanging photo -> Polaroid zoom card
    const nearestPhoto = hangingPolaroids.findNearest(ev.clientX, ev.clientY, -1, window.innerWidth);
    if (nearestPhoto >= 0) {
      const entry = hangingPolaroids.entries[nearestPhoto];
      polaroidOverlay.show(nearestPhoto, entry.screenX, entry.screenY, { pin: true });
      return;
    }

    // 2. Click on 3D Gramophone, Vinyl Stack, Gift Box, or Photo Album on the ground
    const hitProp = pickGroundProp(ev.clientX, ev.clientY);
    if (hitProp) {
      giftsAndAlbum.setHoveredId(null);
      gramophone3d.setHoveredId(null);
      setHoverPillText('');
      if (hitProp.kind === 'gramophone') {
        vinylEngine.toggleNeedle();
      } else if (hitProp.kind === 'vinyl-stack') {
        const st = vinylEngine.getState();
        vinylStackOverlay.open(st.currentIndex, st.isPlaying);
      } else if (hitProp.kind === 'album') {
        albumOverlay.open(hitProp.albumId);
      } else if (hitProp.kind === 'envelope-gift') {
        envelopeGiftOverlay.open();
      } else if (hitProp.giftData) {
        giftStackOverlay.open({
          title: hitProp.giftData.title,
          badge: 'GIFT BOX',
          items: hitProp.giftData.items,
        });
      }
    }
  }
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

canvas.addEventListener('pointerleave', () => {
  pointer.inside = false;
  canvas.classList.remove('is-hovering-photo');
  setHoverPillText('');
  if (!isAnyModalOpen()) {
    hangingPolaroids.setActiveIndex(-1);
    giftsAndAlbum.setHoveredId(null);
    gramophone3d.setHoveredId(null);
  }
});

// --- Title Reveal State ---
const titleWrap = document.getElementById('title-wrap');

let totalElapsed = 0;
let titleShown = false;

// --- Resize Handler ---
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  pixelRatio = Math.min(window.devicePixelRatio, 2);

  updateFixedCameraFraming();
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);

  skyAndAurora.setPixelRatio(pixelRatio);
  heroStar.setPixelRatio(pixelRatio);
  spiralTrail.setPixelRatio(pixelRatio);
  christmasTree.setPixelRatio(pixelRatio);
  fallingSnow.setPixelRatio(pixelRatio);
});

// --- Main Animation Loop ---
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - lastTime) * 0.001, 0.05);
  lastTime = now;
  totalElapsed += dt;

  const seqTime = totalElapsed;

  if (!isDragging && Math.abs(rotVelocity) > 0.00005) {
    targetTreeRotY += rotVelocity;
    rotVelocity *= Math.pow(0.92, dt * 60);
  }
  treeRotY += (targetTreeRotY - treeRotY) * Math.min(1, dt * 11);
  treeAssembly.rotation.y = treeRotY;
  treeAssembly.updateMatrixWorld(true);

  skyAndAurora.update(totalElapsed);
  heroStar.update(totalElapsed, seqTime);
  spiralTrail.update(totalElapsed, seqTime);

  const treeGrow = christmasTree.update(totalElapsed, seqTime);
  ornaments.update(totalElapsed, seqTime);
  fallingSnow.update(totalElapsed, seqTime);

  const starGlowOnLake = 1.0 - smoothstep(TIMELINE.ascentStart, TIMELINE.ascentStart + 2.2, seqTime);
  const ringIntensity = smoothstep(TIMELINE.lakeRingsStart, TIMELINE.lakeRingsStart + 1.8, seqTime);
  const pulseWave = clamp01((seqTime - TIMELINE.topIgnite) / 2.2);
  lake.update(totalElapsed, {
    treeGlow: smoothstep(0.1, 0.9, treeGrow),
    starGlow: starGlowOnLake,
    ringIntensity,
    pulseWave,
  });

  hangingPolaroids.update(totalElapsed, seqTime, camera, window.innerWidth, window.innerHeight);
  giftsAndAlbum.update(totalElapsed, seqTime);
  gramophone3d.update(totalElapsed, seqTime, dt);

  if (!titleShown && seqTime >= TIMELINE.titleReveal) {
    titleShown = true;
    titleWrap.classList.add('is-visible');
  }

  if (pointer.inside && !isDragging && !isAnyModalOpen()) {
    handleHoverCheck();
  }

  composer.render();
}

requestAnimationFrame(animate);

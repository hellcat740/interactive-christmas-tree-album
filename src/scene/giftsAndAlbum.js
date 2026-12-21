import * as THREE from 'three';
import { TIMELINE, clamp01, easeOutBack } from './constants.js';
import { SPECIAL_ENVELOPE_GIFT, GIFT_BOXES, ALBUMS } from '../config/photos.js';

/**
 * Generates an embossed gold-foil cover texture for a 3D Hardcover Photo Album,
 * supporting custom Chinese titles and velvet color themes ('crimson' | 'emerald').
 */
function createAlbumCoverTexture({ title, subtitle, theme = 'crimson' }) {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (theme === 'emerald') {
    bg.addColorStop(0, '#134a3a');
    bg.addColorStop(0.5, '#0b3428');
    bg.addColorStop(1, '#062019');
  } else {
    bg.addColorStop(0, '#6b1628');
    bg.addColorStop(0.5, '#4c0f1d');
    bg.addColorStop(1, '#320913');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Spine binding rib lines on left edge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(0, 0, 38, h);
  ctx.fillStyle = 'rgba(255, 224, 150, 0.28)';
  ctx.fillRect(38, 0, 3, h);

  // Double gold-foil embossed border
  ctx.strokeStyle = '#f2ca6b';
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 36, w - 92, h - 72);
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 48, w - 116, h - 96);

  // Embossed 6-pointed star ornament emblem
  const cx = w * 0.5 + 10;
  const cy = 200;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f6d887';
  ctx.shadowColor = 'rgba(255, 225, 145, 0.5)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const r = i % 2 === 0 ? 52 : 18;
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtitle
  ctx.fillStyle = 'rgba(246, 218, 152, 0.78)';
  ctx.textAlign = 'center';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(subtitle || 'WINTER ALBUM', cx, 294);

  // Chinese title (wrap neatly onto two lines if long)
  ctx.fillStyle = '#fff0be';
  const text = title || 'Christmas Memories';
  if (text.length > 7) {
    const splitIdx = text.includes('，') ? text.indexOf('，') + 1 : Math.ceil(text.length / 2);
    const line1 = text.slice(0, splitIdx).replace(/，$/, '');
    const line2 = text.slice(splitIdx);
    ctx.font = '500 38px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(line1, cx, 365);
    ctx.fillText(line2, cx, 420);
  } else {
    ctx.font = '500 48px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(text, cx, 392);
  }

  // Thin ornamental divider + year
  ctx.strokeStyle = 'rgba(246, 214, 130, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 75, 466);
  ctx.lineTo(cx + 75, 466);
  ctx.stroke();

  ctx.font = '24px Georgia, serif';
  ctx.fillStyle = '#e8c474';
  ctx.fillText('—  2026  —', cx, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWarmGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
  grad.addColorStop(0, 'rgba(255, 232, 168, 0.92)');
  grad.addColorStop(0.5, 'rgba(255, 206, 118, 0.35)');
  grad.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagInteractive(root, meta, targetArray) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.interactive = meta;
      targetArray.push(obj);
    }
  });
}

function buildGiftBox({ w, h, d, boxColor, ribbonColor, glowTex, hasLetterCharm = false }) {
  const giftRoot = new THREE.Group();

  const boxMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(boxColor),
    emissive: new THREE.Color(boxColor).multiplyScalar(0.18),
    roughness: 0.44,
    metalness: 0.16,
  });

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(ribbonColor),
    emissive: new THREE.Color(ribbonColor).multiplyScalar(0.24),
    roughness: 0.22,
    metalness: 0.78,
  });

  const lidH = Math.max(0.08, h * 0.2);
  const bodyH = h - lidH * 0.65;
  const rw = Math.min(w, d) * 0.17;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), boxMat);
  body.position.y = bodyH * 0.5;
  giftRoot.add(body);

  const ribX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.014, bodyH + 0.004, rw), ribbonMat);
  ribX.position.y = bodyH * 0.5;
  giftRoot.add(ribX);

  const ribZ = new THREE.Mesh(new THREE.BoxGeometry(rw, bodyH + 0.004, d + 0.014), ribbonMat);
  ribZ.position.y = bodyH * 0.5;
  giftRoot.add(ribZ);

  const lidGroup = new THREE.Group();
  lidGroup.position.y = bodyH;
  giftRoot.add(lidGroup);

  const lidW = w + 0.045;
  const lidD = d + 0.045;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, lidD), boxMat);
  lid.position.y = lidH * 0.35;
  lidGroup.add(lid);

  const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(lidW + 0.012, lidH + 0.014, rw), ribbonMat);
  lidRibX.position.y = lidH * 0.35;
  lidGroup.add(lidRibX);

  const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(rw, lidH + 0.014, lidD + 0.012), ribbonMat);
  lidRibZ.position.y = lidH * 0.35;
  lidGroup.add(lidRibZ);

  const bowSize = Math.min(w, d) * 0.24;
  const bowGeo = new THREE.TorusGeometry(bowSize, bowSize * 0.24, 10, 20);
  const bowY = lidH * 0.85 + bowSize * 0.45;

  const bow1 = new THREE.Mesh(bowGeo, ribbonMat);
  bow1.position.set(-bowSize * 0.65, bowY, 0);
  bow1.rotation.set(0.22, 0.35, 0.45);
  bow1.scale.set(1.1, 0.72, 0.75);
  lidGroup.add(bow1);

  const bow2 = new THREE.Mesh(bowGeo, ribbonMat);
  bow2.position.set(bowSize * 0.65, bowY, 0);
  bow2.rotation.set(-0.22, -0.35, -0.45);
  bow2.scale.set(1.1, 0.72, 0.75);
  lidGroup.add(bow2);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(bowSize * 0.34, 12, 12), ribbonMat);
  knot.position.set(0, lidH * 0.85 + bowSize * 0.18, 0);
  lidGroup.add(knot);

  // Miniature detailed wax-sealed envelope resting delicately on top of the special gift box
  if (hasLetterCharm) {
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 256;
    envCanvas.height = 176;
    const ectx = envCanvas.getContext('2d');
    ectx.fillStyle = '#f8f0df';
    ectx.fillRect(0, 0, 256, 176);
    // Crisp inner gold hairline border
    ectx.strokeStyle = 'rgba(196, 152, 74, 0.55)';
    ectx.lineWidth = 3;
    ectx.strokeRect(10, 10, 236, 156);
    // Folded diagonal pocket seams & top flap crease
    ectx.strokeStyle = 'rgba(148, 114, 68, 0.45)';
    ectx.lineWidth = 2.5;
    ectx.beginPath();
    ectx.moveTo(0, 0);
    ectx.lineTo(128, 92);
    ectx.lineTo(256, 0);
    ectx.moveTo(0, 176);
    ectx.lineTo(96, 72);
    ectx.moveTo(256, 176);
    ectx.lineTo(160, 72);
    ectx.stroke();
    // Tiny vintage gold postage stamp in top-right corner
    ectx.fillStyle = '#c83446';
    ectx.fillRect(204, 18, 30, 36);
    ectx.strokeStyle = '#f8f0df';
    ectx.lineWidth = 2;
    ectx.strokeRect(207, 21, 24, 30);

    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.colorSpace = THREE.SRGBColorSpace;

    const envTopMat = new THREE.MeshStandardMaterial({
      map: envTex,
      emissive: new THREE.Color('#3b2e1e'),
      emissiveIntensity: 0.18,
      roughness: 0.65,
    });
    const envEdgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e8dac0'),
      roughness: 0.72,
    });
    const waxMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c81d34'),
      emissive: new THREE.Color('#6b0b18'),
      roughness: 0.25,
      metalness: 0.22,
    });
    const waxGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f7d57a'),
      metalness: 0.85,
      roughness: 0.2,
    });

    const envMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.015, 0.155),
      [envEdgeMat, envEdgeMat, envTopMat, envEdgeMat, envEdgeMat, envEdgeMat]
    );
    envMesh.position.set(0.15, lidH * 0.88 + 0.032, 0.13);
    envMesh.rotation.set(0.1, -0.36, -0.06);
    lidGroup.add(envMesh);

    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.026, 0.01, 16), waxMat);
    wax.position.set(0, 0.011, 0.004);
    envMesh.add(wax);

    const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.003, 8, 16), waxGoldMat);
    waxRim.rotation.x = Math.PI / 2;
    waxRim.position.set(0, 0.016, 0.004);
    envMesh.add(waxRim);
  }

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: hasLetterCharm ? 0.24 : 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.set(0, h * 0.55, 0);
  const haloScale = Math.max(w, h, d) * 2.2;
  halo.scale.set(haloScale, haloScale, 1);
  giftRoot.add(halo);

  return { giftRoot, lidGroup, lidBaseY: bodyH, halo, haloBaseScale: haloScale };
}

function buildPhotoAlbum({ title, subtitle, theme, glowTex }) {
  const albumRoot = new THREE.Group();

  const bookHolder = new THREE.Group();
  bookHolder.position.y = 0.32;
  bookHolder.rotation.x = 0.52;
  albumRoot.add(bookHolder);

  const bw = 0.74;
  const bh = 0.92;
  const bt = 0.15;

  const coverTex = createAlbumCoverTexture({ title, subtitle, theme });
  const leatherColor = theme === 'emerald' ? '#0f3d2f' : '#5a1424';
  const leatherEmissive = theme === 'emerald' ? '#061f18' : '#2b0810';

  const leatherMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(leatherColor),
    emissive: new THREE.Color(leatherEmissive),
    roughness: 0.44,
    metalness: 0.18,
  });
  const frontCoverMat = new THREE.MeshStandardMaterial({
    map: coverTex,
    emissive: new THREE.Color(theme === 'emerald' ? '#0c261d' : '#2a140d'),
    emissiveIntensity: 0.28,
    roughness: 0.38,
    metalness: 0.24,
  });
  const pagesMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f2ead8'),
    emissive: new THREE.Color('#3a3225'),
    emissiveIntensity: 0.15,
    roughness: 0.85,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f7d06b'),
    emissive: new THREE.Color('#9e6810'),
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.88,
  });
  const bookmarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme === 'emerald' ? '#f2c75a' : '#d92438'),
    emissive: new THREE.Color(theme === 'emerald' ? '#6b4c08' : '#6b0b16'),
    roughness: 0.4,
    metalness: 0.2,
  });

  const backCover = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.024, bh), leatherMat);
  backCover.position.y = -bt * 0.5;
  bookHolder.add(backCover);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.036, bt + 0.024, bh), leatherMat);
  spine.position.set(-bw * 0.5, 0, 0);
  bookHolder.add(spine);

  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.06, bt - 0.02, bh - 0.06), pagesMat);
  pageBlock.position.set(0.015, 0, 0);
  bookHolder.add(pageBlock);

  const coverPivot = new THREE.Group();
  coverPivot.position.set(-bw * 0.5, bt * 0.5, 0);
  bookHolder.add(coverPivot);

  const frontCoverMaterials = [
    leatherMat,
    leatherMat,
    frontCoverMat,
    pagesMat,
    leatherMat,
    leatherMat,
  ];
  const frontCover = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.026, bh), frontCoverMaterials);
  frontCover.position.set(bw * 0.5, 0, 0);
  coverPivot.add(frontCover);

  const cornerGeo = new THREE.BoxGeometry(0.085, 0.036, 0.085);
  const c1 = new THREE.Mesh(cornerGeo, goldMat);
  c1.position.set(bw - 0.04, 0.002, bh * 0.5 - 0.04);
  coverPivot.add(c1);

  const c2 = new THREE.Mesh(cornerGeo, goldMat);
  c2.position.set(bw - 0.04, 0.002, -bh * 0.5 + 0.04);
  coverPivot.add(c2);

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.24), bookmarkMat);
  ribbon.position.set(0.08, -0.02, bh * 0.5 + 0.09);
  ribbon.rotation.x = 0.22;
  bookHolder.add(ribbon);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.set(0, 0.36, 0);
  halo.scale.set(2.05, 2.05, 1);
  albumRoot.add(halo);

  return { albumRoot, bookHolder, coverPivot, halo };
}

/**
 * Builds the 7 ground gift boxes (1 special 2-envelope gift + 6 folder photo-stack gifts)
 * and 2 embossed hardcover photo albums scattered naturally around the tree base.
 */
export function createGiftsAndAlbum() {
  const group = new THREE.Group();
  const interactables = [];
  const items = [];
  const glowTex = createWarmGlowTexture();

  // Visual slots for the 6 regular folder gift boxes
  const regularSlots = [
    { x: -3.42, z: 0.65, rotY: -0.32, w: 0.56, h: 0.68, d: 0.54, boxColor: '#136b4a', ribbonColor: '#f6d887' },
    { x: -2.95, z: -1.15, rotY: 0.58, w: 0.62, h: 0.54, d: 0.58, boxColor: '#7a1c3a', ribbonColor: '#fae09b' },
    { x: 3.74, z: 1.72, rotY: -0.45, w: 0.66, h: 0.52, d: 0.60, boxColor: '#d9c29c', ribbonColor: '#c82038' },
    { x: 3.12, z: -1.22, rotY: -0.26, w: 0.66, h: 0.56, d: 0.60, boxColor: '#155c6e', ribbonColor: '#f5cf6e' },
    { x: 4.02, z: 0.16, rotY: 0.34, w: 0.58, h: 0.64, d: 0.56, boxColor: '#b5482a', ribbonColor: '#ffe7b2' },
    { x: -2.48, z: 2.22, rotY: 0.42, w: 0.70, h: 0.56, d: 0.64, boxColor: '#c41e36', ribbonColor: '#f7d066' },
  ];

  const totalCount = 1 + GIFT_BOXES.length + ALBUMS.length;
  let seqIdx = 0;

  // 1. Special Two-Envelope Gift Box — prominently placed at front-center-left
  {
    const { giftRoot, lidGroup, lidBaseY, halo, haloBaseScale } = buildGiftBox({
      w: 0.72,
      h: 0.50,
      d: 0.62,
      boxColor: '#1a366d',
      ribbonColor: '#f8d886',
      glowTex,
      hasLetterCharm: true,
    });
    giftRoot.position.set(-1.42, 0.02, 2.88);
    giftRoot.rotation.y = 0.24;
    giftRoot.scale.setScalar(0.0001);
    group.add(giftRoot);

    const meta = {
      kind: 'envelope-gift',
      id: SPECIAL_ENVELOPE_GIFT.id,
      label: SPECIAL_ENVELOPE_GIFT.title,
      envelopeCount: SPECIAL_ENVELOPE_GIFT.envelopes.length,
    };
    tagInteractive(giftRoot, meta, interactables);

    items.push({
      id: meta.id,
      kind: 'gift',
      root: giftRoot,
      lidGroup,
      lidBaseY,
      halo,
      haloBaseScale,
      appearAt: THREE.MathUtils.lerp(TIMELINE.giftsStart, TIMELINE.giftsEnd, seqIdx++ / totalCount),
      phase: 0.5,
      hoverAmt: 0,
      visibleRatio: 0,
    });
  }

  // 2. Six Folder Photo-Stack Gift Boxes
  GIFT_BOXES.forEach((giftData, i) => {
    const slot = regularSlots[i % regularSlots.length];
    const { giftRoot, lidGroup, lidBaseY, halo, haloBaseScale } = buildGiftBox({
      ...slot,
      glowTex,
    });

    giftRoot.position.set(slot.x, 0.02, slot.z);
    giftRoot.rotation.y = slot.rotY;
    giftRoot.scale.setScalar(0.0001);
    group.add(giftRoot);

    const meta = {
      kind: 'gift',
      id: giftData.id,
      label: giftData.title,
      count: giftData.items.length,
      giftData,
    };
    tagInteractive(giftRoot, meta, interactables);

    items.push({
      id: meta.id,
      kind: 'gift',
      root: giftRoot,
      lidGroup,
      lidBaseY,
      halo,
      haloBaseScale,
      appearAt: THREE.MathUtils.lerp(TIMELINE.giftsStart, TIMELINE.giftsEnd, seqIdx++ / totalCount),
      phase: (i + 1) * 1.15,
      hoverAmt: 0,
      visibleRatio: 0,
    });
  });

  // 3. Two Hardcover Photo Albums on right foreground
  const albumSlots = [
    { x: 1.38, z: 2.92, rotY: -0.18 },
    { x: 2.58, z: 2.64, rotY: -0.34 },
  ];

  ALBUMS.forEach((albumData, i) => {
    const slot = albumSlots[i % albumSlots.length];
    const { albumRoot, bookHolder, coverPivot, halo } = buildPhotoAlbum({
      title: albumData.title,
      subtitle: albumData.subtitle,
      theme: albumData.theme,
      glowTex,
    });

    albumRoot.position.set(slot.x, 0.03, slot.z);
    albumRoot.rotation.y = slot.rotY;
    albumRoot.scale.setScalar(0.0001);
    group.add(albumRoot);

    const meta = {
      kind: 'album',
      id: albumData.id,
      albumId: albumData.id,
      label: albumData.title,
      pageCount: albumData.pages.length,
    };
    tagInteractive(albumRoot, meta, interactables);

    items.push({
      id: meta.id,
      kind: 'album',
      root: albumRoot,
      bookHolder,
      coverPivot,
      halo,
      haloBaseScale: 2.05,
      appearAt: THREE.MathUtils.lerp(TIMELINE.giftsStart, TIMELINE.giftsEnd, seqIdx++ / totalCount),
      phase: 2.4 + i * 1.3,
      hoverAmt: 0,
      visibleRatio: 0,
    });
  });

  let hoveredId = null;

  return {
    group,
    interactables,
    setHoveredId(id) {
      hoveredId = id;
    },
    isReady() {
      return items.some((it) => it.visibleRatio > 0.65);
    },
    update(elapsed, seqTime) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const age = seqTime - it.appearAt;

        if (age <= 0) {
          it.root.visible = false;
          it.visibleRatio = 0;
          continue;
        }

        it.root.visible = true;
        const popT = clamp01(age / 0.62);
        it.visibleRatio = popT;

        const targetHover = it.id === hoveredId ? 1 : 0;
        it.hoverAmt += (targetHover - it.hoverAmt) * 0.14;

        const popScale = easeOutBack(popT);
        const hoverScale = 1 + it.hoverAmt * 0.09;
        it.root.scale.setScalar(popScale * hoverScale);

        const breath = 0.5 + 0.5 * Math.sin(elapsed * 2.1 + it.phase);

        if (it.kind === 'gift') {
          it.lidGroup.position.y = it.lidBaseY + it.hoverAmt * 0.085;
          it.lidGroup.rotation.z = it.hoverAmt * 0.14 * Math.sin(elapsed * 4.2 + it.phase);
          it.lidGroup.rotation.x = -it.hoverAmt * 0.1;

          it.halo.material.opacity = THREE.MathUtils.lerp(0.1 + 0.06 * breath, 0.68, it.hoverAmt) * popT;
          const hs = it.haloBaseScale * (1 + it.hoverAmt * 0.25);
          it.halo.scale.set(hs, hs, 1);
        } else {
          it.bookHolder.position.y = 0.32 + it.hoverAmt * 0.08 + Math.sin(elapsed * 1.6 + it.phase) * 0.014;
          it.coverPivot.rotation.z = it.hoverAmt * 0.34;

          it.halo.material.opacity = THREE.MathUtils.lerp(0.2 + 0.12 * breath, 0.78, it.hoverAmt) * popT;
          const hs = it.haloBaseScale * (1 + it.hoverAmt * 0.28);
          it.halo.scale.set(hs, hs, 1);
        }
      }
    },
  };
}

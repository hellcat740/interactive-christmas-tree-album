import * as THREE from 'three';
import { TREE, TIMELINE, clamp01, easeOutBack, getTreeRadiusAt } from './constants.js';
import { TREE_PHOTOS } from '../config/photos.js';

/**
 * Draws an image into a square canvas with center-cover cropping so user-supplied
 * photos of any aspect ratio (portrait/landscape/square) never stretch or distort.
 */
function createCoverPhotoTexture(src) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm cozy placeholder gradient while image loads
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#132744');
  grad.addColorStop(1, '#223d5a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || img.width || size;
    const ih = img.naturalHeight || img.height || size;
    const scale = Math.max(size / iw, size / ih);
    const sw = size / scale;
    const sh = size / scale;
    const sx = (iw - sw) * 0.5;
    const sy = (ih - sh) * 0.5;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
    texture.needsUpdate = true;
  };
  img.src = src;

  return texture;
}

/**
 * Creates a soft golden glow sprite behind a hanging Polaroid when highlighted.
 */
function createHighlightHaloTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx);
  grad.addColorStop(0, 'rgba(255, 236, 178, 0.92)');
  grad.addColorStop(0.55, 'rgba(255, 214, 130, 0.35)');
  grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds 12 hanging mini Polaroid frames evenly distributed 360° around the Christmas tree.
 */
export function createHangingPolaroids() {
  const group = new THREE.Group();
  const entries = [];
  const haloTex = createHighlightHaloTexture();

  // Warm archival paper color kept gently under bloom threshold so frames stay crisp
  const paperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dbd4c7'),
    emissive: new THREE.Color('#3b3329'),
    emissiveIntensity: 0.25,
    roughness: 0.78,
    metalness: 0.04,
  });

  const clipMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f2c763'),
    emissive: new THREE.Color('#805410'),
    emissiveIntensity: 0.35,
    metalness: 0.88,
    roughness: 0.22,
  });

  const stringMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#d9c291'),
    transparent: true,
    opacity: 0.65,
  });

  // Polaroid card dimensions in 3D world units
  const cardW = 0.44;
  const cardH = 0.53;
  const cardD = 0.018;
  const photoSize = 0.37;

  const frameGeo = new THREE.BoxGeometry(cardW, cardH, cardD);
  const photoGeo = new THREE.PlaneGeometry(photoSize, photoSize);
  const clipGeo = new THREE.BoxGeometry(0.065, 0.095, 0.036);
  const stringGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, cardH * 0.5, 0),
    new THREE.Vector3(0, cardH * 0.5 + 0.14, -0.05),
  ]);

  const count = TREE_PHOTOS.length;

  for (let i = 0; i < count; i++) {
    const cfg = TREE_PHOTOS[i];
    const h = clamp01(cfg.height);
    const angle = THREE.MathUtils.degToRad(cfg.angleDeg);
    const r = getTreeRadiusAt(h, angle) + 0.2;
    const y = TREE.baseY + h * TREE.height;

    const radialDir = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));

    const anchor = new THREE.Group();
    anchor.position.set(radialDir.x * r, y, radialDir.z * r);
    // Face radially outward around all 360° of the tree
    const baseRotY = angle;
    const baseRotZ = THREE.MathUtils.degToRad(cfg.tiltDeg || 0);
    anchor.rotation.set(-0.08, baseRotY, baseRotZ);
    anchor.scale.setScalar(0.0001);
    group.add(anchor);

    // Mini Polaroid paper body (clean ivory back when viewed from behind)
    const frameMesh = new THREE.Mesh(frameGeo, paperMat);
    anchor.add(frameMesh);

    // Photo window placed toward upper portion (classic wide Polaroid bottom chin)
    const photoTex = createCoverPhotoTexture(cfg.src);
    const photoMat = new THREE.MeshBasicMaterial({
      map: photoTex,
      color: new THREE.Color('#e8e5df'),
    });
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.set(0, 0.042, cardD * 0.5 + 0.003);
    anchor.add(photoMesh);

    // Miniature gold clip at top center
    const clipMesh = new THREE.Mesh(clipGeo, clipMat);
    clipMesh.position.set(0, cardH * 0.5 + 0.015, 0.006);
    anchor.add(clipMesh);

    // Delicate hanging thread up to branch
    const stringLine = new THREE.Line(stringGeo, stringMat);
    anchor.add(stringLine);

    // Hover glow halo sprite behind the mini Polaroid
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(0, 0, -0.04);
    halo.scale.set(0.86, 0.96, 1);
    anchor.add(halo);

    entries.push({
      index: i,
      config: cfg,
      angleRad: angle,
      radialDir,
      anchor,
      photoMat,
      halo,
      basePos: anchor.position.clone(),
      baseRotY,
      baseRotZ,
      appearAt: THREE.MathUtils.lerp(TIMELINE.photosStart, TIMELINE.photosEnd, count > 1 ? i / (count - 1) : 0),
      phase: i * 1.17 + 0.4,
      hoverAmount: 0,
      visibleRatio: 0,
      frontFacing: 0,
      cameraDist: 999,
      screenX: 0,
      screenY: 0,
    });
  }

  let activeIndex = -1;
  const worldPos = new THREE.Vector3();
  const projVec = new THREE.Vector3();
  const worldNormal = new THREE.Vector3();
  const toCamera = new THREE.Vector3();
  const worldQuat = new THREE.Quaternion();

  return {
    group,
    entries,
    setActiveIndex(idx) {
      activeIndex = idx;
    },
    update(elapsed, seqTime, camera, viewportW, viewportH) {
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        const age = seqTime - e.appearAt;

        if (age <= 0) {
          e.anchor.visible = false;
          e.visibleRatio = 0;
          continue;
        }

        e.anchor.visible = true;
        const popT = clamp01(age / 0.65);
        e.visibleRatio = popT;

        const targetHover = i === activeIndex ? 1 : 0;
        e.hoverAmount += (targetHover - e.hoverAmount) * 0.14;

        const popScale = easeOutBack(popT);
        const hoverScale = 1 + e.hoverAmount * 0.24;
        e.anchor.scale.setScalar(popScale * hoverScale);

        // Gentle breeze pendulum sway, calming down smoothly when hovered
        const sway = Math.sin(elapsed * 1.35 + e.phase) * 0.05 * (1 - e.hoverAmount * 0.75);
        e.anchor.rotation.z = e.baseRotZ * (1 - e.hoverAmount * 0.55) + sway;
        e.anchor.rotation.y = e.baseRotY;

        // Gently lift radially outward along branch direction when highlighted
        e.anchor.position.copy(e.basePos);
        e.anchor.position.addScaledVector(e.radialDir, e.hoverAmount * 0.22);
        e.anchor.position.y += Math.sin(elapsed * 1.1 + e.phase) * 0.015;

        // Brighten warm golden halo on hover
        const idleGlow = 0.1 + 0.07 * Math.sin(elapsed * 2.0 + e.phase);
        e.halo.material.opacity = THREE.MathUtils.lerp(idleGlow, 0.85, e.hoverAmount) * popT;
        const hs = 0.82 + e.hoverAmount * 0.36;
        e.halo.scale.set(hs, hs * 1.12, 1);

        // Project 3D anchor to 2D screen coordinates and check front-hemisphere visibility
        e.anchor.getWorldPosition(worldPos);
        e.anchor.getWorldQuaternion(worldQuat);
        worldNormal.set(0, 0, 1).applyQuaternion(worldQuat).normalize();
        toCamera.subVectors(camera.position, worldPos);
        e.cameraDist = toCamera.length();
        toCamera.normalize();
        e.frontFacing = worldNormal.dot(toCamera);

        projVec.copy(worldPos).project(camera);
        e.screenX = (projVec.x * 0.5 + 0.5) * viewportW;
        e.screenY = (-projVec.y * 0.5 + 0.5) * viewportH;
      }
    },

    /**
     * Finds the closest visible FRONT-FACING hanging photo within click/hover radius.
     * Prevents accidentally clicking photos currently rotated behind the tree.
     */
    findNearest(clientX, clientY, currentActiveIndex, viewportW) {
      const baseRadius = Math.max(40, Math.min(62, viewportW * 0.048));
      let bestIdx = -1;
      let bestScore = Infinity;

      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        if (e.visibleRatio < 0.7) continue;
        // Only allow interacting with photos currently facing the viewer (front hemisphere)
        if (e.frontFacing < 0.14) continue;

        const dx = clientX - e.screenX;
        const dy = clientY - e.screenY;
        const dist = Math.hypot(dx, dy);
        const radius = i === currentActiveIndex ? baseRadius * 1.18 : baseRadius;

        if (dist <= radius) {
          // Slight tie-breaker favoring photos closer to the camera
          const score = dist + e.cameraDist * 0.6;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      }

      return bestIdx;
    },
  };
}

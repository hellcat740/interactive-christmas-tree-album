import * as THREE from 'three';
import { TREE, TIMELINE, clamp01, easeOutBack, getTreeRadiusAt } from './constants.js';

/**
 * Creates a crafted 3D golden bell (金色铃铛) geometry via LatheGeometry + clapper + hanging ring.
 */
function buildBellMesh(goldMat, darkGoldMat) {
  const bellGroup = new THREE.Group();

  // Bell body profile
  const pts = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.045, 0.132),
    new THREE.Vector2(0.072, 0.085),
    new THREE.Vector2(0.088, 0.015),
    new THREE.Vector2(0.118, -0.065),
    new THREE.Vector2(0.135, -0.092),
    new THREE.Vector2(0.118, -0.10),
    new THREE.Vector2(0.095, -0.082),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 20);
  const body = new THREE.Mesh(bodyGeo, goldMat);
  bellGroup.add(body);

  // Clapper bead underneath
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), darkGoldMat);
  clapper.position.y = -0.105;
  bellGroup.add(clapper);

  // Top hanging ring
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16), goldMat);
  loop.position.y = 0.158;
  bellGroup.add(loop);

  return bellGroup;
}

/**
 * Generates an intricate crystalline 6-fold snowflake sprite texture (雪花挂饰) on an offscreen canvas.
 */
function createSnowflakeTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.translate(size / 2, size / 2);

  // Subtle icy halo behind crystal
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 0.46);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(0.32, 'rgba(208, 236, 255, 0.42)');
  grad.addColorStop(1, 'rgba(150, 210, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.46, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 6 symmetrical dendritic crystal arms
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.shadowColor = '#b8e8ff';
  ctx.shadowBlur = 10;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Main crystal spine
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -96);
    ctx.stroke();

    // Inner chevron branches
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(-22, -58);
    ctx.moveTo(0, -36);
    ctx.lineTo(22, -58);
    ctx.stroke();

    // Outer chevron branches
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(-24, -84);
    ctx.moveTo(0, -64);
    ctx.lineTo(24, -84);
    ctx.stroke();

    // Tiny crystal tip diamond
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -98, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Center crystal hex core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft sparkle halo texture used behind each lit ornament for twinkling brilliance.
 */
function createGlintTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;

  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(255, 244, 214, 0.65)');
  grad.addColorStop(0.6, 'rgba(180, 224, 255, 0.16)');
  grad.addColorStop(1, 'rgba(180, 224, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle 4-point star glint
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, 12);
  ctx.lineTo(cx, size - 12);
  ctx.moveTo(12, cx);
  ctx.lineTo(size - 12, cx);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sequential tree ornaments:
 * 1) Golden bells (金色铃铛)
 * 2) Red, green, and gold glossy baubles (红绿金圆球)
 * 3) Crystalline snowflake ornaments (雪花挂饰)
 * Each appears sequentially on the branches and gleams/twinkles continuously.
 */
export function createOrnaments() {
  const group = new THREE.Group();
  const items = []; // { mesh, glint, baseScale, appearAt, phase, swayAmp, kind, mat }

  const glintTex = createGlintTexture();
  const snowflakeTex = createSnowflakeTexture();

  // Shared PBR metallic materials
  const bellGoldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffd666'),
    emissive: new THREE.Color('#c27a0e'),
    emissiveIntensity: 0.55,
    metalness: 0.86,
    roughness: 0.18,
  });
  const bellClapperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff2bd'),
    emissive: new THREE.Color('#ffd266'),
    emissiveIntensity: 0.72,
    metalness: 0.78,
    roughness: 0.18,
  });

  const baubleGeo = new THREE.SphereGeometry(0.145, 22, 22);
  const capGeo = new THREE.CylinderGeometry(0.04, 0.046, 0.046, 12);
  const capMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f7d574'),
    metalness: 0.9,
    roughness: 0.22,
  });

  const baubleColors = [
    { color: '#eb223b', emissive: '#9c0c20', glint: '#ff9aa8' }, // Festive Ruby Red
    { color: '#14b864', emissive: '#0a6d38', glint: '#7fffbd' }, // Emerald Green
    { color: '#ffca4a', emissive: '#be7a10', glint: '#ffe9a8' }, // Champagne Gold
  ];

  // Deterministic pseudo-random helper so layout is balanced & repeatable on every load
  let rngState = 20261225;
  function rand() {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  }

  // Helper to place ornament on outer tree surface, biasing visibility slightly toward the camera front hemisphere
  function pickBranchPosition(h, index, total, biasFront = false) {
    let angle;
    if (biasFront) {
      // Spread nicely across the visible front & sides (-125° to +125°) plus some back depth
      const golden = (index / total) * Math.PI * 2 * 2.618 + rand() * 0.45;
      angle = golden;
    } else {
      angle = (index / total) * Math.PI * 2 * 3.17 + rand() * 0.4;
    }
    const r = getTreeRadiusAt(h, angle) + 0.095;
    const y = TREE.baseY + h * TREE.height;
    return {
      pos: new THREE.Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r),
      angle,
    };
  }

  // 1. Golden Bells (金色铃铛) — 18 crafted bells
  const bellCount = 18;
  for (let i = 0; i < bellCount; i++) {
    const t = i / (bellCount - 1);
    const h = 0.14 + t * 0.72 + (rand() - 0.5) * 0.04;
    const { pos, angle } = pickBranchPosition(clamp01(h), i, bellCount, true);

    const bell = buildBellMesh(bellGoldMat, bellClapperMat);
    bell.position.copy(pos);
    bell.rotation.y = angle;
    bell.rotation.z = (rand() - 0.5) * 0.28;
    bell.scale.setScalar(0.0001);
    group.add(bell);

    const glintMat = new THREE.SpriteMaterial({
      map: glintTex,
      color: new THREE.Color('#ffe8a6'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glint = new THREE.Sprite(glintMat);
    glint.position.set(0, -0.02, 0.08);
    glint.scale.setScalar(0.46);
    bell.add(glint);

    items.push({
      kind: 'bell',
      mesh: bell,
      glint,
      baseScale: 1.12 + rand() * 0.3,
      appearAt: THREE.MathUtils.lerp(TIMELINE.bellsStart, TIMELINE.bellsEnd, t),
      phase: rand() * Math.PI * 2,
      baseRotZ: bell.rotation.z,
      swayAmp: 0.09 + rand() * 0.06,
    });
  }

  // 2. Red, Green & Gold Baubles (红绿金圆球) — 48 glossy ornaments
  const baubleCount = 48;
  for (let i = 0; i < baubleCount; i++) {
    const t = i / (baubleCount - 1);
    const h = 0.09 + t * 0.8 + (rand() - 0.5) * 0.05;
    const { pos, angle } = pickBranchPosition(clamp01(h), i + 7, baubleCount, false);

    const theme = baubleColors[i % baubleColors.length];
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.color),
      emissive: new THREE.Color(theme.emissive),
      emissiveIntensity: 0.42,
      metalness: 0.78,
      roughness: 0.14,
    });

    const holder = new THREE.Group();
    holder.position.copy(pos);
    holder.rotation.y = angle;

    const sphere = new THREE.Mesh(baubleGeo, mat);
    holder.add(sphere);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.132;
    holder.add(cap);

    const glintMat = new THREE.SpriteMaterial({
      map: glintTex,
      color: new THREE.Color(theme.glint),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glint = new THREE.Sprite(glintMat);
    glint.position.set(0.02, 0.02, 0.12);
    glint.scale.setScalar(0.44);
    holder.add(glint);

    holder.scale.setScalar(0.0001);
    group.add(holder);

    items.push({
      kind: 'bauble',
      mesh: holder,
      glint,
      mat,
      baseScale: 0.88 + rand() * 0.42,
      appearAt: THREE.MathUtils.lerp(TIMELINE.baublesStart, TIMELINE.baublesEnd, t),
      phase: rand() * Math.PI * 2,
      baseRotZ: 0,
      swayAmp: 0.04,
    });
  }

  // 3. Crystalline Snowflake Ornaments (雪花挂饰) — 26 sparkling icy pendants
  const flakeCount = 26;
  for (let i = 0; i < flakeCount; i++) {
    const t = i / (flakeCount - 1);
    const h = 0.12 + t * 0.78 + (rand() - 0.5) * 0.04;
    const { pos } = pickBranchPosition(clamp01(h), i + 19, flakeCount, true);
    // Offset slightly outward on branch tips
    pos.x *= 1.03;
    pos.z *= 1.03;

    const flakeMat = new THREE.SpriteMaterial({
      map: snowflakeTex,
      color: new THREE.Color('#eef8ff'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(flakeMat);
    sprite.position.copy(pos);
    sprite.scale.setScalar(0.0001);
    group.add(sprite);

    items.push({
      kind: 'snowflake',
      mesh: sprite,
      glint: null,
      mat: flakeMat,
      baseScale: 0.42 + rand() * 0.2,
      appearAt: THREE.MathUtils.lerp(TIMELINE.snowflakesStart, TIMELINE.snowflakesEnd, t),
      phase: rand() * Math.PI * 2,
      baseRotZ: rand() * Math.PI,
      swayAmp: 0.35,
    });
  }

  return {
    group,
    update(elapsed, seqTime) {
      // Gentle shared shimmer on golden bells
      bellGoldMat.emissiveIntensity = 0.42 + 0.24 * Math.sin(elapsed * 2.5);

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const age = seqTime - it.appearAt;

        if (age <= 0) {
          it.mesh.visible = false;
          continue;
        }
        it.mesh.visible = true;

        const popT = clamp01(age / 0.55);
        const popScale = easeOutBack(popT);
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * (2.2 + (it.phase % 1.4)) + it.phase * 4.0);
        const birthSparkle = Math.exp(-age * 2.8) * 1.1;

        if (it.kind === 'snowflake') {
          const s = it.baseScale * popScale * (0.94 + 0.08 * twinkle);
          it.mesh.scale.set(s, s, 1);
          it.mat.opacity = clamp01(popT * (0.62 + 0.38 * twinkle + birthSparkle * 0.5));
          it.mat.rotation = it.baseRotZ + Math.sin(elapsed * 0.7 + it.phase) * it.swayAmp;
        } else {
          it.mesh.scale.setScalar(it.baseScale * popScale);

          if (it.kind === 'bell') {
            it.mesh.rotation.z = it.baseRotZ + Math.sin(elapsed * 1.85 + it.phase) * it.swayAmp;
          } else if (it.mat) {
            it.mat.emissiveIntensity = 0.32 + 0.45 * twinkle + birthSparkle * 0.75;
          }

          if (it.glint) {
            const glintAlpha = clamp01((0.18 + 0.62 * Math.pow(twinkle, 2.2) + birthSparkle) * popT);
            it.glint.material.opacity = glintAlpha;
            const gs = 0.38 + 0.24 * twinkle + birthSparkle * 0.35;
            it.glint.scale.setScalar(gs);
          }
        }
      }
    },
  };
}

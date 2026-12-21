import * as THREE from 'three';
import { TIMELINE, clamp01, easeOutBack } from './constants.js';
import { VINYL_TRACKS } from '../config/tracks.js';

/**
 * Generates a realistic grooved 12-inch vinyl record top texture with a custom colored center label.
 */
function createVinylDiscTexture(labelColor = '#3b5998', labelAccent = '#d6e6ff', trackNum = '01') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Deep jet-black vinyl body
  ctx.fillStyle = '#0c0c10';
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
  ctx.fill();

  // Concentric fine micro-grooves
  for (let r = 92; r < cx - 8; r += 3.2) {
    ctx.strokeStyle = r % 16 < 3.5 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Diagonal glossy specular sheen bands so rotation is unmistakably visible!
  const sheen = ctx.createLinearGradient(0, 0, size, size);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.36, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.47, 'rgba(255,244,218,0.22)');
  sheen.addColorStop(0.53, 'rgba(255,244,218,0.22)');
  sheen.addColorStop(0.64, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 6, 0, Math.PI * 2);
  ctx.fill();

  // Colored center record label
  const lblGrad = ctx.createRadialGradient(cx - 12, cy - 12, 8, cx, cy, 86);
  lblGrad.addColorStop(0, labelAccent);
  lblGrad.addColorStop(0.42, labelColor);
  lblGrad.addColorStop(1, '#1c1414');
  ctx.fillStyle = lblGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 84, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = labelAccent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.stroke();

  // Embossed track number + subtle vinyl markings so spinning is crystal clear
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(trackNum, cx, cy - 28);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = labelAccent;
  ctx.fillText('33 RPM · STEREO', cx, cy + 44);

  // Brass spindle hole
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a vintage square vinyl sleeve cover texture for the 3D stacked records.
 */
function createSleeveCoverTexture(track, idx) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, track.labelColor);
  grad.addColorStop(1, '#111420');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = track.labelAccent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Decorative vinyl motif ring
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.44, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = track.labelAccent;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(idx + 1).padStart(2, '0'), size * 0.5, size * 0.49);

  ctx.fillStyle = '#fff9ec';
  ctx.font = '500 22px "Noto Serif SC", Georgia, serif';
  const shortTitle = track.title.length > 9 ? track.title.slice(0, 8) + '…' : track.title;
  ctx.fillText(shortTitle, size * 0.5, size * 0.78);

  ctx.fillStyle = 'rgba(255,244,218,0.75)';
  ctx.font = '15px "Noto Serif SC", Georgia, serif';
  ctx.fillText(track.artist, size * 0.5, size * 0.89);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  grad.addColorStop(0, 'rgba(255, 228, 154, 0.92)');
  grad.addColorStop(0.5, 'rgba(255, 198, 108, 0.34)');
  grad.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNoteSpriteTexture(glyph = '♪') {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.shadowColor = 'rgba(255, 214, 118, 0.95)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#fff4c8';
  ctx.fillText(glyph, size / 2, size / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagMeshes(root, meta, targetArray) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.interactive = meta;
      targetArray.push(obj);
    }
  });
}

/**
 * Builds an actual 3D Physical Antique Brass Gramophone (with interactive pivoting tonearm needle,
 * spinning vinyl disc & floating golden musical notes) + a physical 3D stack of 6 Vinyl Records
 * resting right beside it on the left side of the Christmas tree.
 */
export function createGramophone3D() {
  const group = new THREE.Group();
  const interactables = [];
  const glowTex = createWarmGlowTexture();

  // Shared luxury antique materials
  const walnutMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a2916'),
    emissive: new THREE.Color('#221006'),
    roughness: 0.42,
    metalness: 0.12,
  });
  const walnutDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2d170b'),
    emissive: new THREE.Color('#140903'),
    roughness: 0.5,
    metalness: 0.1,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f4c860'),
    emissive: new THREE.Color('#966010'),
    emissiveIntensity: 0.36,
    roughness: 0.22,
    metalness: 0.88,
  });
  const brassBrightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffdf8a'),
    emissive: new THREE.Color('#b87816'),
    emissiveIntensity: 0.48,
    roughness: 0.16,
    metalness: 0.92,
    side: THREE.DoubleSide,
  });
  const feltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#133a2a'),
    roughness: 0.92,
    metalness: 0.02,
  });
  const vinylEdgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141418'),
    roughness: 0.32,
    metalness: 0.35,
  });

  // =========================================================
  // 1. 3D Physical Antique Brass Gramophone
  // =========================================================
  const gramophoneRoot = new THREE.Group();
  gramophoneRoot.position.set(-4.62, 0.02, 2.08);
  gramophoneRoot.rotation.y = 0.52;
  gramophoneRoot.scale.setScalar(0.0001);
  group.add(gramophoneRoot);

  // Stepped mahogany cabinet base
  const plinthBottom = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 1.12), walnutDarkMat);
  plinthBottom.position.y = 0.04;
  gramophoneRoot.add(plinthBottom);

  const plinthBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.34, 0.98), walnutMat);
  plinthBody.position.y = 0.25;
  gramophoneRoot.add(plinthBody);

  const plinthTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 1.06), walnutDarkMat);
  plinthTop.position.y = 0.455;
  gramophoneRoot.add(plinthTop);

  // Brass corner trim strips on front & sides
  const trimRing = new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.024, 1.01), brassMat);
  trimRing.position.y = 0.25;
  gramophoneRoot.add(trimRing);

  // Side antique winding crank handle
  const crankGroup = new THREE.Group();
  crankGroup.position.set(0.5, 0.25, 0.05);
  const crankShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), brassMat);
  crankShaft.rotation.z = Math.PI / 2;
  crankShaft.position.x = 0.08;
  crankGroup.add(crankShaft);
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.16, 0.024), brassMat);
  crankArm.position.set(0.16, 0.06, 0);
  crankGroup.add(crankArm);
  const crankKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.09, 10), walnutMat);
  crankKnob.rotation.z = Math.PI / 2;
  crankKnob.position.set(0.21, 0.13, 0);
  crankGroup.add(crankKnob);
  gramophoneRoot.add(crankGroup);

  // Brass turntable platter & green velvet mat
  const platterBase = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.45, 0.045, 36), brassMat);
  platterBase.position.set(-0.04, 0.515, 0.02);
  gramophoneRoot.add(platterBase);

  const feltBed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.01, 36), feltMat);
  feltBed.position.set(-0.04, 0.542, 0.02);
  gramophoneRoot.add(feltBed);

  // Spinning 3D Vinyl Disc on the turntable
  const discTextures = VINYL_TRACKS.map((t, i) =>
    createVinylDiscTexture(t.labelColor, t.labelAccent, String(i + 1).padStart(2, '0'))
  );
  const activeDiscTopMat = new THREE.MeshStandardMaterial({
    map: discTextures[0],
    roughness: 0.28,
    metalness: 0.24,
  });
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.405, 0.405, 0.018, 40),
    [vinylEdgeMat, activeDiscTopMat, vinylEdgeMat]
  );
  vinylDisc.position.set(-0.04, 0.556, 0.02);
  gramophoneRoot.add(vinylDisc);

  // Brass center spindle pin
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.07, 12), brassBrightMat);
  spindle.position.set(-0.04, 0.578, 0.02);
  gramophoneRoot.add(spindle);

  // Sculpted 3D Antique Brass Horn (curved support bracket + LatheGeometry morning-glory bell!)
  const hornGroup = new THREE.Group();
  hornGroup.position.set(-0.22, 0.49, -0.34);
  gramophoneRoot.add(hornGroup);

  // Rear mounting post
  const hornMount = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 16), brassMat);
  hornMount.position.y = 0.12;
  hornGroup.add(hornMount);

  // Curved S-neck tube curving gracefully up and forward
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(-0.04, 0.54, -0.14),
    new THREE.Vector3(0.02, 0.84, -0.06),
    new THREE.Vector3(0.12, 0.96, 0.12),
  ]);
  const neckTube = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.042, 12, false), brassMat);
  hornGroup.add(neckTube);

  // Sculpted flared antique morning-glory brass bell via LatheGeometry
  const bellProfile = [
    new THREE.Vector2(0.04, 0.0),
    new THREE.Vector2(0.065, 0.14),
    new THREE.Vector2(0.115, 0.30),
    new THREE.Vector2(0.195, 0.48),
    new THREE.Vector2(0.32, 0.64),
    new THREE.Vector2(0.46, 0.76),
    new THREE.Vector2(0.49, 0.78),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, 32);
  const hornBell = new THREE.Mesh(bellGeo, brassBrightMat);
  hornBell.position.set(0.11, 0.95, 0.11);
  // Aim the grand golden horn mouth gracefully forward & slightly upward toward the viewer
  hornBell.rotation.set(1.18, 0.08, -0.26);
  hornGroup.add(hornBell);

  // Warm subtle glow inside the brass horn mouth when playing
  const hornGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hornGlow = new THREE.Sprite(hornGlowMat);
  hornGlow.position.set(0.28, 1.24, 0.68);
  hornGlow.scale.set(1.15, 1.15, 1);
  hornGroup.add(hornGlow);

  // Floating 3D golden music notes drifting out of the brass horn when playing!
  const noteGlyphs = ['♪', '♫', '♪', '✦'];
  const floatingNotes = noteGlyphs.map((glyph, i) => {
    const mat = new THREE.SpriteMaterial({
      map: createNoteSpriteTexture(glyph),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.setScalar(0.24);
    hornGroup.add(sp);
    return { sprite: sp, mat, phase: i * 0.25 };
  });

  // =========================================================
  // Interactive 3D Pivoting Brass Tonearm & Needle (唱针!)
  // =========================================================
  const tonearmYawPivot = new THREE.Group();
  // Positioned at front-right corner of plinth so the long brass needle reaches the vinyl grooves
  tonearmYawPivot.position.set(0.36, 0.56, -0.24);
  gramophoneRoot.add(tonearmYawPivot);

  // Brass turret pedestal
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 16), brassMat);
  turretBase.position.y = 0.02;
  tonearmYawPivot.add(turretBase);

  // Pitch pivot (lifts the needle vertically up/down!)
  const tonearmPitchPivot = new THREE.Group();
  tonearmPitchPivot.position.y = 0.105;
  tonearmYawPivot.add(tonearmPitchPivot);

  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 12), brassMat);
  counterweight.rotation.x = Math.PI / 2;
  counterweight.position.set(0, 0, -0.09);
  tonearmPitchPivot.add(counterweight);

  // Long curved brass tonearm rod reaching forward & inward to the vinyl disc
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.04),
    new THREE.Vector3(0.01, 0.02, 0.22),
    new THREE.Vector3(-0.04, 0.01, 0.42),
    new THREE.Vector3(-0.14, -0.02, 0.54),
  ]);
  const armRod = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 20, 0.016, 10, false), brassBrightMat);
  tonearmPitchPivot.add(armRod);

  // Reproducer cartridge / headshell & gleaming stylus needle
  const headshell = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.032, 18), brassBrightMat);
  headshell.position.set(-0.16, -0.035, 0.56);
  headshell.rotation.z = Math.PI / 2.6;
  tonearmPitchPivot.add(headshell);

  const stylusNeedle = new THREE.Mesh(
    new THREE.ConeGeometry(0.012, 0.055, 10),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffe9a8',
      emissiveIntensity: 1.1,
      metalness: 0.9,
      roughness: 0.1,
    })
  );
  stylusNeedle.rotation.x = Math.PI;
  stylusNeedle.position.set(-0.165, -0.072, 0.56);
  tonearmPitchPivot.add(stylusNeedle);

  // Subtle base hover halo under the gramophone
  const gramHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const gramHalo = new THREE.Sprite(gramHaloMat);
  gramHalo.position.set(0, 0.58, 0);
  gramHalo.scale.set(2.5, 2.5, 1);
  gramophoneRoot.add(gramHalo);

  // Tag gramophone meshes as interactive (click lifts/lowers the brass needle!)
  tagMeshes(
    gramophoneRoot,
    {
      kind: 'gramophone',
      id: 'gramophone-3d',
      label: '复古留声机',
    },
    interactables
  );

  // =========================================================
  // 2. Physical 3D Stack of 6 Vinyl Records right beside the Gramophone!
  // =========================================================
  const stackRoot = new THREE.Group();
  stackRoot.position.set(-3.72, 0.02, 2.86);
  stackRoot.rotation.y = 0.32;
  stackRoot.scale.setScalar(0.0001);
  group.add(stackRoot);

  const sleevePaperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#242028'),
    roughness: 0.72,
    metalness: 0.08,
  });

  const stackedSleeveGroups = [];
  const sleeveSize = 0.76;
  const sleeveThickness = 0.034;

  // Build 6 tangible stacked square vinyl jackets with black vinyl discs peeking out!
  for (let i = 0; i < VINYL_TRACKS.length; i++) {
    const track = VINYL_TRACKS[i];
    const rowGroup = new THREE.Group();
    const yBase = 0.02 + i * (sleeveThickness + 0.008);
    rowGroup.position.set(
      Math.sin(i * 1.7) * 0.028,
      yBase,
      Math.cos(i * 1.9) * 0.024
    );
    const baseRotY = (i - 2.5) * 0.085 + (i % 2 === 0 ? 0.05 : -0.05);
    rowGroup.rotation.y = baseRotY;

    const coverTex = createSleeveCoverTexture(track, i);
    const topMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      emissive: new THREE.Color(track.labelColor).multiplyScalar(0.18),
      roughness: 0.52,
      metalness: 0.1,
    });

    const jacket = new THREE.Mesh(
      new THREE.BoxGeometry(sleeveSize, sleeveThickness, sleeveSize),
      [sleevePaperMat, sleevePaperMat, topMat, sleevePaperMat, sleevePaperMat, sleevePaperMat]
    );
    rowGroup.add(jacket);

    // Peeking grooved black vinyl disc sliding partway out the right edge of the sleeve
    const peekDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(sleeveSize * 0.44, sleeveSize * 0.44, 0.012, 28),
      [vinylEdgeMat, new THREE.MeshStandardMaterial({ map: discTextures[i], roughness: 0.3, metalness: 0.25 }), vinylEdgeMat]
    );
    peekDisc.position.set(sleeveSize * 0.22, 0, 0);
    rowGroup.add(peekDisc);

    stackRoot.add(rowGroup);
    stackedSleeveGroups.push({
      group: rowGroup,
      peekDisc,
      baseY: yBase,
      baseRotY,
    });
  }

  const stackHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stackHalo = new THREE.Sprite(stackHaloMat);
  stackHalo.position.set(0.05, 0.24, 0);
  stackHalo.scale.set(1.9, 1.9, 1);
  stackRoot.add(stackHalo);

  // Tag vinyl stack meshes as interactive (click opens physical vinyl picker!)
  tagMeshes(
    stackRoot,
    {
      kind: 'vinyl-stack',
      id: 'vinyl-stack-3d',
      label: '黑胶唱片叠',
    },
    interactables
  );

  // =========================================================
  // Animation & Audio Sync State
  // =========================================================
  let hoveredId = null;
  let isPlaying = false;
  let isSwapping = false;
  let currentTrackIndex = 0;

  let gramHoverAmt = 0;
  let stackHoverAmt = 0;
  let armYaw = -0.58; // Rested outward off the vinyl (paused)
  let armPitch = -0.26; // Lifted upward off the vinyl (paused)
  let platterSpinSpeed = 0;
  let visibleRatio = 0;

  return {
    group,
    interactables,
    setHoveredId(id) {
      hoveredId = id;
    },
    setPlaying(playing) {
      isPlaying = Boolean(playing);
    },
    setSwapping(swapping) {
      isSwapping = Boolean(swapping);
    },
    setTrackIndex(idx) {
      const safe = ((idx % discTextures.length) + discTextures.length) % discTextures.length;
      currentTrackIndex = safe;
      activeDiscTopMat.map = discTextures[safe];
      activeDiscTopMat.needsUpdate = true;
    },
    isReady() {
      return visibleRatio > 0.65;
    },
    update(elapsed, seqTime, dt = 0.016) {
      const appearAt = TIMELINE.giftsStart + 0.25;
      const age = seqTime - appearAt;

      if (age <= 0) {
        gramophoneRoot.visible = false;
        stackRoot.visible = false;
        visibleRatio = 0;
        return;
      }

      gramophoneRoot.visible = true;
      stackRoot.visible = true;
      const popT = clamp01(age / 0.72);
      visibleRatio = popT;
      const popScale = easeOutBack(popT);

      // Smooth hover springs
      const targetGramHover = hoveredId === 'gramophone-3d' ? 1 : 0;
      const targetStackHover = hoveredId === 'vinyl-stack-3d' ? 1 : 0;
      gramHoverAmt += (targetGramHover - gramHoverAmt) * 0.14;
      stackHoverAmt += (targetStackHover - stackHoverAmt) * 0.14;

      gramophoneRoot.scale.setScalar(popScale * (1 + gramHoverAmt * 0.055));
      stackRoot.scale.setScalar(popScale * (1 + stackHoverAmt * 0.07));

      // Tonearm needle physical kinematics:
      // Playing -> swings inward onto the spinning grooves (yaw = +0.24, pitch = 0.0)
      // Paused / Swapping -> lifts up (pitch = -0.28) and swings outward off the vinyl (yaw = -0.56)
      const targetYaw = isPlaying && !isSwapping ? 0.24 : -0.56;
      const targetPitch = isPlaying && !isSwapping ? 0.0 : -0.28;
      armYaw += (targetYaw - armYaw) * Math.min(1, dt * 6.5);
      armPitch += (targetPitch - armPitch) * Math.min(1, dt * 7.5);
      tonearmYawPivot.rotation.y = armYaw;
      tonearmPitchPivot.rotation.x = armPitch;

      // Vinyl platter smooth inertial spin & subtle disc-swap lift
      const targetSpin = isPlaying && !isSwapping ? 1.85 : 0.0;
      platterSpinSpeed += (targetSpin - platterSpinSpeed) * Math.min(1, dt * 3.8);
      vinylDisc.rotation.y -= platterSpinSpeed * dt;
      const targetDiscY = isSwapping ? 0.74 : 0.556;
      vinylDisc.position.y += (targetDiscY - vinylDisc.position.y) * Math.min(1, dt * 9);

      // Gentle horn pulse & floating golden musical notes while playing!
      const breath = 0.5 + 0.5 * Math.sin(elapsed * 2.2);
      const musicPulse = isPlaying ? 0.5 + 0.5 * Math.sin(elapsed * 5.2) : 0;
      hornGlowMat.opacity = (isPlaying ? 0.36 + 0.26 * musicPulse : 0.1 + 0.06 * breath) * popT;
      gramHaloMat.opacity = THREE.MathUtils.lerp(
        isPlaying ? 0.28 + 0.12 * musicPulse : 0.12 + 0.06 * breath,
        0.72,
        gramHoverAmt
      ) * popT;

      // Floating musical notes drifting upward & outward from brass horn bell
      for (let i = 0; i < floatingNotes.length; i++) {
        const n = floatingNotes[i];
        if (!isPlaying) {
          n.mat.opacity += (0 - n.mat.opacity) * 0.15;
          continue;
        }
        const p = (elapsed * 0.34 + n.phase) % 1;
        n.sprite.position.set(
          0.26 + Math.sin(p * Math.PI * 2 + i) * 0.16 + p * 0.18,
          1.22 + p * 1.05,
          0.66 + p * 0.28
        );
        const fade = Math.sin(p * Math.PI);
        n.mat.opacity = fade * 0.88 * popT;
        n.sprite.scale.setScalar(0.18 + fade * 0.12);
      }

      // Physical 3D vinyl stack fans gently upward & slides discs slightly out on hover!
      for (let i = 0; i < stackedSleeveGroups.length; i++) {
        const s = stackedSleeveGroups[i];
        const isCurrent = i === currentTrackIndex;
        s.group.position.y = s.baseY + stackHoverAmt * i * 0.022;
        s.group.rotation.y = s.baseRotY + stackHoverAmt * (i - 2.5) * 0.045;
        const targetPeek = sleeveSize * (0.22 + (isCurrent ? 0.08 : 0) + stackHoverAmt * 0.08);
        s.peekDisc.position.x += (targetPeek - s.peekDisc.position.x) * 0.14;
      }

      stackHaloMat.opacity = THREE.MathUtils.lerp(0.14 + 0.07 * breath, 0.72, stackHoverAmt) * popT;
    },
  };
}

import * as THREE from 'three';
import { TREE, TIMELINE, clamp01, smoothstep, easeInOutCubic, getTreeRadiusAt } from './constants.js';

/**
 * Conical particle Christmas tree that gathers upward layer by layer along a spiral,
 * combining rich Nordic emerald-pine volume with shimmering fairy lights and
 * a glowing white neon spiral light ribbon (白色霓虹灯带螺旋缠绕树身).
 */
export function createChristmasTree() {
  const group = new THREE.Group();

  // Shared spiral-gather vertex shader snippet for both foliage & fairy light layers
  const buildParticleMaterial = (isAdditive) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: isAdditive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uGrow: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: /* glsl */ `
        attribute float aHeight;
        attribute float aAngle;
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aSeed;
        attribute float aBright;

        uniform float uTime;
        uniform float uGrow;
        uniform float uPixelRatio;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          // Layer-by-layer upward spiral gathering (粒子沿螺旋线逐层向上聚拢)
          float birthStart = aHeight * 0.86;
          float localT = clamp((uGrow - birthStart) / 0.16, 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          // Spiral inward from outer helical orbit into conical pine boughs
          float swirl = (1.0 - ease);
          float swirlAngle = aAngle - swirl * 3.2;
          float origR = length(position.xz);
          float gatheredR = origR + swirl * (1.25 + (1.0 - aHeight) * 0.9);

          vec3 pos = vec3(
            sin(swirlAngle) * gatheredR,
            position.y - swirl * 0.65,
            cos(swirlAngle) * gatheredR
          );

          // Gentle living breath once assembled
          float breath = sin(uTime * 1.15 + aHeight * 5.0 + aSeed) * 0.02 * ease;
          pos.x += sin(aAngle) * breath;
          pos.z += cos(aAngle) * breath;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;

          // Silver-white arrival sparkle flash, then gentle continuous twinkle
          float arriveFlash = smoothstep(0.0, 0.35, localT) * (1.0 - smoothstep(0.45, 1.0, localT));
          float twinkleSpeed = ${isAdditive ? '2.5' : '1.35'};
          float twinkle = ${isAdditive ? '0.52 + 0.48' : '0.78 + 0.22'} * sin(uTime * twinkleSpeed + aSeed * 6.2831);
          float shimmerWave = 0.9 + 0.1 * sin(aHeight * 9.0 - uTime * 1.5);

          // Subtle front-facing depth shading so the tree cone feels richly 3D
          float frontShade = 0.72 + 0.28 * clamp(cos(aAngle) * 0.5 + 0.5, 0.0, 1.0);

          vec3 col = mix(aColor * frontShade, vec3(0.95, 0.98, 1.0), arriveFlash * 0.65);
          vColor = col * aBright;
          vAlpha = smoothstep(0.0, 0.28, localT) * twinkle * shimmerWave * ${isAdditive ? '0.92' : '0.78'};

          float sizeScale = mix(0.6, 1.0, ease) * (1.0 + arriveFlash * 0.35);
          gl_PointSize = step(0.005, localT) * aSize * sizeScale * uPixelRatio * (25.0 / -mvPos.z);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float core = exp(-d * d * ${isAdditive ? '22.0' : '11.0'});
          float soft = smoothstep(0.5, 0.04, d) * ${isAdditive ? '0.32' : '0.55'};
          gl_FragColor = vec4(vColor, clamp((core + soft) * vAlpha, 0.0, 1.0));
        }
      `,
    });

  // 1A. Lush Deep Nordic Pine-Emerald Foliage Particles (NormalBlending — preserves deep rich 3D color!)
  const foliageCount = 6800;
  const fPos = new Float32Array(foliageCount * 3);
  const fHeight = new Float32Array(foliageCount);
  const fAngle = new Float32Array(foliageCount);
  const fCol = new Float32Array(foliageCount * 3);
  const fSize = new Float32Array(foliageCount);
  const fSeed = new Float32Array(foliageCount);
  const fBright = new Float32Array(foliageCount);

  const shadowPine = new THREE.Color('#062922');
  const deepPine = new THREE.Color('#0c4c3a');
  const vividEmerald = new THREE.Color('#197c5b');
  const auroraTeal = new THREE.Color('#27a88f');
  const snowTip = new THREE.Color('#bce0f5');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < foliageCount; i++) {
    const h = 1.0 - Math.sqrt(Math.random());
    const y = TREE.baseY + h * TREE.height;
    const angle = Math.random() * Math.PI * 2;
    const maxR = getTreeRadiusAt(h, angle);

    const isOuter = Math.random() < 0.78;
    const radialFraction = isOuter
      ? 0.72 + Math.pow(Math.random(), 0.55) * 0.29
      : 0.14 + Math.random() * 0.58;
    const r = maxR * radialFraction;
    const droop = isOuter ? -0.14 * radialFraction * (1 - h * 0.7) : 0;

    fPos[i * 3] = Math.sin(angle) * r;
    fPos[i * 3 + 1] = y + droop;
    fPos[i * 3 + 2] = Math.cos(angle) * r;

    fHeight[i] = h;
    fAngle[i] = angle;
    fSeed[i] = Math.random() * Math.PI * 2;

    if (!isOuter) {
      tmpCol.copy(shadowPine).lerp(deepPine, Math.random() * 0.8);
      fSize[i] = 2.4 + Math.random() * 2.2;
      fBright[i] = 0.85;
    } else if (Math.random() < 0.18) {
      // Frosted snow-kissed evergreen tips
      tmpCol.copy(auroraTeal).lerp(snowTip, 0.45 + Math.random() * 0.45);
      fSize[i] = 1.6 + Math.random() * 1.6;
      fBright[i] = 0.95;
    } else {
      tmpCol.copy(deepPine).lerp(vividEmerald, Math.random() * 0.9);
      if (Math.random() < 0.35) tmpCol.lerp(auroraTeal, Math.random() * 0.45);
      fSize[i] = 1.8 + Math.random() * 2.1;
      fBright[i] = 0.92;
    }

    fCol[i * 3] = tmpCol.r;
    fCol[i * 3 + 1] = tmpCol.g;
    fCol[i * 3 + 2] = tmpCol.b;
  }

  const foliageGeo = new THREE.BufferGeometry();
  foliageGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  foliageGeo.setAttribute('aHeight', new THREE.BufferAttribute(fHeight, 1));
  foliageGeo.setAttribute('aAngle', new THREE.BufferAttribute(fAngle, 1));
  foliageGeo.setAttribute('aColor', new THREE.BufferAttribute(fCol, 3));
  foliageGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1));
  foliageGeo.setAttribute('aSeed', new THREE.BufferAttribute(fSeed, 1));
  foliageGeo.setAttribute('aBright', new THREE.BufferAttribute(fBright, 1));

  const foliageMat = buildParticleMaterial(false);
  const foliagePoints = new THREE.Points(foliageGeo, foliageMat);
  group.add(foliagePoints);

  // 1B. Sparkling Fairy Light & Stardust Micro-Particles on Outer Boughs (AdditiveBlending)
  const sparkleCount = 1550;
  const sPos = new Float32Array(sparkleCount * 3);
  const sHeight = new Float32Array(sparkleCount);
  const sAngle = new Float32Array(sparkleCount);
  const sCol = new Float32Array(sparkleCount * 3);
  const sSize = new Float32Array(sparkleCount);
  const sSeed = new Float32Array(sparkleCount);
  const sBright = new Float32Array(sparkleCount);

  const warmGold = new THREE.Color('#ffda82');
  const iceSilver = new THREE.Color('#cceaff');
  const pureWhite = new THREE.Color('#ffffff');

  for (let i = 0; i < sparkleCount; i++) {
    const h = 1.0 - Math.sqrt(Math.random());
    const y = TREE.baseY + h * TREE.height;
    const angle = Math.random() * Math.PI * 2;
    const r = getTreeRadiusAt(h, angle) * (0.86 + Math.random() * 0.16);

    sPos[i * 3] = Math.sin(angle) * r;
    sPos[i * 3 + 1] = y - 0.08 * (1 - h * 0.7);
    sPos[i * 3 + 2] = Math.cos(angle) * r;

    sHeight[i] = h;
    sAngle[i] = angle;
    sSeed[i] = Math.random() * Math.PI * 2;

    const rPick = Math.random();
    if (rPick < 0.55) {
      tmpCol.copy(warmGold).lerp(pureWhite, Math.random() * 0.35);
      sSize[i] = 1.5 + Math.random() * 1.9;
      sBright[i] = 1.08;
    } else {
      tmpCol.copy(iceSilver).lerp(pureWhite, Math.random() * 0.5);
      sSize[i] = 1.3 + Math.random() * 1.6;
      sBright[i] = 1.02;
    }

    sCol[i * 3] = tmpCol.r;
    sCol[i * 3 + 1] = tmpCol.g;
    sCol[i * 3 + 2] = tmpCol.b;
  }

  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sparkleGeo.setAttribute('aHeight', new THREE.BufferAttribute(sHeight, 1));
  sparkleGeo.setAttribute('aAngle', new THREE.BufferAttribute(sAngle, 1));
  sparkleGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3));
  sparkleGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  sparkleGeo.setAttribute('aSeed', new THREE.BufferAttribute(sSeed, 1));
  sparkleGeo.setAttribute('aBright', new THREE.BufferAttribute(sBright, 1));

  const sparkleMat = buildParticleMaterial(true);
  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  group.add(sparklePoints);

  // 2. Deep Dark-Emerald Volumetric Core Silhouette (occludes background aurora slightly so ornaments & neon ribbon pop!)
  const coreConeGeo = new THREE.ConeGeometry(TREE.baseRadius * 0.72, TREE.height * 0.94, 40, 20, true);
  coreConeGeo.translate(0, TREE.baseY + TREE.height * 0.47, 0);
  const coreConeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uGrow: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uGrow;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float reveal = smoothstep(vUv.y - 0.14, vUv.y + 0.05, uGrow);
        float facing = pow(max(dot(vNormal, vViewDir), 0.0), 1.15);
        float verticalFade = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
        float pulse = 0.92 + 0.08 * sin(uTime * 1.4 - vUv.y * 4.0);
        vec3 col = mix(vec3(0.025, 0.14, 0.13), vec3(0.05, 0.23, 0.20), vUv.y) * pulse;
        gl_FragColor = vec4(col, reveal * facing * verticalFade * 0.62);
      }
    `,
  });
  const coreCone = new THREE.Mesh(coreConeGeo, coreConeMat);
  group.add(coreCone);

  // 3. White Neon Spiral Light Ribbon wrapping the Christmas tree (白色霓虹灯带螺旋缠绕树身)
  const neonPoints = [];
  const neonSteps = 320;
  const neonTurns = 6.2;
  for (let i = 0; i <= neonSteps; i++) {
    const t = i / neonSteps;
    const y = TREE.baseY + 0.12 + t * (TREE.height - 0.18);
    const theta = t * neonTurns * Math.PI * 2 + 0.35;
    const r = getTreeRadiusAt(t, theta) + 0.075 * (1 - t * 0.45);
    neonPoints.push(new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r));
  }
  const neonCurve = new THREE.CatmullRomCurve3(neonPoints);
  const neonGeo = new THREE.TubeGeometry(neonCurve, 360, 0.032, 10, false);

  const neonMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uDraw: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDraw;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        if (uDraw <= 0.002 || vUv.x > uDraw) discard;

        float headFade = 1.0 - smoothstep(uDraw - 0.03, uDraw, vUv.x);
        float tailFade = smoothstep(0.0, 0.025, vUv.x);
        float facing = pow(max(abs(dot(vNormal, vViewDir)), 0.0), 0.65);

        float pulse1 = 0.86 + 0.14 * sin(vUv.x * 26.0 - uTime * 2.2);
        float pulse2 = pow(0.5 + 0.5 * sin(vUv.x * 8.0 - uTime * 1.1), 5.0) * 0.35;
        float headSpark = exp(-max(uDraw - vUv.x, 0.0) * 26.0) * step(uDraw, 0.995) * 0.85;

        vec3 coreCol = vec3(1.0, 1.0, 1.0);
        vec3 outerTint = vec3(0.76, 0.92, 1.0);
        vec3 col = mix(outerTint, coreCol, facing);

        float intensity = (1.12 * pulse1 + pulse2 + headSpark) * (0.42 + 0.58 * facing);
        float alpha = tailFade * (headFade + headSpark * 0.5) * (0.62 + 0.38 * facing);

        gl_FragColor = vec4(col * intensity, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
  const neonTube = new THREE.Mesh(neonGeo, neonMat);
  group.add(neonTube);

  // Subtle outer icy-white neon aura tube
  const neonHaloGeo = new THREE.TubeGeometry(neonCurve, 240, 0.082, 8, false);
  const neonHaloMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uDraw: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDraw;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        if (uDraw <= 0.002 || vUv.x > uDraw) discard;
        float facing = pow(max(abs(dot(vNormal, vViewDir)), 0.0), 2.0);
        float breath = 0.82 + 0.18 * sin(uTime * 1.8 - vUv.x * 14.0);
        float ends = smoothstep(0.0, 0.03, vUv.x) * (1.0 - smoothstep(uDraw - 0.035, uDraw, vUv.x));
        gl_FragColor = vec4(vec3(0.80, 0.92, 1.0), facing * breath * ends * 0.24);
      }
    `,
  });
  const neonHalo = new THREE.Mesh(neonHaloGeo, neonHaloMat);
  group.add(neonHalo);

  // Warm interior tree light to make metallic golden bells & glossy baubles gleam
  const treeInnerLight = new THREE.PointLight('#ffe8be', 0, 12, 1.5);
  treeInnerLight.position.set(0, 3.4, 3.2);
  group.add(treeInnerLight);

  return {
    group,
    update(elapsed, seqTime) {
      foliageMat.uniforms.uTime.value = elapsed;
      sparkleMat.uniforms.uTime.value = elapsed;
      coreConeMat.uniforms.uTime.value = elapsed;
      neonMat.uniforms.uTime.value = elapsed;
      neonHaloMat.uniforms.uTime.value = elapsed;

      const rawGrow = clamp01((seqTime - TIMELINE.treeStart) / (TIMELINE.treeEnd - TIMELINE.treeStart));
      const grow = easeInOutCubic(rawGrow);

      foliageMat.uniforms.uGrow.value = grow;
      sparkleMat.uniforms.uGrow.value = grow;
      coreConeMat.uniforms.uGrow.value = grow;

      const neonProgress = easeInOutCubic(
        clamp01((seqTime - (TIMELINE.treeStart + 0.35)) / (TIMELINE.treeEnd - TIMELINE.treeStart - 0.15))
      );
      neonMat.uniforms.uDraw.value = neonProgress;
      neonHaloMat.uniforms.uDraw.value = neonProgress;

      const breath = 0.9 + 0.1 * Math.sin(elapsed * 2.1);
      treeInnerLight.intensity = smoothstep(0.15, 0.95, grow) * 3.8 * breath;

      return grow;
    },
    setPixelRatio(pr) {
      foliageMat.uniforms.uPixelRatio.value = pr;
      sparkleMat.uniforms.uPixelRatio.value = pr;
    },
  };
}

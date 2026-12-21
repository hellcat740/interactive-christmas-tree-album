import * as THREE from 'three';
import { TREE, TIMELINE, clamp01, smoothstep, easeInOutCubic, getSpiralPoint } from './constants.js';

/**
 * Creates a faceted 3D silver-white 6-pointed star (六角星)
 * with custom starburst halo/flare rays and Stage-1 floating stardust.
 */
function buildSixPointStarGeometry(outerR = 0.42, innerR = 0.16, depth = 0.13) {
  const vertices = [];
  const points = 6;
  const step = Math.PI / points; // 12 perimeter vertices alternating outer/inner

  const ring = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    // Start top ray straight up (+Y)
    const angle = Math.PI / 2 + i * step;
    ring.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 0));
  }

  const frontApex = new THREE.Vector3(0, 0, depth);
  const backApex = new THREE.Vector3(0, 0, -depth);

  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];

    // Front face triangle
    vertices.push(frontApex.x, frontApex.y, frontApex.z);
    vertices.push(a.x, a.y, a.z);
    vertices.push(b.x, b.y, b.z);

    // Back face triangle
    vertices.push(backApex.x, backApex.y, backApex.z);
    vertices.push(b.x, b.y, b.z);
    vertices.push(a.x, a.y, a.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  return geo;
}

export function createHeroStar() {
  const root = new THREE.Group();

  // Star assembly (moves from bottom-center -> spiral -> tree apex)
  const starGroup = new THREE.Group();
  starGroup.position.copy(TREE.starRestPos);
  root.add(starGroup);

  // Sculpted 3D silver-white 6-pointed crystalline star
  const starGeo = buildSixPointStarGeometry(0.42, 0.155, 0.12);
  const starMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f4f9ff'),
    emissive: new THREE.Color('#dceeff'),
    emissiveIntensity: 1.55,
    metalness: 0.72,
    roughness: 0.16,
    flatShading: true,
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starGroup.add(starMesh);

  // Secondary slight-offset crystalline gleam core for depth
  const innerStarGeo = buildSixPointStarGeometry(0.24, 0.095, 0.15);
  const innerStarMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.92,
  });
  const innerStarMesh = new THREE.Mesh(innerStarGeo, innerStarMat);
  innerStarMesh.rotation.z = Math.PI / 6;
  starGroup.add(innerStarMesh);

  // Additive 6-ray luminous flare + soft breathing halo billboard
  const flareGeo = new THREE.PlaneGeometry(4.8, 4.8);
  const flareMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uIgniteBurst: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Billboard facing camera while keeping local scale
        vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec2 scale = vec2(
          length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2])),
          length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]))
        );
        mvCenter.xy += position.xy * scale;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uIgniteBurst;
      varying vec2 vUv;

      void main() {
        vec2 uv = (vUv - 0.5) * 2.0;
        float r = length(uv);
        if (r > 1.0) discard;

        float angle = atan(uv.y, uv.x);

        // Soft radiant core & halo with smooth zero-edge fade (no circular cutoff boundary)
        float edgeFade = smoothstep(1.0, 0.18, r);
        float core = exp(-r * r * 26.0);
        float halo = exp(-r * 5.2) * 0.46;

        // Crisp 6-pointed starlight rays aligned with the hexagram vertices
        float rays6 = pow(abs(cos((angle - 1.5708) * 3.0)), 18.0) * exp(-r * (3.6 - uIgniteBurst * 0.75));
        float fineRays = pow(abs(cos((angle - 1.5708) * 3.0 + 0.5236)), 26.0) * exp(-r * 5.2) * 0.4;

        // Subtle shimmer ring during summit ignition
        float ring = exp(-pow((r - (0.14 + uIgniteBurst * 0.58)) * 14.0, 2.0)) * (1.0 - uIgniteBurst) * uIgniteBurst * 2.0;

        float brightness = (core * 1.15 + halo + rays6 * 1.05 + fineRays + ring) * edgeFade * uIntensity;
        vec3 silverBlue = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.99, 0.96), clamp(core + rays6 * 0.5, 0.0, 1.0));
        // Subtle champagne-silver warmth when ignited at tree top
        vec3 col = mix(silverBlue, vec3(1.0, 0.96, 0.88), uIgniteBurst * 0.22);

        gl_FragColor = vec4(col * brightness, clamp(brightness, 0.0, 1.0));
      }
    `,
  });
  const flareMesh = new THREE.Mesh(flareGeo, flareMat);
  starGroup.add(flareMesh);

  // Warm-silver point light traveling with the star
  const starLight = new THREE.PointLight('#dceeff', 3.2, 10, 1.8);
  starGroup.add(starLight);

  // Stage-1 ambient floating stardust around the hovering bottom-center star
  const dustCount = 135;
  const dustPos = new Float32Array(dustCount * 3);
  const dustOrbit = new Float32Array(dustCount * 4); // radius, speed, phase, heightOffset
  const dustSizes = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const rad = 0.42 + Math.pow(Math.random(), 0.75) * 1.95;
    const ang = Math.random() * Math.PI * 2;
    const yOff = (Math.random() - 0.5) * 1.35;

    dustPos[i * 3] = TREE.starRestPos.x + Math.cos(ang) * rad;
    dustPos[i * 3 + 1] = TREE.starRestPos.y + yOff;
    dustPos[i * 3 + 2] = TREE.starRestPos.z + Math.sin(ang) * rad * 0.75;

    dustOrbit[i * 4] = rad;
    dustOrbit[i * 4 + 1] = (Math.random() * 0.35 + 0.12) * (Math.random() < 0.5 ? 1 : -1);
    dustOrbit[i * 4 + 2] = ang;
    dustOrbit[i * 4 + 3] = yOff;

    dustSizes[i] = Math.random() * 2.8 + 1.1;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aOrbit', new THREE.BufferAttribute(dustOrbit, 4));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));

  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uLift: { value: 0.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aOrbit;
      attribute float aSize;
      uniform float uTime;
      uniform float uLift;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        float rad = aOrbit.x + uLift * 1.1;
        float ang = aOrbit.z + uTime * aOrbit.y + uLift * 1.8;
        float yFloat = aOrbit.w + sin(uTime * 0.85 + aOrbit.z * 3.0) * 0.18 + uLift * (1.2 + aOrbit.x * 0.45);

        vec3 pos = vec3(
          cos(ang) * rad,
          0.92 + yFloat,
          0.35 + sin(ang) * rad * 0.72
        );

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float twinkle = 0.45 + 0.55 * sin(uTime * 2.4 + aOrbit.z * 7.0);
        vAlpha = twinkle;
        gl_PointSize = aSize * uPixelRatio * (26.0 / -mvPos.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float glow = exp(-d * d * 20.0) + smoothstep(0.5, 0.0, d) * 0.35;
        vec3 col = vec3(0.84, 0.93, 1.0);
        gl_FragColor = vec4(col, glow * vAlpha * uOpacity);
      }
    `,
  });

  const ambientDust = new THREE.Points(dustGeo, dustMat);
  root.add(ambientDust);

  const tmpPos = new THREE.Vector3();

  return {
    root,
    starGroup,
    getPosition() {
      return starGroup.position;
    },
    update(elapsed, seqTime) {
      flareMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uTime.value = elapsed;

      const breath = 0.86 + 0.14 * Math.sin(elapsed * 2.6);
      const fineFlicker = 0.94 + 0.06 * Math.sin(elapsed * 5.7 + 1.2);

      if (seqTime < TIMELINE.ascentStart) {
        // Stage 1: Hovering at center bottom, breathing & sparkling
        const hoverY = Math.sin(elapsed * 1.9) * 0.11;
        starGroup.position.set(TREE.starRestPos.x, TREE.starRestPos.y + hoverY, TREE.starRestPos.z);
        const s = 0.95 + 0.08 * Math.sin(elapsed * 2.4);
        starGroup.scale.setScalar(s);
        starMesh.rotation.y = Math.sin(elapsed * 0.9) * 0.35;
        starMesh.rotation.z = Math.sin(elapsed * 0.65) * 0.08;

        starMat.emissiveIntensity = 1.45 * breath;
        flareMat.uniforms.uIntensity.value = 0.92 * breath * fineFlicker;
        flareMat.uniforms.uIgniteBurst.value = 0.0;
        starLight.intensity = 3.2 * breath;

        dustMat.uniforms.uOpacity.value = 0.9;
        dustMat.uniforms.uLift.value = 0.0;
      } else if (seqTime < TIMELINE.ascentEnd) {
        // Stage 2 & 3: Takeoff & spiral ascent to the summit
        const rawU = clamp01((seqTime - TIMELINE.ascentStart) / (TIMELINE.ascentEnd - TIMELINE.ascentStart));
        // Gentle acceleration out of rest, graceful glide to summit
        const u = easeInOutCubic(rawU);
        getSpiralPoint(u, tmpPos);
        starGroup.position.copy(tmpPos);

        // Star becomes slightly more compact & blazing bright while spiraling
        const flightScale = THREE.MathUtils.lerp(0.86, 0.72, Math.sin(u * Math.PI));
        starGroup.scale.setScalar(flightScale);
        starMesh.rotation.y = elapsed * 2.4;
        starMesh.rotation.z = Math.sin(elapsed * 3.1) * 0.15;

        const climbBoost = THREE.MathUtils.lerp(1.4, 2.35, u);
        starMat.emissiveIntensity = climbBoost;
        flareMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(1.05, 1.55, u) * fineFlicker;
        flareMat.uniforms.uIgniteBurst.value = 0.0;
        starLight.intensity = THREE.MathUtils.lerp(3.5, 5.2, u);

        // Prelude stardust swirls upward and gently dissipates
        const lift = smoothstep(TIMELINE.ascentStart, TIMELINE.ascentStart + 2.4, seqTime);
        dustMat.uniforms.uLift.value = lift;
        dustMat.uniforms.uOpacity.value = (1.0 - lift) * 0.85;
      } else {
        // Summit reached: Tree-top star burst ignites & shines perpetually
        const sinceIgnite = Math.max(0, seqTime - TIMELINE.topIgnite);
        const burst = clamp01(sinceIgnite / 1.35);
        const ignitePulse = Math.exp(-sinceIgnite * 1.9) * 1.15;

        const gentleFloat = Math.sin(elapsed * 1.6) * 0.035;
        starGroup.position.set(0, TREE.starTopY + gentleFloat, 0);

        const summitScale = 1.14 + ignitePulse * 0.35 + Math.sin(elapsed * 2.2) * 0.035;
        starGroup.scale.setScalar(summitScale);
        starMesh.rotation.y = elapsed * 0.55;
        starMesh.rotation.z = Math.sin(elapsed * 0.8) * 0.04;

        starMat.emissiveIntensity = (1.9 + ignitePulse * 1.4) * (0.9 + 0.1 * breath);
        flareMat.uniforms.uIntensity.value = (1.42 + ignitePulse * 1.1) * (0.88 + 0.12 * Math.sin(elapsed * 2.8)) * fineFlicker;
        flareMat.uniforms.uIgniteBurst.value = burst;
        starLight.intensity = 4.6 + ignitePulse * 4.5;

        dustMat.uniforms.uOpacity.value = 0.0;
      }
    },
    setPixelRatio(pr) {
      dustMat.uniforms.uPixelRatio.value = pr;
    },
  };
}

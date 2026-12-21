import * as THREE from 'three';

export const TREE = {
  baseY: 0.28,
  height: 7.15,
  topY: 7.43,
  starTopY: 7.72,
  starRestPos: new THREE.Vector3(0, 0.92, 0.35),
  baseRadius: 2.52,
  spiralTurns: 5.75,
};

export const TIMELINE = {
  preludeEnd: 2.2,
  ascentStart: 2.2,
  ascentEnd: 7.4,
  treeStart: 2.45,
  treeEnd: 7.45,
  topIgnite: 7.35,
  lakeRingsStart: 8.0,
  bellsStart: 7.75,
  bellsEnd: 9.15,
  baublesStart: 8.35,
  baublesEnd: 9.95,
  snowflakesStart: 9.1,
  snowflakesEnd: 10.45,
  photosStart: 9.5,
  photosEnd: 10.85,
  giftsStart: 9.35,
  giftsEnd: 10.85,
  snowFallStart: 9.2,
  titleReveal: 10.35,
};

export function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t) {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t) {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Computes the hero star & ribbon spiral trajectory position at progress u in [0, 1].
 * u = 0: center-bottom hovering star
 * u > 0: takes off toward +X (right) and +Y (up), spiraling smoothly around the tree cone to the apex.
 */
export function getSpiralPoint(u, target = new THREE.Vector3()) {
  const p = clamp01(u);

  // Smooth takeoff from center bottom, curving right-and-upward into the conical helix
  const launchBlend = smoothstep(0.0, 0.14, p);
  const yCurve = Math.pow(p, 0.94);
  const y = THREE.MathUtils.lerp(TREE.starRestPos.y, TREE.starTopY, yCurve);

  // Outer cone envelope radius at height
  const coneProgress = clamp01((y - TREE.baseY) / TREE.height);
  const coneRadius = TREE.baseRadius * Math.pow(1 - coneProgress, 0.92) + 0.18 * (1 - coneProgress);

  // Radial expansion on takeoff, then tightly following cone down to 0 at apex
  const topTaper = 1 - smoothstep(0.92, 1.0, p);
  const radius = coneRadius * launchBlend * topTaper;

  // Angle sweeps clockwise from front (+Z) toward right (+X)
  // sin(theta) moves +X immediately as theta increases from 0!
  const theta = p * TREE.spiralTurns * Math.PI * 2;
  const x = Math.sin(theta) * radius;
  const z = Math.cos(theta) * radius + TREE.starRestPos.z * (1 - launchBlend);

  return target.set(x, y, z);
}

/**
 * Conical tree radius at normalized height h in [0, 1] with subtle tiered evergreen bough waves.
 */
export function getTreeRadiusAt(h, angle = 0) {
  const clamped = clamp01(h);
  const baseCone = TREE.baseRadius * Math.pow(1 - clamped, 0.88);
  // Subtle organic tier scallops (7 pine bough layers)
  const tierWave = Math.sin(clamped * Math.PI * 14) * 0.085 * (1 - clamped * 0.65);
  const branchLobe = Math.cos(angle * 7 + clamped * 18) * 0.06 * (1 - clamped * 0.5);
  return Math.max(0.04, baseCone + tierWave + branchLobe);
}

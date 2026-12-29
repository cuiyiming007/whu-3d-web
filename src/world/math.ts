export type V2 = [number, number]
export type V3 = [number, number, number]
export const TAU = Math.PI * 2
export const RAD = Math.PI / 180
export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export function smooth(a: number, b: number, t: number) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export function random(seed: number) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0
    return (seed >>> 0) / 4294967296
  }
}
export const shade = (color: number, f: number) =>
  (Math.min(255, (color >> 16) * f) << 16) |
  (Math.min(255, ((color >> 8) & 255) * f) << 8) |
  Math.min(255, (color & 255) * f) | 0

/** Rectangular, rotated plan. Positive yaw maps local +z to the east on the page. */
export class Frame {
  readonly c: number
  readonly s: number
  constructor(readonly x = 0, readonly z = 0, readonly yaw = 0) {
    this.c = Math.cos(yaw)
    this.s = Math.sin(yaw)
  }
  world(x: number, z: number): V2 {
    return [this.x + this.c * x + this.s * z, this.z - this.s * x + this.c * z]
  }
  local(x: number, z: number): V2 {
    return [(x - this.x) * this.c - (z - this.z) * this.s, (x - this.x) * this.s + (z - this.z) * this.c]
  }
}

export function inside(poly: V2[], x: number, z: number) {
  let on = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j]
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) on = !on
  }
  return on
}
export function boundsOf(points: V2[]) {
  const xs = points.map(p => p[0]), zs = points.map(p => p[1])
  const l = Math.min(...xs), r = Math.max(...xs), n = Math.min(...zs), s = Math.max(...zs)
  return { l, r, n, s, x: (l+r)/2, z: (n+s)/2, width: r-l, depth: s-n }
}
export function distToSegment(x: number, z: number, a: V2, b: V2) {
  const dx = b[0]-a[0], dz = b[1]-a[1]
  const t = clamp(((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz || 1))
  return Math.hypot(x-a[0]-t*dx, z-a[1]-t*dz)
}

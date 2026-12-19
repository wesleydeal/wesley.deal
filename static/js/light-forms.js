// Sample in orb-local coordinates. Each form writes into the same scratch
// vector and returns its position along the preset's color gradient.
const tau = 2 * Math.PI;
export const forms = {
  'Throat of Light'(p, u, v, t) {
    const h = Math.random() * 2 - 1;
    const a = tau * Math.floor(48 * u) / 48 + 2.7 * h + t + v * 0.095;
    const r = (0.28 + 0.95 * h * h) * (1 + 0.13 * Math.sin(6 * a + 9 * h - 2 * t));
    p[0] = r * Math.cos(a);
    p[1] = r * Math.sin(a);
    p[2] = h * 2.5;
    return 0.5 + 0.5 * Math.cos(5 * h - t);
  },
  'Möbius Strip'(p, u, v, t) {
    const a = tau * u, b = a / 2 + t;
    const r = 0.86 + 0.48 * v * Math.cos(b);
    p[0] = r * Math.cos(a);
    p[1] = r * Math.sin(a);
    p[2] = 0.48 * v * Math.sin(b);
    return Math.abs(v);
  },
  'Wave Basin'(p, u, v, t) {
    const x = 7 * (u - 0.5), z = 5 * v;
    const wave = Math.sin(3 * x + 2 * z - 3 * t) + Math.cos(5 * z - x + t);
    p[0] = x;
    p[1] = 0.11 * wave + 0.04 * Math.cos(12 * x + 8 * z + t);
    p[2] = z;
    return 0.5 + 0.25 * wave;
  },
  'Petal Whorls'(p, u, v, t) {
    const n = Math.floor(13 * u), h = 13 * u - n;
    const opening = 0.62 + 0.3 * Math.sin(t * 1.4) + n / 26;
    const a = n * 2.39996 + t * 0.32 + v * 0.26 * Math.sin(Math.PI * h);
    const r = h * opening;
    p[0] = r * Math.cos(a);
    p[1] = r * Math.sin(a);
    p[2] = 0.52 * Math.sin(3 * h) - 0.65 * h + r * r * 0.42 + v * v * 0.09;
    return h;
  },
  'Nested Cubes'(p, u, v, t) {
    const k = Math.floor(12 * u), layer = Math.floor(Math.random() * 5);
    const a = t * (0.55 + 0.16 * layer) + layer * 0.38;
    const r = 0.82 - layer * 0.15 + v * 0.019;
    const x = k < 4 ? 24 * u - 2 * k - 1 : (k & 1 ? 1 : -1);
    const y = k >= 4 && k < 8 ? 24 * u - 2 * k - 1 : (k & 2 ? 1 : -1);
    const zSide = k < 4 ? k & 1 : k & 2;
    const z = k >= 8 ? 24 * u - 2 * k - 1 : (zSide ? 1 : -1);
    p[0] = r * (x * Math.cos(a) - z * Math.sin(a));
    p[1] = r * y;
    p[2] = r * (x * Math.sin(a) + z * Math.cos(a));
    return layer / 4;
  },
  'Dust Rings'(p, u, v, t) {
    const a = u * tau;
    const band = Math.floor(Math.random() * 7);
    const r = 0.48 + band * 0.18 + v * 0.072;
    p[0] = r * Math.cos(a);
    p[1] = r * Math.sin(a);
    p[2] = 0.16 * Math.sin(3 * a + t + band * 0.44) + 0.04 * v;
    return 0.5 + 0.5 * Math.cos(a - t + band * 0.75);
  },
  'Double Helix'(p, u, v, t) {
    const rung = Math.random() < 0.26;
    const h = rung ? Math.floor(u * 64) / 64 : u;
    const a = 6 * Math.PI * h - 2 * t;
    const r = rung ? v * 0.49 : (Math.random() < 0.5 ? -1 : 1) * (0.49 + 0.08 * v);
    p[0] = (h - 0.5) * 4;
    p[1] = r * Math.cos(a);
    p[2] = r * Math.sin(a);
    return 0.5 + 0.85 * r;
  }
};

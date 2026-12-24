import { createElement } from 'react';

// Outils communs aux dessins SVG. Le hasard est tiré d'une graine : un même plat a toujours la même image.

export function tirage(texte) {
  let a = 2166136261;
  for (const c of texte) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n1 = (x) => Math.round(x * 10) / 10;

export const groupe = (...enfants) => createElement('g', null, ...enfants);

// n points dans l'ellipse z, le plus loin possible les uns des autres.
export function semer(rnd, n, z) {
  const points = [];
  for (let i = 0; i < n; i++) {
    let mieux = null;
    let loin = -1;
    for (let k = 0; k < 9; k++) {
      const a = rnd() * 2 * Math.PI;
      const r = Math.sqrt(rnd());
      const p = [z.x + Math.cos(a) * r * z.rx, z.y + Math.sin(a) * r * (z.ry ?? z.rx)];
      const d = Math.min(...points.map((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2), 1e6);
      if (d > loin) [mieux, loin] = [p, d];
    }
    points.push(mieux);
  }
  return points;
}

// Un trait de longueur nulle à bout rond est un disque : des dizaines de grains tiennent dans un seul path.
export const disques = (points, dx = 0, dy = 0) => points.map(([x, y]) => `M${n1(x + dx)} ${n1(y + dy)}h.01`).join('');

export function batons(rnd, points, longueur, courbe = 0) {
  return points
    .map(([x, y]) => {
      const a = rnd() * Math.PI;
      const [c, s] = [Math.cos(a) * longueur * 0.5, Math.sin(a) * longueur * 0.5];
      const k = (rnd() - 0.5) * 2 * courbe;
      return `M${n1(x - c)} ${n1(y - s)}Q${n1(x - s * k)} ${n1(y + c * k)} ${n1(x + c)} ${n1(y + s)}`;
    })
    .join('');
}

// Contour fermé et souple, un peu irrégulier.
export function tache(rnd, { x, y, rx, ry = rx }, irregulier = 0.08, cotes = 11) {
  const pts = Array.from({ length: cotes }, (_, i) => {
    const a = (i / cotes) * 2 * Math.PI;
    const k = 1 + (rnd() - 0.5) * 2 * irregulier;
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
  });
  const p = (i) => pts[(i + cotes) % cotes];
  let d = `M${n1(p(0)[0])} ${n1(p(0)[1])}`;
  for (let i = 0; i < cotes; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return `${d}Z`;
}

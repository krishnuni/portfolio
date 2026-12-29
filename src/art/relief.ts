import { cols, rows, size, east, south, type Basin } from '../lib/drainage.ts';

export const pi = Math.PI;
export const initialView = { yaw: (-42 * pi) / 180, tilt: (43 * pi) / 180 };
export type Camera = typeof initialView;
const exaggeration = 1.85;
const base = 95;
const clamp = (t: number) => Math.max(0, Math.min(1, t));

// Fixed north-west light, with a wider neighbourhood for the skylight.
// Compute once in world space so the shading stays on the rock as it turns.
function lighting(z: Float64Array) {
  const light = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const x = i % cols,
      y = Math.floor(i / cols);
    const dx = (z[i + (x < cols - 1 ? 1 : 0)] - z[i - (x > 0 ? 1 : 0)]) / (2 * east);
    const dy = (z[i + (y < rows - 1 ? cols : 0)] - z[i - (y > 0 ? cols : 0)]) / (2 * south);
    const sun = (0.43 + 1.08 * dx + 0.78 * dy) / Math.hypot(1, 1.5 * dx, 1.5 * dy);
    let sky = 0;
    for (let v = -1; v <= 1; v++)
      for (let u = -1; u <= 1; u++) {
        if (!v && !u) continue;
        let slope = 0;
        const run = Math.hypot(u * east, v * south);
        for (let k = 1; k <= 32; k *= 2) {
          if (x + u * k < 0 || x + u * k >= cols || y + v * k < 0 || y + v * k >= rows) break;
          slope = Math.max(slope, (z[i + (u + cols * v) * k] - z[i]) / (run * k));
        }
        sky += 1 - slope / Math.sqrt(1 + slope * slope);
      }
    light[i] = clamp(0.13 + 0.56 * sun + 0.066 * (sky - 4));
  }
  return light;
}

// Orthographic triangle rasteriser. A shared depth buffer makes the relief,
// shaded side walls, drainage traces and pointer picks agree at every angle.
export function relief(model: Basin) {
  const { z } = model;
  const shade = lighting(z);
  const x = new Float32Array(size * 2),
    y = x.slice(),
    depth = x.slice();
  const height = new Float32Array(size * 2).fill(base);
  height.set(z);
  let width = 0,
    h = 0,
    scale = 1,
    step = 1;
  let buffer = new Float32Array(),
    ids = new Int32Array(),
    rgba = new Uint8ClampedArray();
  function triangle(a: number, b: number, c: number, wall = 0) {
    const ax = x[a],
      ay = y[a],
      bx = x[b] - ax,
      by = y[b] - ay,
      cx = x[c] - ax,
      cy = y[c] - ay;
    const det = bx * cy - by * cx;
    if (Math.abs(det) < 0.0001) return;
    const l = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx))),
      r = Math.min(width - 1, Math.floor(ax + Math.max(0, bx, cx)));
    const top = Math.max(0, Math.ceil(ay + Math.min(0, by, cy))),
      bottom = Math.min(h - 1, Math.floor(ay + Math.max(0, by, cy)));
    const ux = cy / det,
      uy = -cx / det,
      vx = -by / det,
      vy = bx / det;
    const za = height[a],
      zb = height[b] - za,
      zc = height[c] - za;
    const da = depth[a],
      db = depth[b] - da,
      dc = depth[c] - da;
    const sa = wall ? 0 : shade[a],
      sb = wall ? 0 : shade[b] - sa,
      sc = wall ? 0 : shade[c] - sa;
    const gradient = Math.min(12, Math.hypot(zb * ux + zc * vx, zb * uy + zc * vy) * step);
    for (let j = top; j <= bottom; j++) {
      let u = ux * (l - ax) + uy * (j - ay),
        v = vx * (l - ax) + vy * (j - ay);
      for (let i = l, n = j * width + l; i <= r; i++, n++, u += ux, v += vx) {
        if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
        const d = da + db * u + dc * v;
        if (d < buffer[n]) continue;
        buffer[n] = d;
        const t = za + zb * u + zc * v;
        const k = n * 4;
        rgba[k + 3] = 255;
        if (wall) {
          ids[n] = -1;
          const line = clamp(1 - Math.abs(t - 50 * Math.round(t / 50)) / Math.max(1, gradient));
          const side = wall * (0.78 + 0.00065 * t);
          rgba[k] = 10 + side * 11 + line * 14;
          rgba[k + 1] = 22 + side * 40 + line * 35;
          rgba[k + 2] = 56 + side * 92 + line * 60;
          continue;
        }
        ids[n] = Math.max(u, v) <= 1 - u - v ? a : u > v ? b : c;
        const m = sa + sb * u + sc * v;
        const elevation = clamp((t - 245) / 840);
        const highlight = clamp((elevation - 0.63) * 2.7) * (0.27 + 0.73 * m);
        const near = Math.round(t / 40);
        const line =
          clamp(1 - Math.abs(t - near * 40) / Math.max(0.3, gradient * (near % 5 ? 0.69 : 1.12))) *
          (near % 5 ? 0.57 : 1);
        rgba[k] = 9 + 16 * m + 40 * m * elevation + highlight * 137 + line * 79;
        rgba[k + 1] = 24 + 53 * m + 73 * elevation * m + highlight * 104 + line * 98;
        rgba[k + 2] = 70 + 143 * m + 54 * elevation + highlight * 12 + line * 74;
      }
    }
  }
  function wall(a: number, b: number, l: number) {
    triangle(a, b, b + size, l);
    triangle(a, b + size, a + size, l);
  }
  function render(image: ImageData, view: Camera, pixel: number) {
    width = image.width;
    h = image.height;
    step = pixel;
    if (buffer.length !== width * h) {
      buffer = new Float32Array(width * h);
      ids = new Int32Array(width * h);
    }
    buffer.fill(-Infinity);
    ids.fill(-1);
    rgba = image.data;
    rgba.fill(0);
    const c = Math.cos(view.yaw),
      s = Math.sin(view.yaw);
    const tilt = Math.sin(view.tilt),
      rise = Math.cos(view.tilt);
    const dx = (cols - 1) * east,
      dy = (rows - 1) * south;
    const span = Math.abs(c) * dx + Math.abs(s) * dy;
    const reach = Math.abs(s) * dx + Math.abs(c) * dy;
    // Fit the actual silhouette, including the two visible cross-sections.
    let min = Infinity,
      max = -Infinity;
    for (let i = 0; i < size; i++) {
      const X = (i % cols) * east - dx * 0.5,
        Y = Math.floor(i / cols) * south - dy * 0.5;
      const along = s * X + c * Y,
        altitude = (z[i] - base) * exaggeration;
      x[i] = x[i + size] = c * X - s * Y;
      y[i + size] = along * tilt;
      y[i] = y[i + size] - altitude * rise;
      depth[i + size] = along * rise;
      depth[i] = depth[i + size] + altitude * tilt;
      min = Math.min(min, y[i]);
      max = Math.max(max, y[i + size]);
    }
    scale = Math.min(
      (width - 44 * step) / Math.max(span, 6550),
      (h - 36 * step) / Math.max(max - min, reach * tilt, 3500),
    );
    for (let i = 0; i < size * 2; i++) {
      x[i] = width * 0.5 + x[i] * scale;
      y[i] = h * 0.5 + (y[i] - (max + min) * 0.5) * scale;
    }
    const nearRow = c >= 0 ? size - cols : 0,
      nearCol = s >= 0 ? cols - 1 : 0;
    for (let i = nearRow; i < nearRow + cols - 1; i++) wall(i, i + 1, c > 0 ? 0.53 : 1);
    for (let i = nearCol; i < size - cols; i += cols) wall(i, i + cols, s > 0 ? 1 : 0.77);
    for (let i = 0; i < size - cols; i++) {
      if (i % cols === cols - 1) continue;
      triangle(i, i + 1, i + cols);
      triangle(i + 1, i + 1 + cols, i + cols);
    }
  }
  function pick(px: number, py: number) {
    const i = Math.round(px),
      j = Math.round(py);
    return i < 0 || j < 0 || i >= width || j >= h ? -1 : ids[i + j * width];
  }
  // Projected vertices may sit between pixels. A sub-cell tolerance keeps a
  // channel on its own face while still hiding it behind a nearer ridge.
  function visible(i: number) {
    if (y[i] < 0 || x[i] < 0) return false;
    const n = pick(x[i], y[i]);
    return n === i || depth[i] + 19 >= buffer[Math.round(x[i]) + width * Math.round(y[i])];
  }
  return { x, y, render, pick, visible };
}

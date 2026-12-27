// Bespoke Irish postal envelope & gauge icon for An Post Size & Rate Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  const left = n * 0.18;
  const right = n * 0.82;
  const top = n * 0.28;
  const bottom = n * 0.72;
  const midX = n * 0.50;
  const flapY = n * 0.53;
  const slotY = n * 0.82;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const onRect =
        (py >= top - stroke && py <= bottom + stroke && (Math.abs(px - left) <= stroke || Math.abs(px - right) <= stroke)) ||
        (px >= left - stroke && px <= right + stroke && (Math.abs(py - top) <= stroke || Math.abs(py - bottom) <= stroke));
      const onFlap =
        distToSegment(px, py, left, top, midX, flapY) <= stroke ||
        distToSegment(px, py, right, top, midX, flapY) <= stroke;
      const onGauge =
        px >= left && px <= right && Math.abs(py - slotY) <= stroke * 0.85;
      const ink = onRect || onFlap || onGauge;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x006847, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png, { flag: 'wx' });
}

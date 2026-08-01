import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {basename} from 'node:path';
import {deflateSync} from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// Sizes are derived from the manifest so the two cannot drift: adding an icon
// entry (or an action.default_icon size) produces the matching PNG.
const manifest = JSON.parse(await readFile('public/manifest.json', 'utf8'));
const declaredIcons = {
  ...(manifest.icons ?? {}),
  ...(manifest.action?.default_icon ?? {}),
};
const ICON_SIZES = [
  ...new Set(Object.keys(declaredIcons).map((size) => Number(size))),
].sort((left, right) => left - right);
if (ICON_SIZES.length === 0) {
  throw new Error('ICON_SIZES_EMPTY: the manifest declares no icons');
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, checksum]);
}

function pixel(size, x, y) {
  const scale = size / 128;
  const inStem =
    x >= 56 * scale && x < 72 * scale && y >= 38 * scale && y < 102 * scale;
  const inBar =
    x >= 28 * scale && x < 100 * scale && y >= 38 * scale && y < 54 * scale;
  const circleDistance = Math.hypot(x - 91 * scale, y - 91 * scale);
  if (circleDistance < 13 * scale) return [44, 197, 161, 255];
  if (inStem || inBar) return [245, 247, 250, 255];
  return [22, 50, 79, 255];
}

function png(size) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);

  const rows = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    rows[rowStart] = 0;
    for (let x = 0; x < size; x += 1) {
      rows.set(pixel(size, x, y), rowStart + 1 + x * 4);
    }
  }

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, {level: 9})),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

await mkdir('public/icons', {recursive: true});
for (const size of ICON_SIZES) {
  const declaredPath = declaredIcons[String(size)];
  const fileName =
    declaredPath === undefined ? `icon_${size}.png` : basename(declaredPath);
  await writeFile(`public/icons/${fileName}`, png(size));
}

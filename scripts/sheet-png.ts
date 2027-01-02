/*
 * Reads and writes the full-sheet PNGs that `frame-kit psd export` renders, for
 * the `build-*.ts` scripts that finish a frame's art before `psd assets`.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

/** The sheet, in pixels: the full printed card, bleed included. */
export const WIDTH = 3264;
export const HEIGHT = 4440;

/** A value that is always there, as far as the caller knows. */
export const at = (values: ArrayLike<number>, i: number) => values[i] ?? 0;

/** The RGBA pixels of an 8-bit RGBA PNG: a full sheet, unless given a size. */
export function readSheet(
  path: URL,
  { width = WIDTH, height = HEIGHT } = {},
): Uint8Array {
  const file = readFileSync(path);
  const data: Buffer[] = [];
  for (let start = 8; start < file.length;) {
    const length = file.readUInt32BE(start);
    const type = file.toString("latin1", start + 4, start + 8);
    const body = file.subarray(start + 8, start + 8 + length);
    if (type === "IHDR") {
      const isSheet =
        body.readUInt32BE(0) === width &&
        body.readUInt32BE(4) === height &&
        body[8] === 8 &&
        body[9] === 6 &&
        body[12] === 0;
      if (!isSheet) {
        throw new Error(`${path.pathname}: not an 8-bit RGBA PNG of that size`);
      }
    } else if (type === "IDAT") {
      data.push(body);
    }
    start += length + 12;
  }
  const lines = inflateSync(Buffer.concat(data));
  const stride = width * 4;
  const out = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    const filter = at(lines, start);
    for (let i = 0; i < stride; i++) {
      const here = y * stride + i;
      const left = i < 4 ? 0 : at(out, here - 4);
      const up = y === 0 ? 0 : at(out, here - stride);
      let guess = 0;
      if (filter === 1) {
        guess = left;
      } else if (filter === 2) {
        guess = up;
      } else if (filter === 3) {
        guess = (left + up) >> 1;
      } else if (filter === 4) {
        const corner = i < 4 || y === 0 ? 0 : at(out, here - stride - 4);
        const toLeft = Math.abs(up - corner);
        const toUp = Math.abs(left - corner);
        const toCorner = Math.abs(left + up - 2 * corner);
        const nearest = toUp <= toCorner ? up : corner;
        guess = toLeft <= toUp && toLeft <= toCorner ? left : nearest;
      }
      out[here] = at(lines, start + 1 + i) + guess;
    }
  }
  return out;
}

/**
 * Writes RGBA pixels as a PNG, a full sheet unless given a size, each line
 * stored less the one above it. Makes the folder if it is missing.
 */
export function writeSheet(
  path: URL,
  pixels: Uint8Array,
  { width = WIDTH, height = HEIGHT, level = 1 } = {},
) {
  const stride = width * 4;
  const lines = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    lines[start] = 2;
    for (let i = 0; i < stride; i++) {
      const above = y === 0 ? 0 : at(pixels, (y - 1) * stride + i);
      lines[start + 1 + i] = at(pixels, y * stride + i) - above;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // 8-bit RGBA.
  header.set([8, 6], 8);
  const chunk = (type: string, body: Buffer) => {
    const tagged = Buffer.concat([Buffer.from(type, "latin1"), body]);
    const ends = Buffer.alloc(8);
    ends.writeUInt32BE(body.length, 0);
    ends.writeUInt32BE(crc32(tagged), 4);
    return [ends.subarray(0, 4), tagged, ends.subarray(4)];
  };
  mkdirSync(new URL(".", path), { recursive: true });
  writeFileSync(
    path,
    Buffer.concat([
      Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
      ...chunk("IHDR", header),
      ...chunk("IDAT", deflateSync(lines, { level })),
      ...chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

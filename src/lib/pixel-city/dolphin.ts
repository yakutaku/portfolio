// A tiny pixel dolphin for the hero's water, facing right (the shader mirrors it).
// Each character is one city pixel:  . clear   d back   b body   w belly   e eye
// A 1px outline (o) is added in code, so the dolphin reads over light sky and dark buildings alike.
// Cells are square so the dive can be the rise turned 90° clockwise.

const RISING = [
  '................',
  '................',
  '.............bb.',
  '...........dbbbb',
  '..........dbbbeb',
  '.........dbbbbw.',
  '.....dd.dbbbbww.',
  '.....dddbbbbww..',
  '......dbbbbbww..',
  '.....dbbbbbww...',
  '....dbbbbbww....',
  '...dbbbbbww.....',
  '..dbbbbww.......',
  'dddbbww.........',
  '.dd.............',
  '................',
];

const PEAK = [
  '................',
  '................',
  '................',
  '.......dd.......',
  '......ddd.......',
  '....dddddddd....',
  '..ddbbbbbbbbdd..',
  '.dbbbbbbbbbbbbd.',
  'ddbbbbbbbbbbebbb',
  'd.bwwwwwwwwwwbb.',
  'd..wwwwwwwwww...',
  '.......ww.......',
  '................',
  '................',
  '................',
  '................',
];

const turnClockwise = (rows: string[]) =>
  rows.map((_, y) => rows.map((_, x) => rows[rows.length - 1 - x][y]).join(''));

// One clear pixel of margin on every side, so the outline never falls off the cell.
const pad = (rows: string[]) => {
  const blank = '.'.repeat(rows[0].length + 2);
  return [blank, ...rows.map((row) => `.${row}.`), blank];
};

const outline = (rows: string[]) =>
  rows.map((row, y) =>
    [...row].map((c, x) => {
      if (c !== '.') return c;
      const solid = (yy: number, xx: number) => (rows[yy]?.[xx] ?? '.') !== '.';
      return solid(y - 1, x) || solid(y + 1, x) || solid(y, x - 1) || solid(y, x + 1) ? 'o' : '.';
    }).join(''),
  );

/** Rising, peak, diving. */
export const DOLPHIN_FRAMES = [RISING, PEAK, turnClockwise(RISING)].map((rows) => outline(pad(rows)));
export const DOLPHIN_SIZE = DOLPHIN_FRAMES[0].length; // cells are square
export const DOLPHIN_KEYS = '.dbweo'; // index = class stored in the texture

/** RGBA atlas: frames side by side, class index × 50 in the red channel. */
export function dolphinAtlas(): Uint8Array {
  const width = DOLPHIN_SIZE * DOLPHIN_FRAMES.length;
  const data = new Uint8Array(width * DOLPHIN_SIZE * 4);
  DOLPHIN_FRAMES.forEach((rows, f) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < DOLPHIN_SIZE; x++) {
        const i = (y * width + f * DOLPHIN_SIZE + x) * 4;
        data[i] = DOLPHIN_KEYS.indexOf(row[x]) * 50;
        data[i + 3] = 255;
      }
    });
  });
  return data;
}

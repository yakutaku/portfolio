// Little pixel dolphins for the hero's water, drawn facing right (the shader mirrors them).
// Each character is one city pixel:
//   . clear   d back   b body   w belly   e eye   p board   s board stripe   f spray
// A 1px outline (o) is added in code around everything but spray, so the dolphins read
// over light sky and dark buildings alike. Generated from a small vector dolphin, then kept
// here as plain grids so they're easy to touch up by hand.

const RISING = [
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '.................d....',
  '............ddddd.....',
  '..........ddbbew......',
  '.....dddddbbbbww......',
  '.......ddbbbbwww......',
  '.......dbbbbwww.......',
  '......ddbbbwwdd.......',
  '......dbbwwwwdd.......',
  '.....dbbwwww..d.......',
  '.....dbwww............',
  '....dbb...............',
  '..ddd.................',
  '...d..................',
  '...d..................',
  '......................',
  '......................',
  '......................',
];

const PEAK = [
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '........dd............',
  '.........dd...........',
  '.........dddddd.......',
  '......dddbbbbbbd......',
  'd...ddbbbbbbbbbed.....',
  '.dddbbbbbbbbbbbbwddd..',
  '.d..bwwwwwwwwwwww.....',
  'd........wwwdd........',
  '............d.........',
  '............d.........',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
];

const DIVING = [
  '......................',
  '......................',
  '....d.................',
  '....d.................',
  '...dd.................',
  '..ddddd.....d.........',
  '.....bbddd..d.........',
  '......bbbbdddd........',
  '......wwbbbddd........',
  '.......wwbbbbd........',
  '........wwbbbbd.......',
  '........wwwbbbbd......',
  '.........wwwbbbd......',
  '..........dwwwbe......',
  '.........dddwwwd......',
  '...............wd.....',
  '.................d....',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
];

const FIN_UP = [
  '......................',
  '......................',
  '......................',
  '............d.........',
  '............b.........',
  '...........dbw........',
  '..........dbew........',
  '.........dbbww..dd....',
  '.........dbbww.dd.....',
  '........dbbbwwdd......',
  '........dbbbww........',
  '......dddbbbww........',
  '.....ddddbbwww........',
  '........dbbww.........',
  '........dbbww.........',
  '........dbww..........',
  '........dbw...........',
  '........dbb...........',
  '........db............',
  '........dd............',
  '.......ddd............',
  '.........d............',
];

const FIN_DOWN = [
  '......................',
  '......................',
  '......................',
  '............d.........',
  '............b.........',
  '...........dbw........',
  '..........dbew........',
  '.........dbbww........',
  '.........dbbww........',
  '........dbbbww........',
  '........dbbbww........',
  '......dddbbbwwdd......',
  '.....ddddbbwww.dd.....',
  '........dbbww...dd....',
  '........dbbww.........',
  '........dbww..........',
  '........dbw...........',
  '........dbb...........',
  '........db............',
  '........dd............',
  '.......ddd............',
  '.........d............',
];

const SURF_A = [
  '............d.........',
  '...........dd.........',
  '...........dw.........',
  '..........dbw.........',
  '.........debw.........',
  '.........dbbww........',
  '........dbbbwd........',
  '........dbbbwdd.......',
  '.......ddbbbwwdd......',
  '......dddbbwww........',
  '.....ddddbbww.........',
  '........dbbww.........',
  '........dbbww.........',
  '.........dbw..........',
  '..f......dbw..........',
  'f........db...........',
  '.f.......db...........',
  'f........d..........s.',
  '.f.sssssssssssssssss..',
  '..pppppppppppppppppp..',
  '...sssssssssssss......',
  '....pp................',
];

const SURF_B = [
  '...........d..........',
  '...........d..........',
  '..........dd..........',
  '.........debw.........',
  '.........dbbw.........',
  '........dbbbwddd......',
  '........dbbbwd........',
  '........dbbbww........',
  '.......ddbbbww........',
  '......dddbbwww........',
  '.....dd.dbbww.........',
  '........dbbww.........',
  '.........bbww.........',
  '.f.......dbw..........',
  'f........dbb..........',
  '.........db...........',
  'f.........d...........',
  '.f.......dd.........s.',
  'f..sssssssssssssssss..',
  '..pppppppppppppppppp..',
  '...sssssssssssss......',
  '....pp................',
];

// One clear pixel of margin on every side, so the outline never falls off the cell.
const pad = (rows: string[]) => {
  const blank = '.'.repeat(rows[0].length + 2);
  return [blank, ...rows.map((row) => `.${row}.`), blank];
};

const outline = (rows: string[]) =>
  rows.map((row, y) =>
    [...row].map((c, x) => {
      if (c !== '.') return c;
      const solid = (yy: number, xx: number) => !'.f'.includes(rows[yy]?.[xx] ?? '.');
      return solid(y - 1, x) || solid(y + 1, x) || solid(y, x - 1) || solid(y, x + 1) ? 'o' : '.';
    }).join(''),
  );

/** Frame indices, in atlas order. */
export const Frame = { Rising: 0, Peak: 1, Diving: 2, FinUp: 3, FinDown: 4, SurfA: 5, SurfB: 6 } as const;
export const DOLPHIN_FRAMES = [RISING, PEAK, DIVING, FIN_UP, FIN_DOWN, SURF_A, SURF_B].map((rows) => outline(pad(rows)));
export const DOLPHIN_SIZE = DOLPHIN_FRAMES[0].length; // cells are square
export const DOLPHIN_KEYS = '.dbweopsf'; // index = class stored in the texture
export const DOLPHIN_CLASS_STEP = 25; // red channel = class × 25

/** RGBA atlas: frames side by side, class index in the red channel. */
export function dolphinAtlas(): Uint8Array {
  const width = DOLPHIN_SIZE * DOLPHIN_FRAMES.length;
  const data = new Uint8Array(width * DOLPHIN_SIZE * 4);
  DOLPHIN_FRAMES.forEach((rows, f) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < DOLPHIN_SIZE; x++) {
        const i = (y * width + f * DOLPHIN_SIZE + x) * 4;
        data[i] = DOLPHIN_KEYS.indexOf(row[x]) * DOLPHIN_CLASS_STEP;
        data[i + 3] = 255;
      }
    });
  });
  return data;
}

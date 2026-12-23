// When the dolphins appear and how they move. Pure timing: the scene draws them.
// Three acts, one at a time, all on the scene's own clock (so they stop whenever it does):
//   jump  – now and then, sometimes with a friend right behind
//   wave  – every 2 minutes, a dolphin rises up and waves a flipper
//   surf  – every 3 minutes, a dolphin rides a surfboard across the water

import { HORIZON } from './city';
import { DOLPHIN_SIZE, Frame } from './dolphin';

export const DOLPHIN_SLOTS = 2;

/** One dolphin on screen. Only the part above `waterRow` shows. */
export interface DolphinSlot {
  left: number;
  top: number;
  frame: number;
  mirrored: boolean;
  waterRow: number;
}

type Ripple = (x: number, y: number, strength: number) => void;
type Act = (t: number) => (DolphinSlot | null)[] | 'done';

// Jumps are rare on purpose: a small reward for lingering, not a loop to watch.
const FIRST_JUMP = [4, 7]; // seconds after the scene starts
const JUMP_GAP = [20, 40];
const PAIR_CHANCE = 0.25;
const WAVE_EVERY = 120;
const SURF_EVERY = 180;
const REST = 3; // quiet seconds between acts

const between = ([lo, hi]: number[]) => lo + Math.random() * (hi - lo);
const easeIn = (u: number) => u * u;
const easeOutBack = (u: number) => {
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2;
};

function jump(t0: number, gridW: number, ripple: Ripple): Act {
  const dir = Math.random() < 0.5 ? 1 : -1;
  const dist = 26 + Math.random() * 8;
  const height = 12 + Math.random() * 4;
  const dur = 1.4 + Math.random() * 0.3;
  const room = Math.max(0, gridW - dist - 32);
  const x0 = dir === 1 ? 16 + Math.random() * room : gridW - 16 - Math.random() * room;
  // Deep enough that even the top of the arc stays in front of the water, not the buildings.
  const row = HORIZON + Math.ceil(height) + 6 + Math.round(Math.random() * 10);
  const riders = [{ start: t0, x0, row, out: false, in: false }];
  if (Math.random() < PAIR_CHANCE) riders.push({ start: t0 + 0.35, x0: x0 - dir * 10, row: row + 2, out: false, in: false });

  return (t) => {
    let alive = false;
    const slots = riders.map((r, i) => {
      const u = (t - r.start) / dur;
      if (u < 0) {
        alive = true;
        return null;
      }
      if (u >= 1) return null;
      alive = true;
      if (!r.out) { ripple(r.x0, r.row, i ? 0.9 : 1.2); r.out = true; }
      if (u > 0.85 && !r.in) { ripple(r.x0 + dir * dist, r.row, 1.4); r.in = true; }
      const cx = r.x0 + dir * dist * u;
      const cy = r.row + 4 - height * 4 * u * (1 - u); // starts and ends just under the surface
      const frame = u < 0.38 ? Frame.Rising : u < 0.62 ? Frame.Peak : Frame.Diving;
      return { left: Math.round(cx - DOLPHIN_SIZE / 2), top: Math.round(cy - DOLPHIN_SIZE / 2), frame, mirrored: dir < 0, waterRow: r.row };
    });
    return alive ? slots : 'done';
  };
}

function wave(t0: number, gridW: number, ripple: Ripple): Act {
  const RISE = 0.6;
  const HOLD = 2.6;
  const SINK = 0.6;
  const LIFT = 20; // rows of the sprite above water while waving: up on its tail, only the flukes under
  const mirrored = Math.random() < 0.5;
  const x = gridW * (0.25 + Math.random() * 0.5);
  // Low enough that the head stays in front of the water, not the buildings, so the face reads.
  const row = HORIZON + LIFT + 6 + Math.round(Math.random() * 6);
  let lastChurn = 0;
  let sank = false;
  ripple(x, row, 1.3);

  return (t) => {
    const s = t - t0;
    if (s >= RISE + HOLD + SINK) return 'done';
    let lift: number;
    if (s < RISE) {
      lift = LIFT * easeOutBack(s / RISE);
    } else if (s < RISE + HOLD) {
      lift = LIFT + Math.sin((s - RISE) * 6) * 0.8; // treading water
      if (s - lastChurn > 0.5) { ripple(x, row, 0.5); lastChurn = s; }
    } else {
      lift = LIFT * (1 - easeIn((s - RISE - HOLD) / SINK));
      if (!sank) { ripple(x, row, 1); sank = true; }
    }
    const waving = s >= RISE && s < RISE + HOLD;
    const frame = waving && Math.floor((s - RISE) / 0.22) % 2 === 0 ? Frame.FinUp : Frame.FinDown;
    return [{ left: Math.round(x - DOLPHIN_SIZE / 2), top: Math.round(row - lift), frame, mirrored, waterRow: row }];
  };
}

function surf(t0: number, gridW: number, ripple: Ripple): Act {
  const DUR = 8;
  const BOARD_BOTTOM = 22; // the hull sits on the surface; the fin stays under it
  const row = HORIZON + 30; // closer to the viewer than the jumps
  let lastWake = -1;

  return (t) => {
    const s = t - t0;
    if (s >= DUR) return 'done';
    const x = -DOLPHIN_SIZE + (gridW + DOLPHIN_SIZE) * (s / DUR);
    const bob = Math.round(Math.sin(s * 5));
    const frame = Math.floor(s / 0.35) % 2 ? Frame.SurfB : Frame.SurfA;
    if (s - lastWake > 0.4) { ripple(x + 3, row, 0.5); lastWake = s; } // wake off the tail of the board
    return [{ left: Math.round(x), top: row - BOARD_BOTTOM + bob, frame, mirrored: false, waterRow: row }];
  };
}

/** Returns an update function: call it every frame with the scene time; it returns what to draw. */
export function createDolphinShow(ripple: Ripple) {
  let act: Act | null = null;
  let freeAt = 0;
  let nextJump = between(FIRST_JUMP);
  let nextWave = WAVE_EVERY;
  let nextSurf = SURF_EVERY;

  return (t: number, gridW: number): (DolphinSlot | null)[] => {
    if (!act && t >= freeAt) {
      if (t >= nextSurf) {
        act = surf(t, gridW, ripple);
        nextSurf += SURF_EVERY;
      } else if (t >= nextWave) {
        act = wave(t, gridW, ripple);
        nextWave += WAVE_EVERY;
      } else if (t >= nextJump) {
        const nextShow = Math.min(nextWave, nextSurf);
        // Keep the stage clear just before a scheduled act.
        if (nextShow - t < 6) nextJump = nextShow + REST + between([4, 8]);
        else act = jump(t, gridW, ripple);
      }
    }
    if (!act) return [];
    const slots = act(t);
    if (slots !== 'done') return slots;
    act = null;
    freeAt = t + REST;
    if (nextJump <= t) nextJump = t + between(JUMP_GAP);
    return [];
  };
}

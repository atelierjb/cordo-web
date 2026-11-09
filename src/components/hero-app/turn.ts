// What the render's screen does while the phone turns, frame by frame (measured from
// public/hero/swivel/, each frame's screen un-warped to points with fit.ts), so the live screen on
// top of it, there from the first frame, turns just as the render did:
//
// - the light: the glass catches it, brightest while the phone lies flat, then dimmer, brighter
//   again mid-turn and settling as it stands. It adds evenly across the screen, so it's an even
//   amount of white added on top (`glare`, in 0–255 levels);
// - Home's balance: at 240 on a paler card, the card deepening at frame 42; then counting up, landing
//   on 248 just as the phone does, on the last frame (the render's got there by frame 60, then
//   popped it; here it counts all the way up and doesn't pop);
// - the home indicator under the tab bar, there until the phone is nearly up, gone by frame 93.

import { lastFrame } from "./fit";

/** The light the screen catches, per frame: levels of white added to it. */
const glare = [
  13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 11, 11, 11, 10, 10, 10, 9, 9, 8, 8, 8, 7, 7, 6, 6, 6,
  6, 6, 5, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 6, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10,
  10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 9, 9, 9, 8, 8, 8, 7, 7, 7, 6, 6, 6, 6, 6, 4, 4, 3, 3, 3, 3, 2, 2,
  2, 2, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

/** The glare as the opacity of a white layer added on top (mix-blend-mode: plus-lighter). */
export const glareAt = (frame: number) => (glare[frame] ?? 0) / 255;

/** The balance: 240 until frame 45, then up one every nine frames or so, reaching 248 only on the
 *  last frame, as the phone comes to rest. */
const count = { from: 240, to: 248, start: 45 };
export const totalAt = (frame: number) => {
  const done = Math.min(1, Math.max(0, (frame - count.start) / (lastFrame - count.start)));
  return count.from + Math.floor(done * (count.to - count.from));
};

/** How far the card's blue is washed toward the ground (0–1): pale until frame 41, full by 48. */
export const veilAt = (frame: number) => (frame <= 41 ? 0.16 : ([0.12, 0.07, 0.06, 0.04, 0.02, 0.02][frame - 42] ?? 0));

/** The home indicator's opacity: there until frame 81, fading out by 93. */
export const indicatorAt = (frame: number) => Math.min(1, Math.max(0, (93 - frame) / 12));

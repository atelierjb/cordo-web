// Where the live screen goes: the phone's screen in the hero's last frame (public/hero/swivel/119.webp,
// 960 × 1501). The render looks at the phone from a little above, so its screen isn't a rectangle but
// a keystone, wider at the bottom. These are its four corners (the straight edges, extended past the
// rounded corners), measured from the frame's pixels: each edge fits a line to within a quarter of a pixel.
// The live screen is laid out flat at the iPhone's 393 × 852 points and mapped onto them by a
// homography: a CSS matrix3d, so everything on it is foreshortened exactly as the render is.

/** The flat screen the app is laid out on, in points. */
export const screen = { width: 393, height: 852 } as const;

/** The frame the corners were measured on. */
const frame = { width: 960, height: 1501 } as const;

/** Top-left, top-right, bottom-right, bottom-left, in the frame's pixels. */
const corners = [
  [157.7, 26.36],
  [801.3, 26.36],
  [864.33, 1449.22],
  [94.68, 1449.22],
] as const;

/** The projective map from the unit square onto a quadrilateral (Heckbert's square-to-quad). */
function squareToQuad(quad: ReadonlyArray<readonly [number, number]>) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const h = (dx1 * dy3 - dx3 * dy1) / den;
  return {
    a: x1 - x0 + g * x1,
    b: x3 - x0 + h * x3,
    c: x0,
    d: y1 - y0 + g * y1,
    e: y3 - y0 + h * y3,
    f: y0,
    g,
    h,
  };
}

/**
 * The transform (with `transform-origin: 0 0`) that puts a `screen`-sized box onto the phone's
 * screen, for a phone box `boxWidth` px wide. The box keeps the frame's shape (aspect-[960/1501]),
 * so one scale covers both axes.
 */
export function screenTransform(boxWidth: number) {
  const scale = boxWidth / frame.width;
  const { a, b, c, d, e, f, g, h } = squareToQuad(corners.map(([x, y]) => [x * scale, y * scale] as const));
  const { width: w, height: hh } = screen;
  // Column-major: x' = (a·X/w + b·Y/h + c) / (g·X/w + h·Y/h + 1), and the same for y'.
  const m = [a / w, d / w, 0, g / w, b / hh, e / hh, 0, h / hh, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(6)).join(",")})`;
}

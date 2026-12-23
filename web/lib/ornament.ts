/** Rows of the ornament. The letter X marks a cross. */
const ROWS = [
  "..XXXXX..",
  "...XXX...",
  ".XXXXXXX.",
  "XXXX.XXXX",
  "XXX...XXX",
  "XXXX.XXXX",
  ".XXXXXXX.",
  "..XXXXX..",
];

/** Number of columns of the ornament. */
export const WIDTH = 9;

/** Number of rows of the ornament. */
export const HEIGHT = ROWS.length;

/** Positions of the crosses. */
export const CROSSES = ROWS.flatMap((row, y) =>
  [...row].flatMap((cell, x) => (cell === "X" ? [{ x, y }] : [])),
);

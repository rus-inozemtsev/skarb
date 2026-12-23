/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import { CROSSES, HEIGHT, WIDTH } from "@/lib/ornament";

/** Delay between the appearance of adjacent crosses, in milliseconds. */
const STITCH_DELAY = 15;

/** Properties of the ornament. */
interface PotProps {
  className: string;
  /** Description for screen readers. Without it the ornament is decorative. */
  label?: string;
  isAnimated?: boolean;
}

/** Ornament "Skarb": a pot with a treasure made of cross-stitches. */
export function Pot({ className, label, isAnimated }: PotProps) {
  return (
    <svg
      viewBox={`-0.7 -0.7 ${WIDTH + 0.4} ${HEIGHT + 0.4}`}
      className={`fill-none stroke-red-700 ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {CROSSES.map(({ x, y }, index) => (
        <path
          key={`${x} ${y}`}
          d={`M${x - 0.32} ${y - 0.32}l.64 .64m0-.64l-.64 .64`}
          className={
            isAnimated
              ? "animate-stitch [transform-box:fill-box] origin-center"
              : ""
          }
          style={
            isAnimated
              ? { animationDelay: `${index * STITCH_DELAY}ms` }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

import { cx } from "../lib/cx";
import { SYMBOL } from "./brandPaths";

interface BrandMarkProps {
  /** `lockup` is the symbol and the wordmark; `symbol` is the symbol alone (the collapsed rail). */
  variant?: "lockup" | "symbol";
  /** Height of the symbol in px; the wordmark is scaled to match. */
  size?: number;
  /**
   * Accessible name, for a mark that stands alone (onboarding). Leave it out next to visible text
   * or a labelled control: the mark is then hidden from assistive technology.
   */
  label?: string;
  className?: string;
}


/**
 * The CineVault brand mark (assets/brand/): a C-shaped ring with round terminals and a 2:3
 * frame filed in its opening, then the wordmark whose i takes the same frame as its dot. The ring
 * and the letters follow the current text colour; the frame and the tittle are the accent. Flat
 * colour only.
 */
export function BrandMark({ variant = "lockup", size = 18, label, className }: BrandMarkProps) {
  const a11y = label
    ? ({ role: "img", "aria-label": label } as const)
    : ({ "aria-hidden": true } as const);
  const symbol = (
    <svg
      width={size}
      height={size}
      viewBox={SYMBOL.viewBox}
      focusable="false"
      className="shrink-0"
      data-testid="brand-symbol"
      {...(variant === "symbol" ? a11y : { "aria-hidden": true })}
    >
      <path d={SYMBOL.ring} fill="currentColor" />
      <path d={SYMBOL.frame} className="fill-gold" />
    </svg>
  );
  if (variant === "symbol") {
    return <span className={cx("inline-flex", className)}>{symbol}</span>;
  }
  return (
    <span
      className={cx("inline-flex items-center", className)}
      style={{ gap: size * 0.45 }}
      {...a11y}
    >
      {symbol}
      <span data-testid="brand-wordmark" className="font-semibold whitespace-nowrap" style={{fontSize:size*CAP_TO_SYMBOL*1.35}}>Dr.Lode Videoteca</span>
    </span>
  );
}

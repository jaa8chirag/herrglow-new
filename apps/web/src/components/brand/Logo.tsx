import Link from "next/link";
import { cn } from "@herrglow/ui";

export interface LogoProps {
  variant?: "light" | "dark" | "mark";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  withLink?: boolean;
  showSubtitle?: boolean;
}

export function Logo({
  variant = "light",
  size = "md",
  className,
  withLink = true,
  showSubtitle = true,
}: LogoProps) {
  const isDark = variant === "dark";
  const isMark = variant === "mark";

  const markSizes = {
    sm: "h-8",
    md: "h-9 sm:h-10",
    lg: "h-12",
    xl: "h-16",
  }[size];

  const wordmarkSizes = {
    sm: "text-[1.3rem]",
    md: "text-[1.6rem] sm:text-[1.85rem]",
    lg: "text-[2.1rem] sm:text-[2.35rem]",
    xl: "text-[2.6rem] sm:text-[3rem]",
  }[size];

  const starSizes = {
    sm: "size-3.5 -top-1.5 left-[0.82rem]",
    md: "size-4 sm:size-[1.15rem] -top-2 left-[1.02rem] sm:left-[1.18rem]",
    lg: "size-5 -top-2.5 left-[1.35rem] sm:left-[1.5rem]",
    xl: "size-6 -top-3 left-[1.65rem] sm:left-[1.95rem]",
  }[size];

  const swooshHeights = {
    sm: "h-2 mt-0.5",
    md: "h-2.5 mt-0.5",
    lg: "h-3 mt-1",
    xl: "h-3.5 mt-1",
  }[size];

  const content = isMark ? (
    <div className={cn("inline-flex items-center select-none", className)}>
      {/* Cleaned Royal HG Monogram Seal (matching Concept 1) */}
      <svg
        viewBox="0 0 64 64"
        className={cn("shrink-0 aspect-square", markSizes)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`hg-gold-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3E2B8" />
            <stop offset="40%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#C59B27" />
          </linearGradient>
          <linearGradient id={`hg-plum-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4A1538" />
            <stop offset="100%" stopColor="#26091D" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#hg-plum-${variant})`} />
        <circle cx="32" cy="32" r="27.5" stroke={`url(#hg-gold-${variant})`} strokeWidth="1.25" />
        {/* Clean interlocking H + G (two pillars for H, G curving from right pillar) */}
        <path
          d="M 19 20 V 44 M 31 20 V 44 M 19 32 H 31"
          stroke={`url(#hg-gold-${variant})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 44 25 C 42 21.5 38 20 34 21.5 C 29 23.5 27.5 31 30 37.5 C 32.2 43 38.5 44.5 43.5 41.5 V 34 H 37.5"
          stroke={`url(#hg-gold-${variant})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  ) : (
    <div className={cn("inline-flex flex-col items-center select-none leading-none", className)}>
      {/* Editorial Wordmark + Floating 4-Point Champagne Gold Star (Concept 2) */}
      <div className="relative inline-flex items-baseline">
        <svg
          viewBox="0 0 24 24"
          className={cn("pointer-events-none absolute", starSizes)}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`hg-star-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isDark ? "#FBF0D2" : "#EED596"} />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor={isDark ? "#E5C378" : "#B88E22"} />
            </linearGradient>
          </defs>
          <path
            d="M12 1 Q12.8 10.6 23 12 Q12.8 13.4 12 23 Q11.2 13.4 1 12 Q11.2 10.6 12 1 Z"
            fill={`url(#hg-star-${variant})`}
          />
        </svg>
        <span
          className={cn(
            "font-serif font-semibold tracking-[-0.02em] leading-none",
            wordmarkSizes,
            isDark ? "text-ivory" : "text-plum-950"
          )}
        >
          HerrGlow
        </span>
      </div>

      {/* Tapered Champagne Gold Curve Underline */}
      <svg
        viewBox="0 0 220 14"
        preserveAspectRatio="none"
        className={cn("w-full", swooshHeights)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`hg-swoosh-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? "#E5C378" : "#C59B27"} />
            <stop offset="45%" stopColor={isDark ? "#FBF0D2" : "#EED596"} />
            <stop offset="100%" stopColor={isDark ? "#D4AF37" : "#C59B27"} />
          </linearGradient>
        </defs>
        <path
          d="M 4 11 C 58 2, 118 3, 166 7 C 188 9, 204 8, 216 2 C 204 10, 184 12.5, 160 11 C 110 7, 56 5, 4 11 Z"
          fill={`url(#hg-swoosh-${variant})`}
        />
      </svg>

      {showSubtitle && (
        <span
          className={cn(
            "mt-1 font-sans font-semibold uppercase tracking-[0.26em] whitespace-nowrap",
            size === "sm" && "text-[0.48rem]",
            size === "md" && "text-[0.52rem] sm:text-[0.56rem]",
            size === "lg" && "text-[0.62rem]",
            size === "xl" && "text-[0.72rem]",
            isDark ? "text-gold-300/90" : "text-plum-900/80"
          )}
        >
          Luxury Salon at Home
        </span>
      )}
    </div>
  );

  if (withLink) {
    return (
      <Link
        href="/"
        aria-label="HerrGlow Luxury Salon at Home"
        className="group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-xl transition-transform active:scale-[0.98]"
      >
        {content}
      </Link>
    );
  }

  return content;
}

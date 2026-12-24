import Link from "next/link";

interface PocketTermLogoProps {
  markHeight?: number;
  wordmarkSize?: number;
  href?: string;
}

export function PocketTermMark({ height = 28 }: { height?: number }) {
  return (
    <svg
      viewBox="0 0 52 44"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PocketTerm logo"
      style={{ height: `${height}px`, width: "auto" }}
      className="block shrink-0"
    >
      <path
        d="M0 0 H52 V26 Q52 44 34 44 H18 Q0 44 0 26 Z"
        fill="var(--logo-fill)"
      />
      <line
        className="pt-stitch"
        x1="8"
        y1="8"
        x2="44"
        y2="8"
        stroke="var(--logo-detail)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <polyline
        points="10,17 22,24 30,22 42,32"
        fill="none"
        stroke="var(--logo-detail)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="32" r="3" fill="var(--logo-detail)" />
    </svg>
  );
}

export function PocketTermLogo({
  markHeight = 28,
  wordmarkSize = 20,
  href = "/",
}: PocketTermLogoProps) {
  return (
    <Link href={href} aria-label="PocketTerm home" className="pt-lockup shrink-0">
      <PocketTermMark height={markHeight} />
      <span
        className="font-display font-semibold leading-none"
        style={{
          fontSize: `${wordmarkSize}px`,
          letterSpacing: "-0.01em",
          color: "var(--text)",
        }}
      >
        PocketTerm
      </span>
    </Link>
  );
}

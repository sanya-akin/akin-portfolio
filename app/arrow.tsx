type ArrowProps = {
  direction: "left" | "right";
  className?: string;
};

/** The long, hairline arrow used by the slide controls and the hover cursor. */
export default function Arrow({ direction, className }: ArrowProps) {
  return (
    <svg
      viewBox="0 0 22 10"
      fill="none"
      aria-hidden
      className={className}
      style={
        direction === "left" ? { transform: "scaleX(-1)" } : undefined
      }
    >
      <path
        d="M0 5h20M15.5 0.5 20 5l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="square"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

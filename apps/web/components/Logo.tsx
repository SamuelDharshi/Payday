type Props = { size?: number; className?: string };

/** The mark. Inherits its color from the parent through currentColor. */
export function Logo({ size = 28, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="4" width="6" height="24" rx="1.5" />
      <path d="M16 4h2a8 8 0 0 1 0 16h-2z" />
    </svg>
  );
}

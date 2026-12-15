interface ClausifyMarkProps {
  size?: number;
  animated?: boolean;
  inverse?: boolean;
  className?: string;
}

export default function ClausifyMark({
  size = 40,
  animated = false,
  inverse = false,
  className = '',
}: ClausifyMarkProps) {
  return (
    <svg
      className={className} data-animated={animated || undefined}
      aria-hidden="true"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
    >
      <path fill={inverse ? '#85AFFF' : '#2355CD'} d="M34 2 60 15 49 24 34 17 17 25v15l17 8 15-7 11 9-26 13L3 48V17Z" />
      <path fill={inverse ? '#DCEAFF' : '#719BFF'} d="M3 17 17 25v15L3 48Z" />
      <path fill={inverse ? '#6593FF' : '#4277F1'} d="M29 25h13v17l-6.5-4-6.5 4Z" />
    </svg>
  );
}

export function EyeOpenIcon({
    className,
  }: {
    className?: string;
  }) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <path
          d="M3.00012 7C6.00012 2 10.0001 2 13.0001 7"
          stroke="currentColor"
          strokeLinecap="round"
        />
        <path
          d="M3.00012 7C6.00012 11 10.0001 11 13.0001 7"
          stroke="currentColor"
          strokeLinecap="round"
        />
        <circle cx="8" cy="6.6" r="1.5" fill="currentColor" />
      </svg>
    );
  }
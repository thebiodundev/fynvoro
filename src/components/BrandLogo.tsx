interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-8 w-8' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#059669" />
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="15.25"
        stroke="#FFFFFF"
        strokeOpacity="0.14"
        strokeWidth="1.5"
      />
      <path
        d="M19 18.5C19 17.1193 20.1193 16 21.5 16H40.5L46 21.5V22C46 23.1046 45.1046 24 44 24H27V29.5H39C40.3807 29.5 41.5 30.6193 41.5 32V34C41.5 35.3807 40.3807 36.5 39 36.5H27V45.5C27 46.8807 25.8807 48 24.5 48H21.5C20.1193 48 19 46.8807 19 45.5V18.5Z"
        fill="#FFFFFF"
      />
      <rect x="35.5" y="41" width="10.5" height="7" rx="2.5" fill="#A7F3D0" />
    </svg>
  );
}

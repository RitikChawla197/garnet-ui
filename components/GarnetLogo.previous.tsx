import * as React from "react";

export interface GarnetLogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: "mono" | "color" | "badge-dark" | "badge-light";
}

/**
 * Official Garnet-UI G-Prism icon component.
 */
export function GarnetLogo({
  variant = "color",
  className = "size-6",
  ...props
}: GarnetLogoProps) {
  const id = React.useId();

  if (variant === "mono") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-label="Garnet-UI"
        {...props}
      >
        <path
          fillRule="evenodd"
          d="M12 2L20.66 7L17.3 8.95L12 5.9L6.7 8.95V15.05L12 18.1L17.3 15.05V13.1H12.2L10.7 11.6L12.2 10.1H20.66V17L12 22L3.34 17V7L12 2Z"
        />
      </svg>
    );
  }

  if (variant === "badge-dark" || variant === "badge-light") {
    const isDark = variant === "badge-dark";
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 128 128"
        fill="none"
        className={className}
        aria-label="Garnet-UI"
        {...props}
      >
        <defs>
          <linearGradient
            id={`${id}-bg`}
            x1="0"
            y1="0"
            x2="128"
            y2="128"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isDark ? "#18181B" : "#FFFFFF"} />
            <stop offset="100%" stopColor={isDark ? "#09090B" : "#F4F4F5"} />
          </linearGradient>
          {isDark && (
            <radialGradient
              id={`${id}-glow`}
              cx="64"
              cy="60"
              r="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
          )}
        </defs>
        <rect x="4" y="4" width="120" height="120" rx="28" fill={`url(#${id}-bg)`} />
        <rect
          x="4.75"
          y="4.75"
          width="118.5"
          height="118.5"
          rx="27.25"
          stroke={isDark ? "#27272A" : "#E4E4E7"}
          strokeWidth="1.5"
        />
        {isDark && <circle cx="64" cy="60" r="46" fill={`url(#${id}-glow)`} />}
        <g transform="translate(18.56 18.56) scale(1.42)">
          <polygon points="32,5 9,18.5 18,24 32,16" fill={isDark ? "#FB7185" : "#F43F5E"} />
          <polygon points="32,5 55,18.5 46,24 32,16" fill={isDark ? "#FDA4AF" : "#FB7185"} />
          <polygon points="9,18.5 18,24 18,40 9,45.5" fill="#E11D48" />
          <polygon points="9,45.5 18,40 32,48 32,59" fill="#9F1239" />
          <polygon points="32,59 32,48 46,40 55,45.5" fill="#4C0519" />
          <polygon points="55,45.5 46,40 46,31 55,31" fill="#881337" />
          <polygon points="46,31 33,31 29,35 33,39 46,39" fill={isDark ? "#F43F5E" : "#BE123C"} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Garnet-UI"
      {...props}
    >
      <polygon points="32,5 9,18.5 18,24 32,16" fill="#FB7185" />
      <polygon points="32,5 55,18.5 46,24 32,16" fill="#FDA4AF" />
      <polygon points="9,18.5 18,24 18,40 9,45.5" fill="#E11D48" />
      <polygon points="9,45.5 18,40 32,48 32,59" fill="#9F1239" />
      <polygon points="32,59 32,48 46,40 55,45.5" fill="#4C0519" />
      <polygon points="55,45.5 46,40 46,31 55,31" fill="#881337" />
      <polygon points="46,31 33,31 29,35 33,39 46,39" fill="#F43F5E" />
      <polyline
        points="9,18.5 32,5 55,18.5"
        stroke="#FFE4E6"
        strokeOpacity="0.35"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

import * as React from "react";

export type GarnetDesign = "g-prism" | "modular-kite" | "shadcn-cut" | "octagon";

export interface GarnetIconProps extends React.SVGProps<SVGSVGElement> {
  design?: GarnetDesign;
  variant?: "mono" | "color";
}

/**
 * Brand icon options for Garnet-UI.
 * - `g-prism`: Hexagonal garnet forming an architectural "G" monogram (recommended).
 * - `modular-kite`: Kite-cut garnet built from modular UI bento panels.
 * - `shadcn-cut`: Classic tapered diamond cut with shadcn-style diagonal slashes.
 * - `octagon`: Original cushion/octagon faceted garnet.
 */
export function GarnetIcon({
  design = "g-prism",
  variant = "mono",
  className = "size-6",
  ...props
}: GarnetIconProps) {
  const id = React.useId();

  if (design === "g-prism") {
    if (variant === "color") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-label="Garnet-UI" {...props}>
          <polygon points="32,5 9,18.5 18,24 32,16" fill="#FB7185" />
          <polygon points="32,5 55,18.5 46,24 32,16" fill="#FDA4AF" />
          <polygon points="9,18.5 18,24 18,40 9,45.5" fill="#E11D48" />
          <polygon points="9,45.5 18,40 32,48 32,59" fill="#9F1239" />
          <polygon points="32,59 32,48 46,40 55,45.5" fill="#4C0519" />
          <polygon points="55,45.5 46,40 46,31 55,31" fill="#881337" />
          <polygon points="46,31 33,31 29,35 33,39 46,39" fill="#F43F5E" />
          <polyline points="9,18.5 32,5 55,18.5" stroke="#FFE4E6" strokeOpacity="0.35" strokeWidth="1.25" strokeLinejoin="round" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Garnet-UI" {...props}>
        <path fillRule="evenodd" d="M12 2L20.66 7L17.3 8.95L12 5.9L6.7 8.95V15.05L12 18.1L17.3 15.05V13.1H12.2L10.7 11.6L12.2 10.1H20.66V17L12 22L3.34 17V7L12 2Z" />
      </svg>
    );
  }

  if (design === "modular-kite") {
    if (variant === "color") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-label="Garnet-UI" {...props}>
          <defs>
            <linearGradient id={`${id}-kt`} x1="16" y1="8" x2="48" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="100%" stopColor="#FB7185" />
            </linearGradient>
            <linearGradient id={`${id}-kl`} x1="9" y1="23.5" x2="30" y2="55.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9F1239" />
            </linearGradient>
          </defs>
          <polygon points="17,8 47,8 54,20 10,20" fill={`url(#${id}-kt)`} />
          <polygon points="9,23.5 30.25,23.5 30.25,55.5" fill={`url(#${id}-kl)`} />
          <polygon points="33.75,23.5 55,23.5 46.3,36.5 33.75,36.5" fill="#E11D48" />
          <polygon points="33.75,40 44,40 33.75,55.5" fill="#881337" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Garnet-UI" {...props}>
        <polygon points="6.4,3 17.6,3 20.2,7.5 3.8,7.5" />
        <polygon points="3.4,9.2 11.2,9.2 11.2,21" />
        <polygon points="12.8,9.2 20.6,9.2 17.4,13.8 12.8,13.8" />
        <polygon points="12.8,15.4 16.3,15.4 12.8,21" />
      </svg>
    );
  }

  if (design === "shadcn-cut") {
    if (variant === "color") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-label="Garnet-UI" {...props}>
          <polygon points="18,10 46,10 40,24 24,24" fill="#FDA4AF" />
          <polygon points="18,10 24,24 6,24" fill="#FB7185" />
          <polygon points="46,10 58,24 40,24" fill="#F43F5E" />
          <polygon points="6,24 24,24 32,56" fill="#BE123C" />
          <polygon points="24,24 40,24 32,56" fill="#E11D48" />
          <polygon points="40,24 58,24 32,56" fill="#881337" />
          <line x1="39" y1="16" x2="24" y2="31" stroke="#FFF1F2" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.92" />
          <line x1="42" y1="25" x2="31" y2="36" stroke="#FFF1F2" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.68" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="Garnet-UI" {...props}>
        <polygon points="6.5,4 17.5,4 21.5,9.5 12,20.5 2.5,9.5" />
        <line x1="2.5" y1="9.5" x2="21.5" y2="9.5" />
        <line x1="14.5" y1="7" x2="9.5" y2="12" />
        <line x1="16" y1="10.5" x2="12" y2="14.5" />
      </svg>
    );
  }

  if (variant === "color") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-label="Garnet-UI" {...props}>
        <defs>
          <linearGradient id={`${id}-table`} x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="55%" stopColor="#BE123C" />
            <stop offset="100%" stopColor="#881337" />
          </linearGradient>
          <linearGradient id={`${id}-top`} x1="22" y1="6" x2="42" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
        </defs>
        <polygon points="22,6 42,6 38,18 26,18" fill={`url(#${id}-top)`} />
        <polygon points="42,6 58,22 46,26 38,18" fill="#F43F5E" />
        <polygon points="58,22 58,42 46,38 46,26" fill="#BE123C" />
        <polygon points="58,42 42,58 38,46 46,38" fill="#881337" />
        <polygon points="42,58 22,58 26,46 38,46" fill="#4C0519" />
        <polygon points="22,58 6,42 18,38 26,46" fill="#881337" />
        <polygon points="6,42 6,22 18,26 18,38" fill="#9F1239" />
        <polygon points="6,22 22,6 26,18 18,26" fill="#E11D48" />
        <polygon points="26,18 38,18 46,26 46,38 38,46 26,46 18,38 18,26" fill={`url(#${id}-table)`} />
        <line x1="38" y1="24" x2="24" y2="38" stroke="#FFE4E6" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.9" />
        <line x1="39.5" y1="32" x2="32" y2="39.5" stroke="#FFE4E6" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.65" />
      </svg>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="Garnet-UI" {...props}>
      <polygon points="8.5,2.5 15.5,2.5 21.5,8.5 21.5,15.5 15.5,21.5 8.5,21.5 2.5,15.5 2.5,8.5" />
      <polygon points="10,6.5 14,6.5 17.5,10 17.5,14 14,17.5 10,17.5 6.5,14 6.5,10" />
      <line x1="8.5" y1="2.5" x2="10" y2="6.5" />
      <line x1="15.5" y1="2.5" x2="14" y2="6.5" />
      <line x1="21.5" y1="8.5" x2="17.5" y2="10" />
      <line x1="21.5" y1="15.5" x2="17.5" y2="14" />
      <line x1="15.5" y1="21.5" x2="14" y2="17.5" />
      <line x1="8.5" y1="21.5" x2="10" y2="17.5" />
      <line x1="2.5" y1="15.5" x2="6.5" y2="14" />
      <line x1="2.5" y1="8.5" x2="6.5" y2="10" />
      <line x1="14.25" y1="9.25" x2="9.25" y2="14.25" />
      <line x1="14.75" y1="12.25" x2="12.25" y2="14.75" />
    </svg>
  );
}

import React from 'react';

interface BrandMarkProps {
  className?: string;
  strokeColor?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-8 h-8',
  strokeColor = '#C5A15A',
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2.5" y="2.5" width="35" height="35" stroke={strokeColor} strokeWidth="0.9" />
    <path
      d="M7 20L20 7L33 20L20 33L7 20Z"
      stroke={strokeColor}
      strokeWidth="0.8"
      strokeOpacity="0.85"
    />
    <text
      x="20"
      y="23.5"
      textAnchor="middle"
      fill={strokeColor}
      style={{
        fontFamily: '"Playfair Display", Georgia, serif',
        fontSize: '11.5px',
        fontWeight: 500,
        letterSpacing: '0.06em',
      }}
    >
      RR
    </text>
  </svg>
);

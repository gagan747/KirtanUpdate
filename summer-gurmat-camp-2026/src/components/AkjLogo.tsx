import React from "react";

interface AkjLogoProps {
  className?: string;
  color?: string; // primary blue color e.g. '#0f2240'
}

export default function AkjLogo({ className = "w-24 h-24", color = "#011689" }: AkjLogoProps) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 200 240"
        className="h-full w-full drop-shadow-md"
        fill="currentColor"
        style={{ color }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(0, 0)">
          {/* Main Blue Outer Emblem Shape representing a hollow ring crescent */}
          <path
            d="M 100 24 
               C 152 24, 194 66, 194 118 
               C 194 170, 152 212, 100 212 
               C 48 212, 6 170, 6 118 
               C 6 66, 48 24, 100 24 Z 
               M 100 48 
               C 61 48, 30 79, 30 118 
               C 30 157, 61 188, 100 188 
               C 139 188, 170 157, 170 118 
               C 170 79, 139 48, 100 48 Z"
            fillRule="evenodd"
          />

          {/* Central Khanda / Double-edged Dagger Shield inside */}
          {/* Central Vertical Double Edge Sword - unified into single solid path */}
          <path 
            d="M 100,50 
               L 104,62 
               L 104,153 
               L 108.5,153 
               L 108.5,157 
               L 102,157 
               L 102,171 
               L 98,171 
               L 98,157 
               L 91.5,157 
               L 91.5,153 
               L 96,153 
               L 96,62 
               Z" 
          />

          {/* Inner concentric Chakkar of the central Khanda */}
          <path
            d="M 100,93
               A 19,19 0 1,0 100,131
               A 19,19 0 1,0 100,93 Z 
               M 100,98
               A 14,14 0 1,1 100,126
               A 14,14 0 1,1 100,98 Z"
            fillRule="evenodd"
          />

          {/* Symmetrical Left Wing Blade (Kirpan) */}
          <path d="M 58 135 C 65 100, 84 84, 88 84 C 82 92, 78 111, 88 126 C 81 129, 72 121, 66 142 C 65 146, 68 152, 74 150 C 64 150, 56 148, 58 135 Z" />

          {/* Symmetrical Right Wing Blade (Kirpan) */}
          <path d="M 142 135 C 135 100, 116 84, 112 84 C 118 92, 122 111, 112 126 C 119 129, 128 121, 134 142 C 135 146, 132 152, 126 150 C 136 150, 144 148, 142 135 Z" />

          {/* Beautiful Curved Text / Lettering effect on bottom crescent of outer ring */}
          {/* We'll use svg <textPath> or pre-positioned vector lines to say: • ਅਖੰਡ ਕੀਰਤਨੀ ਜੱਥਾ • */}
          <path id="textArc" d="M 36 128 A 66 66 0 0 0 164 128" fill="none" stroke="none" />
          <text fill="#ffffff" fontSize="13.2" fontWeight="800" fontFamily="system-ui, sans-serif">
            <textPath href="#textArc" startOffset="50%" textAnchor="middle">
              • ਅਖੰਡ ਕੀਰਤਨੀ ਜੱਥਾ •
            </textPath>
          </text>

          {/* Bottom Loop Attachments */}
          <line x1="86" y1="211" x2="86" y2="219" stroke={color} strokeWidth="3" />
          <line x1="114" y1="211" x2="114" y2="219" stroke={color} strokeWidth="3" />

          {/* Left dangling ring (Kara) */}
          <circle cx="86" cy="229" r="11" fill="none" stroke={color} strokeWidth="4.5" />
          {/* Right dangling ring (Kara) */}
          <circle cx="114" cy="229" r="11" fill="none" stroke={color} strokeWidth="4.5" />
        </g>
      </svg>
    </div>
  );
}

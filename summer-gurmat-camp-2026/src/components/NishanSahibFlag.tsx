import React from "react";

interface NishanSahibFlagProps {
  className?: string;
}

export default function NishanSahibFlag({ className = "h-48 w-auto" }: NishanSahibFlagProps) {
  return (
    <div className={`relative select-none ${className} flex items-end justify-center`}>
      <svg
        viewBox="0 0 160 380"
        className="h-full w-full drop-shadow-md"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Gold Gradient for the metallic Khanda spear-mount at the peak */}
          <linearGradient id="goldPole" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DF9F10" />
            <stop offset="25%" stopColor="#FFE066" />
            <stop offset="50%" stopColor="#F9BE23" />
            <stop offset="85%" stopColor="#D29007" />
            <stop offset="100%" stopColor="#9C6400" />
          </linearGradient>

          {/* Saffron Gradient for the Sacred Flag (Chola & Banner) */}
          <linearGradient id="saffronGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA13D" />
            <stop offset="40%" stopColor="#FF7B00" />
            <stop offset="100%" stopColor="#E65300" />
          </linearGradient>

          {/* Deep Navy/Royal Blue for Gursikh sacred Farla ribbon and emblems */}
          <linearGradient id="navyBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3C72" />
            <stop offset="100%" stopColor="#0B1B36" />
          </linearGradient>

          {/* Depth Shadow Filter for waving fabric realism */}
          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* 1. Core flagpole sleeve (Chola) wrapping the entire pole as per Gursikh tradition */}
        <rect x="22" y="32" width="6" height="340" fill="url(#saffronGradient)" rx="1" />

        {/* 2. Traditional ties/accents wrapping the pole sleeve at intervals */}
        <rect x="21" y="85" width="8" height="4" fill="url(#goldPole)" />
        <rect x="21" y="145" width="8" height="4" fill="url(#goldPole)" />
        <rect x="21" y="205" width="8" height="4" fill="url(#goldPole)" />
        <rect x="21" y="265" width="8" height="4" fill="url(#goldPole)" />
        <rect x="21" y="325" width="8" height="4" fill="url(#goldPole)" />

        {/* 3. Sacred Gursikh Navy Blue Farla (Waving tassel/streamer) trailing beautifully in uniform direction with the wind */}
        <g filter="url(#softShadow)">
          <path
            d="M 28,32 
               C 38,28 50,15 70,18 
               C 85,20 100,28 112,23
               C 100,32 85,34 72,31 
               C 52,27 38,36 28,38 
               Z"
            fill="url(#navyBlue)"
          />
        </g>

        {/* 4. Traditional Gold Khanda Pole Mount at the peak of the flagpole */}
        {/* Support Base Mount */}
        <path d="M 20,32 L 30,32 L 27,24 L 23,24 Z" fill="url(#goldPole)" />
        
        {/* Beautiful Miniature Khanda on Top of the Mast */}
        <g transform="translate(25, 23) scale(0.18)" fill="url(#goldPole)">
          {/* Centered double-edged blade (Adh) */}
          <path d="M 0,-45 L 6,-25 L 5,30 L 10,30 L 10,36 L -10,36 L -10,30 L -5,30 L -6,-25 Z" />
          <circle cx="0" cy="42" r="6" />

          {/* Symmetrical Chakkar */}
          <path
            d="M 0,-25 A 30,30 0 1,0 0,35 A 30,30 0 1,0 0,-25 Z M 0,-15 A 20,20 0 1,1 0,25 A 20,20 0 1,1 0,-15 Z"
            fillRule="evenodd"
          />

          {/* Left Kirpan */}
          <path d="M -15,25 C -25,25 -42,10 -40,-25 C -35,-5 -22,-3 -15,10 Z" />

          {/* Right Kirpan */}
          <path d="M 15,25 C 25,25 42,10 40,-25 C 35,-5 22,-3 15,10 Z" />
        </g>

        {/* 5. Majestic Waving Saffron Flag - covering a generous, respectful 60%+ of the pole */}
        <g filter="url(#softShadow)">
          {/* Beautifully curved, waving triangular flag path */}
          <path
            d="M 28,35 
               C 70,30 110,25 152,65
               C 112,130 75,190 28,255 
               Z"
            fill="url(#saffronGradient)"
          />
        </g>

        {/* 6. Mathematically integrated, crisp Dark Blue Khanda Symbol centered on the Flag */}
        <g transform="translate(48, 92) scale(0.38)" fill="#0b1b36">
          {/* Central Double-Edged Sword (Adh) */}
          <path 
            d="M 50,6 
               L 53.5,18 
               L 53.5,63 
               L 57.5,63 
               L 57.5,66 
               L 53,66 
               L 53,77 
               C 53,79.5 50.5,81.5 50,81.5 
               C 49.5,81.5 47,79.5 47,77 
               L 47,66 
               L 42.5,66 
               L 42.5,63 
               L 46.5,63 
               L 46.5,18 
               Z" 
          />
          {/* Circular handle pommel/ring at bottom */}
          <circle cx="50" cy="80.5" r="4.2" />
          
          {/* Chakkar (Unified steel ring) */}
          <path
            d="M 50,22 
               A 21.5,21.5 0 1,0 50,65 
               A 21.5,21.5 0 1,0 50,22 Z 
               M 50,27.5 
               A 16,16 0 1,1 50,59.5 
               A 16,16 0 1,1 50,27.5 Z"
            fillRule="evenodd"
          />

          {/* Left Kirpan */}
          <path 
            d="M 42.5,75
               C 31,76 21.5,70 15,55
               C 9.5,42.5 12.5,26.5 25,16.5
               C 27,14.5 28.5,15.5 28,18
               C 22.5,27.5 20.5,41 23.5,52.5
               C 26.5,62.5 34,68.5 43,70
               L 42.5,75 Z" 
          />

          {/* Right Kirpan */}
          <path 
            d="M 57.5,75
               C 69,76 78.5,70 85,55
               C 90.5,42.5 87.5,26.5 75,16.5
               C 73,14.5 71.5,15.5 72,18
               C 77.5,27.5 79.5,41 76.5,52.5
               C 73.5,62.5 66,68.5 57,70
               L 57.5,75 Z" 
          />
        </g>
      </svg>
    </div>
  );
}

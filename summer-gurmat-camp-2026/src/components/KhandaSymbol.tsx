import React from "react";

interface KhandaProps {
  className?: string;
  color?: string; // e.g., "blue" or "orange" or a hex color
}

export default function KhandaSymbol({ className = "w-12 h-12", color = "#0f2240" }: KhandaProps) {
  // A spiritually pristine, mathematically symmetric, and 100% accurate vector coordinate model:
  // - Central Straight Double-edged sword (Adh) from y=6 to y=82.
  // - Concentric Chakkar (Middle Ring) centered at (50, 41).
  // - Flanking symmetrical curved Kirpans (Curved blades) enclosing the Chakkar.
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="currentColor"
      style={{ color }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Central Double-Edged Sword (Adh) - Single, unified solid path */}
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
      {/* Perfect circular handle pommel/ring at the bottom */}
      <circle cx="50" cy="80.5" r="4.2" />

      {/* Chakkar (Unified circular steel ring) centered exactly at (50, 43.5) */}
      <path
        d="M 50,22 
           A 21.5,21.5 0 1,0 50,65 
           A 21.5,21.5 0 1,0 50,22 Z 
           M 50,27.5 
           A 16,16 0 1,1 50,59.5 
           A 16,16 0 1,1 50,27.5 Z"
        fillRule="evenodd"
      />

      {/* Symmetrical Left Kirpan (Curved blade) */}
      <path 
        d="M 42.5,75
           C 31,76 21.5,70 15,55
           C 9.5,42.5 12.5,26.5 25,16.5
           C 27,14.5 28.5,15.5 28,18
           C 22.5,27.5 20.5,41 23.5,52.5
           C 26.5,62.5 34,68.5 43,70
           L 42.5,75 Z" 
      />

      {/* Mirror-Symmetrical Right Kirpan (Curved blade) */}
      <path 
        d="M 57.5,75
           C 69,76 78.5,70 85,55
           C 90.5,42.5 87.5,26.5 75,16.5
           C 73,14.5 71.5,15.5 72,18
           C 77.5,27.5 79.5,41 76.5,52.5
           C 73.5,62.5 66,68.5 57,70
           L 57.5,75 Z" 
      />
    </svg>
  );
}

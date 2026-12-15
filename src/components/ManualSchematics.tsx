import type { ManualFigure, ManualPartItem } from '../data/portfolioData';

/**
 * Miniature flat-vector LEGO-manual parts icons for the white Parts Callout Box.
 */
export function ManualPartIcon({ icon }: { icon: ManualPartItem['icon'] }) {
  const ink = '#1C2632';

  switch (icon) {
    case 'cab':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <path
            d="M10 30 L10 15 L22 7 L34 7 L34 30 Z"
            fill="#D01012"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="14,17 22,11 30,11 30,20 14,20"
            fill="#DCE6F0"
            stroke={ink}
            strokeWidth="1.6"
          />
          <rect x="6" y="23" width="6" height="5" fill="#F5CD2F" stroke={ink} strokeWidth="1.5" />
          <circle cx="17" cy="31" r="4.5" fill="#252A32" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'crane':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="11" y="13" width="6" height="21" fill="#0055BF" stroke={ink} strokeWidth="1.8" />
          <rect x="9" y="10" width="28" height="6" fill="#0055BF" stroke={ink} strokeWidth="1.8" />
          <circle cx="14" cy="13" r="4.5" fill="#D01012" stroke={ink} strokeWidth="1.6" />
          <circle cx="37" cy="13" r="5" fill="#237841" stroke={ink} strokeWidth="1.6" />
          <path
            d="M37 18 L37 26 C37 29 33 29 33 26"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'mixer':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <g transform="rotate(-28 24 20)">
            <rect x="9" y="13" width="7" height="14" fill="#F5CD2F" stroke={ink} strokeWidth="1.6" />
            <rect x="16" y="12" width="7" height="16" fill="#0055BF" stroke={ink} strokeWidth="1.6" />
            <rect x="23" y="12" width="7" height="16" fill="#D01012" stroke={ink} strokeWidth="1.6" />
            <rect x="30" y="13" width="7" height="14" fill="#237841" stroke={ink} strokeWidth="1.6" />
          </g>
        </svg>
      );
    case 'bed':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="6" y="17" width="36" height="7" fill="#0055BF" stroke={ink} strokeWidth="1.8" />
          <rect x="22" y="12" width="16" height="5" fill="#B5BAC0" stroke={ink} strokeWidth="1.5" />
          <circle cx="13" cy="27" r="4" fill="#252A32" stroke={ink} strokeWidth="1.6" />
          <circle cx="29" cy="27" r="4" fill="#252A32" stroke={ink} strokeWidth="1.6" />
          <circle cx="37" cy="27" r="4" fill="#252A32" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'cards':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect
            x="9"
            y="8"
            width="16"
            height="23"
            transform="rotate(-10 17 19)"
            fill="#DFC394"
            stroke={ink}
            strokeWidth="1.6"
          />
          <rect
            x="17"
            y="7"
            width="16"
            height="23"
            fill="#DFC394"
            stroke={ink}
            strokeWidth="1.6"
          />
          <rect
            x="24"
            y="9"
            width="16"
            height="23"
            transform="rotate(9 32 20)"
            fill="#EFE5CE"
            stroke={ink}
            strokeWidth="1.6"
          />
          <rect x="27" y="14" width="10" height="9" fill="#D01012" stroke={ink} strokeWidth="1.2" />
        </svg>
      );
    case 'tuckbox':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <polygon points="14,7 30,7 34,11 18,11" fill="#995DA8" stroke={ink} strokeWidth="1.5" />
          <rect x="14" y="11" width="18" height="23" fill="#6A4B9E" stroke={ink} strokeWidth="1.8" />
          <rect x="16" y="23" width="14" height="6" fill="#EFA86E" />
          <line x1="32" y1="11" x2="36" y2="14" stroke={ink} strokeWidth="1.5" />
          <line x1="36" y1="14" x2="36" y2="31" stroke={ink} strokeWidth="1.5" />
          <line x1="32" y1="34" x2="36" y2="31" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'relics':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <circle cx="15" cy="14" r="6" fill="#F5CD2F" stroke={ink} strokeWidth="1.6" />
          <rect x="12" y="7" width="6" height="4" fill="#D01012" stroke={ink} strokeWidth="1.4" />
          <rect x="27" y="10" width="12" height="12" fill="#2B8FB3" stroke={ink} strokeWidth="1.6" />
          <rect x="18" y="24" width="12" height="11" fill="#C9683D" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'rules':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="12" y="6" width="24" height="28" fill="#F7F8FA" stroke={ink} strokeWidth="1.8" />
          <line x1="16" y1="12" x2="32" y2="12" stroke={ink} strokeWidth="2" />
          <line x1="16" y1="18" x2="30" y2="18" stroke="#5E768A" strokeWidth="1.6" />
          <line x1="16" y1="23" x2="28" y2="23" stroke="#5E768A" strokeWidth="1.6" />
          <line x1="16" y1="28" x2="26" y2="28" stroke="#5E768A" strokeWidth="1.6" />
        </svg>
      );
    case 'lego-fig':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="18" y="7" width="12" height="9" fill="#E87324" stroke={ink} strokeWidth="1.6" />
          <rect x="15" y="4" width="4" height="5" fill="#F5CD2F" stroke={ink} strokeWidth="1.3" />
          <rect x="29" y="4" width="4" height="5" fill="#F5CD2F" stroke={ink} strokeWidth="1.3" />
          <rect x="16" y="17" width="16" height="11" fill="#3D444E" stroke={ink} strokeWidth="1.6" />
          <rect x="17" y="28" width="6" height="8" fill="#6C7680" stroke={ink} strokeWidth="1.5" />
          <rect x="25" y="28" width="6" height="8" fill="#6C7680" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <path
            d="M19 27 L19 10 L35 7 L35 24"
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="28" r="4.5" fill="#0055BF" stroke={ink} strokeWidth="1.6" />
          <circle cx="31" cy="25" r="4.5" fill="#D01012" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'rotor':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="8" y="15" width="32" height="6" fill="#237841" stroke={ink} strokeWidth="1.8" />
          <rect x="21" y="21" width="6" height="8" fill="#F5CD2F" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'wood-body':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <polygon
            points="14,11 36,11 36,27 8,27"
            fill="#D01012"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="16" y="14" width="9" height="7" fill="#2A6EC4" stroke={ink} strokeWidth="1.5" />
          <circle cx="15" cy="29" r="4" fill="#252A32" stroke={ink} strokeWidth="1.5" />
          <circle cx="31" cy="29" r="4" fill="#252A32" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'totem':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="17" y="6" width="14" height="23" fill="#F7F8FA" stroke={ink} strokeWidth="1.8" />
          <rect x="19" y="9" width="10" height="12" fill="#1A406D" />
          <rect x="22" y="29" width="4" height="6" fill="#252A32" stroke={ink} strokeWidth="1.4" />
        </svg>
      );
    case 'map':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="9" y="8" width="30" height="24" fill="#F7F8FA" stroke={ink} strokeWidth="1.8" />
          <circle cx="24" cy="20" r="6" fill="none" stroke="#1A406D" strokeWidth="1.8" />
          <line x1="12" y1="20" x2="36" y2="20" stroke="#D01012" strokeWidth="1.5" />
          <line x1="24" y1="10" x2="24" y2="30" stroke="#1A406D" strokeWidth="1.5" />
        </svg>
      );
    case 'box-terracotta':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="9" y="13" width="30" height="16" fill="#B96444" stroke={ink} strokeWidth="1.8" />
          <rect x="17" y="12" width="14" height="18" fill="#E8CEBA" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'box-blue':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="9" y="13" width="30" height="16" fill="#2B6E9E" stroke={ink} strokeWidth="1.8" />
          <rect x="17" y="12" width="14" height="18" fill="#95C4E0" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'app-screen':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <rect x="15" y="6" width="18" height="28" rx="1.5" fill="#1F2937" stroke={ink} strokeWidth="1.8" />
          <rect x="18" y="10" width="12" height="10" fill="#F5CD2F" />
          <rect x="18" y="22" width="12" height="4" fill="#F7F8FA" />
        </svg>
      );
    case 'quiz':
      return (
        <svg viewBox="0 0 48 40" className="part-svg" aria-hidden="true">
          <circle cx="24" cy="20" r="12" fill="#F5CD2F" stroke={ink} strokeWidth="1.8" />
          <text
            x="24"
            y="25"
            textAnchor="middle"
            fontSize="15"
            fontWeight="800"
            fill={ink}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            ?
          </text>
        </svg>
      );
  }
}

/**
 * Renders either a real image (when imageSrc is wired) or a clean technical
 * LEGO-manual placeholder schematic inside the pale-cream (#FFF8DC) inset frame.
 */
export function ManualFigureGraphic({ figure }: { figure: ManualFigure }) {
  if (figure.imageSrc) {
    return (
      <img
        src={figure.imageSrc}
        alt={figure.caption}
        className="manual-figure-img"
      />
    );
  }

  const ink = '#1C2632';
  const muted = '#5E768A';
  const id = figure.schematicId;

  if (id.startsWith('truck')) {
    return (
      <svg viewBox="0 0 320 140" className="manual-schematic-svg" role="img" aria-label={figure.caption}>
        {/* Faint engineering grid */}
        <path
          d="M0 35 H320 M0 70 H320 M0 105 H320 M80 0 V140 M160 0 V140 M240 0 V140"
          stroke="rgba(94,118,138,0.18)"
          strokeWidth="1"
        />
        {/* Dimension lines */}
        <line x1="48" y1="18" x2="274" y2="18" stroke={muted} strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="160" y="14" textAnchor="middle" fontSize="9" fill={muted} fontFamily="DM Mono, monospace">
          MDF CHASSIS · 240mm · SNAP DOWEL PITCH
        </text>
        {/* Truck silhouette blueprint */}
        <rect x="52" y="88" width="218" height="18" fill="#0055BF" fillOpacity="0.22" stroke={ink} strokeWidth="1.8" />
        <path
          d="M52 88 L52 46 L94 46 L108 66 L108 88 Z"
          fill="#D01012"
          fillOpacity="0.24"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="134" y="34" width="12" height="54" fill="#0055BF" fillOpacity="0.22" stroke={ink} strokeWidth="1.6" />
        <rect x="132" y="32" width="102" height="12" fill="#0055BF" fillOpacity="0.22" stroke={ink} strokeWidth="1.6" />
        <circle cx="236" cy="38" r="11" fill="#237841" fillOpacity="0.3" stroke={ink} strokeWidth="1.6" />
        <g transform="translate(206 72) rotate(-25)">
          <rect x="-26" y="-14" width="52" height="28" fill="#F5CD2F" fillOpacity="0.3" stroke={ink} strokeWidth="1.6" />
          <line x1="-8" y1="-14" x2="-8" y2="14" stroke={ink} strokeWidth="1.3" />
          <line x1="8" y1="-14" x2="8" y2="14" stroke={ink} strokeWidth="1.3" />
        </g>
        <circle cx="82" cy="112" r="13" fill="#252A32" fillOpacity="0.25" stroke={ink} strokeWidth="1.8" />
        <circle cx="204" cy="112" r="13" fill="#252A32" fillOpacity="0.25" stroke={ink} strokeWidth="1.8" />
        <circle cx="242" cy="112" r="13" fill="#252A32" fillOpacity="0.25" stroke={ink} strokeWidth="1.8" />
      </svg>
    );
  }

  if (id.startsWith('relics')) {
    const isSheet = id === 'relics-sheet' || id === 'relics-layers' || id === 'relics-loop';
    return (
      <svg viewBox="0 0 220 140" className="manual-schematic-svg" role="img" aria-label={figure.caption}>
        {isSheet ? (
          <>
            {/* Card print sheet grid */}
            <rect x="18" y="14" width="106" height="112" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
            {[0, 1, 2].map((row) =>
              [0, 1, 2].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={26 + col * 32}
                  y={22 + row * 34}
                  width="26"
                  height="28"
                  fill={row === 1 && col === 1 ? '#D01012' : '#DFC394'}
                  fillOpacity="0.65"
                  stroke={ink}
                  strokeWidth="1.2"
                />
              )),
            )}
            {/* Die-cut tuck box dieline */}
            <rect x="142" y="20" width="58" height="82" fill="#6A4B9E" fillOpacity="0.72" stroke={ink} strokeWidth="1.5" />
            <rect x="148" y="72" width="46" height="20" fill="#EFA86E" stroke={ink} strokeWidth="1.1" />
            <path d="M142 20 L152 10 H190 L200 20" fill="#995DA8" stroke={ink} strokeWidth="1.4" />
          </>
        ) : (
          <>
            {/* Tabletop playtesting diagram */}
            <rect x="24" y="22" width="172" height="96" fill="#E7DFD0" stroke={ink} strokeWidth="1.5" />
            <rect x="88" y="54" width="44" height="32" fill="#6A4B9E" fillOpacity="0.8" stroke={ink} strokeWidth="1.4" />
            {[
              [42, 34],
              [148, 34],
              [42, 86],
              [148, 86],
            ].map(([cx, cy], idx) => (
              <rect
                key={idx}
                x={cx}
                y={cy}
                width="30"
                height="20"
                fill="#DFC394"
                stroke={ink}
                strokeWidth="1.3"
              />
            ))}
            <text x="110" y="131" textAnchor="middle" fontSize="8.5" fill={muted} fontFamily="DM Mono, monospace">
              TABLETOP PLAY LOOP · 2–4 PLAYERS
            </text>
          </>
        )}
      </svg>
    );
  }

  // Generic technical manual blueprint schematic for Sets 03–07
  return (
    <svg viewBox="0 0 320 140" className="manual-schematic-svg" role="img" aria-label={figure.caption}>
      <path
        d="M0 35 H320 M0 70 H320 M0 105 H320 M80 0 V140 M160 0 V140 M240 0 V140"
        stroke="rgba(94,118,138,0.18)"
        strokeWidth="1"
      />
      <rect x="44" y="26" width="102" height="86" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
      <rect x="56" y="38" width="78" height="44" fill="#DCE6F0" stroke={ink} strokeWidth="1.4" />
      <line x1="56" y1="94" x2="122" y2="94" stroke={ink} strokeWidth="2.5" />
      <line x1="56" y1="102" x2="104" y2="102" stroke={muted} strokeWidth="2" />

      <rect x="174" y="26" width="102" height="86" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
      <circle cx="225" cy="64" r="22" fill="#F5CD2F" fillOpacity="0.45" stroke={ink} strokeWidth="1.6" />
      <path d="M148 69 H172" stroke="#D01012" strokeWidth="1.8" />
      <text x="160" y="128" textAnchor="middle" fontSize="9" fill={muted} fontFamily="DM Mono, monospace">
        PLACEHOLDER SCHEMATIC · SWAP REAL SLIDE IN PORTFOLIODATA.TS
      </text>
    </svg>
  );
}

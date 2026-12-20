/**
 * Animated storybook / cartoon Christmas tree with:
 * - Faceted glowing golden star topper
 * - Multi-layered scalloped evergreen boughs with gentle breeze sway
 * - Golden garlands, candy canes, glossy ornaments, and wrapped gifts at the base
 * - Staggered twinkling fairy light bulbs
 */
export default function CartoonTree({ variant = 'ornate', className = '' }) {
  const isOrnate = variant === 'ornate';

  return (
    <svg
      viewBox="0 0 320 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`cartoon-tree-svg ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`starGlow-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE99A" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#D6B477" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#D6B477" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`starFill-${variant}`} x1="160" y1="10" x2="160" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="55%" stopColor="#F5BD41" />
          <stop offset="100%" stopColor="#D4881C" />
        </linearGradient>

        <linearGradient id={`tierDark-${variant}`} x1="160" y1="60" x2="160" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D6E42" />
          <stop offset="100%" stopColor="#0C3821" />
        </linearGradient>
        <linearGradient id={`tierBright-${variant}`} x1="130" y1="55" x2="195" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3AA357" />
          <stop offset="60%" stopColor="#1F753D" />
          <stop offset="100%" stopColor="#134C27" />
        </linearGradient>

        <linearGradient id={`trunkGrad-${variant}`} x1="142" y1="305" x2="178" y2="346" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9C572C" />
          <stop offset="100%" stopColor="#5C2D12" />
        </linearGradient>

        <linearGradient id={`ribbonGold-${variant}`} x1="80" y1="110" x2="245" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE79E" />
          <stop offset="50%" stopColor="#F0B747" />
          <stop offset="100%" stopColor="#C97D22" />
        </linearGradient>
      </defs>

      {/* Soft ground glow under tree & gifts */}
      <ellipse cx="160" cy="348" rx="116" ry="18" fill="rgba(16, 2, 6, 0.55)" />

      {/* Tree Trunk / Festive Pot */}
      <path
        d="M140 304 H180 L185 344 C185 348 135 348 135 344 Z"
        fill={`url(#trunkGrad-${variant})`}
        stroke="#361606"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M149 306 L147 345 M171 306 L173 345" stroke="#4D240C" strokeWidth="2" strokeOpacity="0.6" />

      {/* Tier 4 (Bottom Wide Boughs) */}
      <g className="tree-bough-tier tree-tier-4">
        <path
          d="M160 198 L272 288 C280 295 274 307 262 306 C244 304 233 316 215 314 C197 312 183 320 160 318 C137 320 123 312 105 314 C87 316 76 304 58 306 C46 307 40 295 48 288 Z"
          fill={`url(#tierDark-${variant})`}
          stroke="#092917"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 202 L262 285 C254 293 240 290 227 299 C211 309 194 298 179 307 C167 314 153 314 141 307 C126 298 109 309 93 299 C80 290 66 293 58 285 Z"
          fill={`url(#tierBright-${variant})`}
        />
      </g>

      {/* Tier 3 (Lower-Mid Boughs) */}
      <g className="tree-bough-tier tree-tier-3">
        <path
          d="M160 144 L250 232 C258 240 251 251 240 250 C223 249 214 260 198 258 C182 256 172 263 160 262 C148 263 138 256 122 258 C106 260 97 249 80 250 C69 251 62 240 70 232 Z"
          fill={`url(#tierDark-${variant})`}
          stroke="#092917"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 148 L240 230 C231 237 219 235 207 244 C193 253 179 245 160 251 C141 245 127 253 113 244 C101 235 89 237 80 230 Z"
          fill={`url(#tierBright-${variant})`}
        />
      </g>

      {/* Tier 2 (Upper-Mid Boughs) */}
      <g className="tree-bough-tier tree-tier-2">
        <path
          d="M160 92 L226 175 C234 184 227 194 216 193 C202 192 194 202 180 200 C170 199 165 203 160 203 C155 203 150 199 140 200 C126 202 118 192 104 193 C93 194 86 184 94 175 Z"
          fill={`url(#tierDark-${variant})`}
          stroke="#092917"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 96 L217 173 C208 180 197 179 187 187 C176 194 168 189 160 193 C152 189 144 194 133 187 C123 179 112 180 103 173 Z"
          fill={`url(#tierBright-${variant})`}
        />
      </g>

      {/* Tier 1 (Top Crown) */}
      <g className="tree-bough-tier tree-tier-1">
        <path
          d="M160 44 L203 116 C209 125 202 135 191 134 C181 133 174 140 160 139 C146 140 139 133 129 134 C118 135 111 125 117 116 Z"
          fill={`url(#tierDark-${variant})`}
          stroke="#092917"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 49 L196 114 C188 121 178 120 169 126 C163 130 157 130 151 126 C142 120 132 121 124 114 Z"
          fill={`url(#tierBright-${variant})`}
        />
      </g>

      {/* Golden Sweeping Garlands or String Light Wires */}
      {isOrnate ? (
        <g strokeLinecap="round">
          <path
            d="M132 114 Q165 135 195 120"
            stroke={`url(#ribbonGold-${variant})`}
            strokeWidth="7"
          />
          <path
            d="M108 175 Q162 204 218 180"
            stroke={`url(#ribbonGold-${variant})`}
            strokeWidth="8.5"
          />
          <path
            d="M84 236 Q162 272 240 242"
            stroke={`url(#ribbonGold-${variant})`}
            strokeWidth="9.5"
          />
          <path
            d="M62 292 Q162 324 256 294"
            stroke={`url(#ribbonGold-${variant})`}
            strokeWidth="8"
            strokeOpacity="0.9"
          />
        </g>
      ) : (
        <g stroke="#0A2718" strokeWidth="2.2" strokeOpacity="0.7" fill="none">
          <path d="M126 112 Q160 132 194 112" />
          <path d="M103 173 Q160 202 217 173" />
          <path d="M80 232 Q160 268 240 232" />
          <path d="M56 289 Q160 322 264 289" />
        </g>
      )}

      {/* Candy Canes (Ornate variant) */}
      {isOrnate && (
        <g>
          <g transform="translate(115 196) rotate(-18)">
            <path d="M0 16 V4 C0 -2 10 -2 10 4" stroke="#FFF9F4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M0 16 V4 C0 -2 10 -2 10 4" stroke="#D92638" strokeWidth="5.5" strokeDasharray="3.5 3.5" strokeLinecap="round" fill="none" />
          </g>
          <g transform="translate(202 242) rotate(14)">
            <path d="M0 18 V4 C0 -2 11 -2 11 4" stroke="#FFF9F4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M0 18 V4 C0 -2 11 -2 11 4" stroke="#D92638" strokeWidth="5.5" strokeDasharray="3.5 3.5" strokeLinecap="round" fill="none" />
          </g>
        </g>
      )}

      {/* Glossy Christmas Ornaments */}
      <g>
        {/* Top crown ornaments */}
        <g className="tree-ornament">
          <circle cx="164" cy="96" r="8.5" fill="#F2B830" stroke="#4D2904" strokeWidth="2" />
          <circle cx="161" cy="93" r="2.5" fill="#FFF7D6" opacity="0.85" />
        </g>
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="136" cy="116" r="7.5" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="133.5" cy="113.5" r="2" fill="#FFD6DB" opacity="0.85" />
        </g>

        {/* Tier 2 ornaments */}
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="187" cy="154" r="9.5" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="184" cy="150.5" r="2.8" fill="#FFD6DB" opacity="0.85" />
        </g>
        <g className="tree-ornament">
          <circle cx="136" cy="166" r="8.5" fill="#52B7E8" stroke="#0C3852" strokeWidth="2" />
          <circle cx="133.5" cy="163" r="2.4" fill="#E3F7FF" opacity="0.85" />
        </g>
        <g className="tree-ornament">
          <circle cx="158" cy="182" r="10.5" fill="#F5BD41" stroke="#4D2904" strokeWidth="2" />
          <circle cx="154.5" cy="178" r="3" fill="#FFF7D6" opacity="0.85" />
        </g>

        {/* Tier 3 ornaments */}
        <g className="tree-ornament">
          <circle cx="107" cy="212" r="9.5" fill="#F29E2E" stroke="#4D2904" strokeWidth="2" />
          <circle cx="104" cy="209" r="2.7" fill="#FFF7D6" opacity="0.85" />
        </g>
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="212" cy="214" r="10" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="209" cy="210.5" r="2.8" fill="#FFD6DB" opacity="0.85" />
        </g>
        <g className="tree-ornament">
          <circle cx="164" cy="236" r="11" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="160.5" cy="232" r="3.2" fill="#FFD6DB" opacity="0.85" />
        </g>
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="131" cy="240" r="8.5" fill="#52B7E8" stroke="#0C3852" strokeWidth="2" />
          <circle cx="128.5" cy="237" r="2.4" fill="#E3F7FF" opacity="0.85" />
        </g>

        {/* Tier 4 ornaments */}
        <g className="tree-ornament">
          <circle cx="88" cy="276" r="10" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="85" cy="272.5" r="2.8" fill="#FFD6DB" opacity="0.85" />
        </g>
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="119" cy="291" r="11" fill="#F5BD41" stroke="#4D2904" strokeWidth="2" />
          <circle cx="115.5" cy="287" r="3.2" fill="#FFF7D6" opacity="0.85" />
        </g>
        <g className="tree-ornament">
          <circle cx="192" cy="289" r="9.5" fill="#52B7E8" stroke="#0C3852" strokeWidth="2" />
          <circle cx="189" cy="285.5" r="2.8" fill="#E3F7FF" opacity="0.85" />
        </g>
        <g className="tree-ornament tree-ornament-delay">
          <circle cx="236" cy="278" r="10.5" fill="#D92638" stroke="#450812" strokeWidth="2" />
          <circle cx="233" cy="274" r="3" fill="#FFD6DB" opacity="0.85" />
        </g>
      </g>

      {/* Animated Twinkling Fairy Light Bulbs */}
      <g>
        {/* Group A */}
        <g className="tree-light-a">
          <circle cx="144" cy="106" r="6" fill="#FFE79E" opacity="0.45" />
          <circle cx="144" cy="106" r="3.4" fill="#FFF6C9" />
          <circle cx="117" cy="158" r="6.5" fill="#FF6B7D" opacity="0.45" />
          <circle cx="117" cy="158" r="3.5" fill="#FF9AA6" />
          <circle cx="204" cy="186" r="6.5" fill="#FFE79E" opacity="0.45" />
          <circle cx="204" cy="186" r="3.5" fill="#FFF6C9" />
          <circle cx="94" cy="238" r="7" fill="#70D6FF" opacity="0.45" />
          <circle cx="94" cy="238" r="3.6" fill="#B8ECFF" />
          <circle cx="216" cy="264" r="7" fill="#FFE79E" opacity="0.45" />
          <circle cx="216" cy="264" r="3.8" fill="#FFF6C9" />
          <circle cx="154" cy="296" r="7" fill="#FF6B7D" opacity="0.45" />
          <circle cx="154" cy="296" r="3.8" fill="#FF9AA6" />
        </g>

        {/* Group B */}
        <g className="tree-light-b">
          <circle cx="177" cy="112" r="6" fill="#70D6FF" opacity="0.45" />
          <circle cx="177" cy="112" r="3.4" fill="#B8ECFF" />
          <circle cx="162" cy="150" r="6.5" fill="#FFE79E" opacity="0.45" />
          <circle cx="162" cy="150" r="3.6" fill="#FFF6C9" />
          <circle cx="195" cy="195" r="6.5" fill="#FF6B7D" opacity="0.45" />
          <circle cx="195" cy="195" r="3.5" fill="#FF9AA6" />
          <circle cx="146" cy="218" r="7" fill="#FFE79E" opacity="0.45" />
          <circle cx="146" cy="218" r="3.6" fill="#FFF6C9" />
          <circle cx="72" cy="285" r="7" fill="#FFE79E" opacity="0.45" />
          <circle cx="72" cy="285" r="3.8" fill="#FFF6C9" />
          <circle cx="248" cy="288" r="7" fill="#70D6FF" opacity="0.45" />
          <circle cx="248" cy="288" r="3.8" fill="#B8ECFF" />
        </g>

        {/* Group C */}
        <g className="tree-light-c">
          <circle cx="160" cy="76" r="5.5" fill="#FFE79E" opacity="0.48" />
          <circle cx="160" cy="76" r="3.2" fill="#FFF6C9" />
          <circle cx="122" cy="182" r="6.5" fill="#FFE79E" opacity="0.45" />
          <circle cx="122" cy="182" r="3.5" fill="#FFF6C9" />
          <circle cx="184" cy="226" r="6.8" fill="#70D6FF" opacity="0.45" />
          <circle cx="184" cy="226" r="3.6" fill="#B8ECFF" />
          <circle cx="226" cy="242" r="6.8" fill="#FFE79E" opacity="0.45" />
          <circle cx="226" cy="242" r="3.6" fill="#FFF6C9" />
          <circle cx="176" cy="284" r="7" fill="#FFE79E" opacity="0.45" />
          <circle cx="176" cy="284" r="3.8" fill="#FFF6C9" />
        </g>
      </g>

      {/* Topper Golden Star with Glow */}
      <g className="tree-star-topper">
        <circle cx="160" cy="30" r="28" fill={`url(#starGlow-${variant})`} />
        <path
          d="M160 6 L166.8 20.4 L182.6 22.4 L171 33.4 L174 49 L160 41.3 L146 49 L149 33.4 L137.4 22.4 L153.2 20.4 Z"
          fill={`url(#starFill-${variant})`}
          stroke="#593303"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M160 11 L160 40 L169 32 L179 23 Z" fill="#FFF3B8" opacity="0.45" />
      </g>

      {/* Wrapped Gift Boxes Under the Tree */}
      <g>
        {/* Left Crimson Gift */}
        <g transform="translate(88 314)">
          <rect x="0" y="6" width="38" height="28" rx="4" fill="#C9223B" stroke="#450812" strokeWidth="2.2" />
          <rect x="-2" y="2" width="42" height="8" rx="3" fill="#E3324D" stroke="#450812" strokeWidth="2" />
          <rect x="15" y="2" width="8" height="32" fill="#F5BD41" />
          <path d="M19 2 C13 -5 7 -1 15 2 M19 2 C25 -5 31 -1 23 2" stroke="#F5BD41" strokeWidth="2.6" fill="none" />
        </g>

        {/* Center-Left Gold Gift */}
        <g transform="translate(132 320)">
          <rect x="0" y="5" width="32" height="24" rx="4" fill="#F0B747" stroke="#573205" strokeWidth="2.2" />
          <rect x="-2" y="1" width="36" height="7" rx="3" fill="#FFD36B" stroke="#573205" strokeWidth="2" />
          <rect x="13" y="1" width="6" height="28" fill="#C9223B" />
          <path d="M16 1 C11 -4 6 -1 13 1 M16 1 C21 -4 26 -1 19 1" stroke="#C9223B" strokeWidth="2.4" fill="none" />
        </g>

        {/* Right Ice-Blue Gift */}
        <g transform="translate(186 316)">
          <rect x="0" y="6" width="38" height="27" rx="4" fill="#2D8CC4" stroke="#0B324A" strokeWidth="2.2" />
          <rect x="-2" y="2" width="42" height="8" rx="3" fill="#46A6DE" stroke="#0B324A" strokeWidth="2" />
          <rect x="15" y="2" width="8" height="31" fill="#F7D06B" />
          <path d="M19 2 C13 -5 7 -1 15 2 M19 2 C25 -5 31 -1 23 2" stroke="#F7D06B" strokeWidth="2.5" fill="none" />
        </g>
      </g>
    </svg>
  );
}

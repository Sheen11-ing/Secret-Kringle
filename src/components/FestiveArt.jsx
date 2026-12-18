/**
 * Scenic winter background artwork featuring layered Christmas pine trees,
 * a standing reindeer, twinkling snowflakes, and Santa's sleigh across the sky.
 */
export function HeroWinterBackdrop() {
  return (
    <div className="hero-backdrop" aria-hidden="true">
      <svg
        viewBox="0 0 1440 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        className="hero-backdrop-svg"
      >
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm Moon Glow behind Santa's Sleigh */}
        <circle cx="1090" cy="128" r="135" fill="url(#moonGlow)" />
        <circle cx="1090" cy="128" r="46" fill="#F6E6B4" opacity="0.55" />

        {/* Subtle Snowflakes & Stars */}
        <g fill="#D4AF37" opacity="0.45">
          <circle cx="160" cy="90" r="3" />
          <circle cx="290" cy="54" r="2.2" />
          <circle cx="480" cy="78" r="2.8" />
          <circle cx="670" cy="48" r="2.5" />
          <circle cx="820" cy="96" r="3" />
          <circle cx="965" cy="60" r="2.2" />
          <circle cx="1290" cy="84" r="3" />
          <circle cx="1365" cy="160" r="2.4" />
        </g>

        {/* Snowflake sparkles */}
        <g stroke="#1B4332" strokeOpacity="0.16" strokeWidth="1.6" strokeLinecap="round">
          <path d="M210 165v16M202 173h16M205 168l10 10M215 168l-10 10" />
          <path d="M740 120v14M733 127h14M735 122l10 10M745 122l-10 10" />
          <path d="M1325 215v16M1317 223h16M1320 218l10 10M1330 218l-10 10" />
        </g>

        {/* Santa's Sleigh & Reindeer Team gliding across the upper sky */}
        <g transform="translate(860, 74) rotate(-6)" opacity="0.34">
          {/* Magic sleigh trail */}
          <path
            d="M-120 74C-45 62 12 72 68 62"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          {/* Sleigh */}
          <path
            d="M65 56H120C128 56 135 48 136 38H146C144 58 132 68 112 68H64C54 68 48 62 46 53L54 50C56 54 60 56 65 56Z"
            fill="#B22222"
          />
          <path d="M52 71H134C142 71 149 66 152 59" stroke="#D4AF37" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M76 68V71M112 68V71" stroke="#D4AF37" strokeWidth="3" />
          {/* Santa silhouette in sleigh */}
          <circle cx="90" cy="34" r="9" fill="#B22222" />
          <path d="M76 56C76 45 83 41 92 41C101 41 107 45 107 56H76Z" fill="#B22222" />
          <path d="M84 26L99 20L95 31H83Z" fill="#B22222" />
          <circle cx="101" cy="20" r="3" fill="#FAF6F0" />
          {/* Toy sack */}
          <circle cx="71" cy="46" r="10" fill="#1B4332" />

          {/* Reins */}
          <path d="M108 46L176 44L236 39L294 34" stroke="#B08D1E" strokeWidth="1.4" />

          {/* Reindeer 1 */}
          <g transform="translate(166, 26)">
            <ellipse cx="18" cy="22" rx="13" ry="6.5" fill="#1B4332" />
            <path d="M26 19L33 10L39 13L33 21Z" fill="#1B4332" />
            <path d="M32 10L30 2M32 6L36 3" stroke="#1B4332" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 26L4 36M14 27L12 37M25 26L31 35M28 24L36 31" stroke="#1B4332" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* Reindeer 2 */}
          <g transform="translate(226, 20)">
            <ellipse cx="18" cy="22" rx="13" ry="6.5" fill="#1B4332" />
            <path d="M26 19L33 10L39 13L33 21Z" fill="#1B4332" />
            <path d="M32 10L30 2M32 6L36 3" stroke="#1B4332" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 26L4 36M14 27L12 37M25 26L31 35M28 24L36 31" stroke="#1B4332" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* Lead Reindeer (Rudolph!) */}
          <g transform="translate(286, 14)">
            <ellipse cx="18" cy="22" rx="13" ry="6.5" fill="#1B4332" />
            <path d="M26 19L33 10L40 13L33 21Z" fill="#1B4332" />
            <path d="M32 10L30 2M32 6L36 3" stroke="#1B4332" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 26L4 36M14 27L12 37M25 26L31 35M28 24L36 31" stroke="#1B4332" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="41" cy="13" r="3" fill="#B22222" />
          </g>
        </g>

        {/* Distant Snowy Hills */}
        <path
          d="M0 445C240 392 430 432 690 452C950 472 1190 398 1440 430V560H0V445Z"
          fill="#EAE1D3"
          opacity="0.7"
        />
        <path
          d="M0 482C260 445 530 495 820 468C1090 444 1280 474 1440 458V560H0V482Z"
          fill="#E1D6C4"
          opacity="0.85"
        />

        {/* Left Christmas Pine Forest Cluster */}
        <g opacity="0.22" fill="#1B4332">
          <path d="M62 325L18 475H106L62 325Z" />
          <path d="M62 365L10 505H114L62 365Z" />
          <path d="M142 360L98 485H186L142 360Z" />
          <path d="M142 395L90 515H194L142 395Z" />
          <path d="M225 405L190 505H260L225 405Z" />
        </g>

        {/* Subtle Ornaments & Star on Left Hero Pine */}
        <g opacity="0.45">
          <circle cx="62" cy="318" r="5" fill="#D4AF37" />
          <circle cx="52" cy="405" r="4" fill="#B22222" />
          <circle cx="76" cy="435" r="4" fill="#D4AF37" />
          <circle cx="142" cy="353" r="4" fill="#D4AF37" />
          <circle cx="132" cy="438" r="3.5" fill="#B22222" />
        </g>

        {/* Right Christmas Pine Forest + Standing Reindeer Silhouette */}
        <g opacity="0.2" fill="#1B4332">
          <path d="M1260 350L1215 480H1305L1260 350Z" />
          <path d="M1260 390L1205 510H1315L1260 390Z" />
          <path d="M1355 310L1302 470H1408L1355 310Z" />
          <path d="M1355 360L1294 505H1416L1355 360Z" />
          <path d="M1175 395L1142 490H1208L1175 395Z" />
        </g>

        {/* Standing Reindeer Silhouette beside the right trees */}
        <g transform="translate(1070, 412)" opacity="0.26">
          <ellipse cx="44" cy="40" rx="22" ry="11" fill="#1B4332" />
          <path d="M58 34L66 15L78 19L70 36Z" fill="#1B4332" />
          <path d="M67 16L62 2M66 9L58 5M68 13L73 4" stroke="#1B4332" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M29 47L26 70M36 49L35 70M53 48L54 70M59 46L63 70" stroke="#1B4332" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="80" cy="19" r="3.4" fill="#B22222" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Subtle fixed scenic winter skyline across all inner app pages (Dashboard,
 * Secret Santa, Wishlist, Party Hub) behind cards and content.
 */
export function AppWinterWatermark() {
  return (
    <div className="app-winter-bg" aria-hidden="true">
      <svg
        viewBox="0 0 1440 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        className="app-winter-bg-svg"
      >
        <path
          d="M0 165C260 120 510 175 780 148C1060 122 1260 162 1440 138V240H0V165Z"
          fill="#EAE1D3"
          opacity="0.65"
        />
        <g fill="#1B4332" opacity="0.12">
          <path d="M58 75L20 195H96L58 75Z" />
          <path d="M128 105L96 205H160L128 105Z" />
          <path d="M1320 92L1284 205H1356L1320 92Z" />
          <path d="M1386 64L1342 195H1430L1386 64Z" />
        </g>
        {/* Tiny reindeer silhouette at bottom right horizon */}
        <g transform="translate(1210, 146)" opacity="0.16">
          <ellipse cx="32" cy="28" rx="16" ry="8" fill="#1B4332" />
          <path d="M43 24L49 10L58 13L52 25Z" fill="#1B4332" />
          <path d="M49 10L46 1M51 7L55 2" stroke="#1B4332" strokeWidth="2" strokeLinecap="round" />
          <path d="M21 33L19 50M27 34L26 50M39 34L40 50M44 33L47 50" stroke="#1B4332" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="59" cy="13" r="2.6" fill="#B22222" />
        </g>
      </svg>
    </div>
  );
}

export function ChristmasTreeArt({ size = 84, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`festive-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <rect x="52" y="92" width="16" height="18" rx="3" fill="#7A4E2D" />
      <path d="M60 18L24 64H96L60 18Z" fill="#1B4332" />
      <path d="M60 36L20 82H100L60 36Z" fill="#235741" />
      <path d="M60 52L16 96H104L60 52Z" fill="#1B4332" />
      <path
        d="M60 6L63.8 14.2L72.8 15.2L66 21.3L67.8 30.2L60 25.6L52.2 30.2L54 21.3L47.2 15.2L56.2 14.2L60 6Z"
        fill="#D4AF37"
      />
      <circle cx="52" cy="44" r="4" fill="#B22222" />
      <circle cx="70" cy="48" r="3.5" fill="#D4AF37" />
      <circle cx="44" cy="67" r="4" fill="#D4AF37" />
      <circle cx="63" cy="64" r="4.2" fill="#B22222" />
      <circle cx="38" cy="86" r="4" fill="#B22222" />
      <circle cx="82" cy="87" r="4" fill="#B22222" />
    </svg>
  );
}

export function ReindeerArt({ size = 84, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`festive-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <path d="M43 38C36 28 31 20 34 11M36 24L27 21M40 31L46 22" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
      <path d="M77 38C84 28 89 20 86 11M84 24L93 21M80 31L74 22" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="34" cy="44" rx="10" ry="6" transform="rotate(-22 34 44)" fill="#9C6B43" />
      <ellipse cx="86" cy="44" rx="10" ry="6" transform="rotate(22 86 44)" fill="#9C6B43" />
      <path d="M38 82C38 71 48 66 60 66C72 66 82 71 82 82V106H38V82Z" fill="#8C5B35" />
      <rect x="38" y="70" width="44" height="12" rx="6" fill="#1B4332" />
      <circle cx="60" cy="83" r="4.5" fill="#D4AF37" />
      <ellipse cx="60" cy="52" rx="22" ry="20" fill="#A97449" />
      <ellipse cx="60" cy="60" rx="14" ry="10" fill="#E6C9A8" />
      <circle cx="51" cy="48" r="3" fill="#1E2923" />
      <circle cx="69" cy="48" r="3" fill="#1E2923" />
      <circle cx="60" cy="57" r="5.5" fill="#B22222" />
    </svg>
  );
}

export function SantaArt({ size = 84, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`festive-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <path d="M30 82C30 70 43 64 60 64C77 64 90 70 90 82V106H30V82Z" fill="#B22222" />
      <rect x="30" y="88" width="60" height="7" fill="#1E2923" />
      <rect x="53" y="86.5" width="14" height="10" rx="2" stroke="#D4AF37" strokeWidth="2.5" fill="none" />
      <path d="M37 42C39 22 52 13 69 16C79 18 86 26 88 36L82 42H37Z" fill="#B22222" />
      <circle cx="89" cy="36" r="6.5" fill="#FFFFFF" />
      <circle cx="60" cy="51" r="19" fill="#FAD2B8" />
      <rect x="36" y="37" width="48" height="10" rx="5" fill="#FFFFFF" />
      <path d="M40 53C40 69 49 78 60 78C71 78 80 69 80 53C74 56 67 57 60 57C53 57 46 56 40 53Z" fill="#FFFFFF" />
      <circle cx="52" cy="50" r="2.7" fill="#1E2923" />
      <circle cx="68" cy="50" r="2.7" fill="#1E2923" />
      <circle cx="60" cy="53" r="3.6" fill="#E29578" />
    </svg>
  );
}

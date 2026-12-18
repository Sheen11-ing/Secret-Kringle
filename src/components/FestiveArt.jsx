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
      {/* Trunk */}
      <rect x="52" y="92" width="16" height="18" rx="3" fill="#7A4E2D" />
      {/* Tree layers */}
      <path d="M60 18L24 64H96L60 18Z" fill="#1B4332" />
      <path d="M60 36L20 82H100L60 36Z" fill="#235741" />
      <path d="M60 52L16 96H104L60 52Z" fill="#1B4332" />
      {/* Gold Star */}
      <path
        d="M60 6L63.8 14.2L72.8 15.2L66 21.3L67.8 30.2L60 25.6L52.2 30.2L54 21.3L47.2 15.2L56.2 14.2L60 6Z"
        fill="#D4AF37"
      />
      {/* Garland curves */}
      <path d="M40 50C52 57 68 57 80 50" stroke="#F4DF94" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M31 71C49 80 71 80 89 71" stroke="#F4DF94" strokeWidth="2.5" strokeLinecap="round" />
      {/* Ornaments */}
      <circle cx="52" cy="44" r="4" fill="#B22222" />
      <circle cx="70" cy="48" r="3.5" fill="#D4AF37" />
      <circle cx="44" cy="67" r="4" fill="#D4AF37" />
      <circle cx="63" cy="64" r="4.2" fill="#B22222" />
      <circle cx="77" cy="69" r="3.8" fill="#FAF6F0" />
      <circle cx="38" cy="86" r="4" fill="#B22222" />
      <circle cx="60" cy="84" r="4" fill="#D4AF37" />
      <circle cx="82" cy="87" r="4" fill="#B22222" />
      {/* Tiny presents under tree */}
      <rect x="26" y="96" width="16" height="14" rx="2" fill="#B22222" />
      <rect x="33" y="96" width="2.5" height="14" fill="#D4AF37" />
      <rect x="78" y="98" width="14" height="12" rx="2" fill="#D4AF37" />
      <rect x="84" y="98" width="2.5" height="12" fill="#1B4332" />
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
      {/* Antlers */}
      <path d="M43 38C36 28 31 20 34 11M36 24L27 21M40 31L46 22" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
      <path d="M77 38C84 28 89 20 86 11M84 24L93 21M80 31L74 22" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
      {/* Ears */}
      <ellipse cx="34" cy="44" rx="10" ry="6" transform="rotate(-22 34 44)" fill="#9C6B43" />
      <ellipse cx="86" cy="44" rx="10" ry="6" transform="rotate(22 86 44)" fill="#9C6B43" />
      {/* Body / Cozy Scarf */}
      <path d="M38 82C38 71 48 66 60 66C72 66 82 71 82 82V106H38V82Z" fill="#8C5B35" />
      <rect x="38" y="70" width="44" height="12" rx="6" fill="#1B4332" />
      <rect x="66" y="76" width="10" height="20" rx="4" fill="#1B4332" />
      <circle cx="60" cy="83" r="4.5" fill="#D4AF37" />
      {/* Head */}
      <ellipse cx="60" cy="52" rx="22" ry="20" fill="#A97449" />
      <ellipse cx="60" cy="60" rx="14" ry="10" fill="#E6C9A8" />
      {/* Eyes */}
      <circle cx="51" cy="48" r="3" fill="#1E2923" />
      <circle cx="69" cy="48" r="3" fill="#1E2923" />
      <circle cx="52" cy="47" r="1" fill="#FFFFFF" />
      <circle cx="70" cy="47" r="1" fill="#FFFFFF" />
      {/* Cheeks */}
      <circle cx="44" cy="56" r="3.5" fill="#E07A7A" opacity="0.55" />
      <circle cx="76" cy="56" r="3.5" fill="#E07A7A" opacity="0.55" />
      {/* Red Nose */}
      <circle cx="60" cy="57" r="5.5" fill="#B22222" />
      <circle cx="58.5" cy="55.5" r="1.5" fill="#FFFFFF" opacity="0.8" />
      {/* Smile */}
      <path d="M55 64C58 66.5 62 66.5 65 64" stroke="#5A3820" strokeWidth="2" strokeLinecap="round" />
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
      {/* Coat */}
      <path d="M30 82C30 70 43 64 60 64C77 64 90 70 90 82V106H30V82Z" fill="#B22222" />
      <rect x="30" y="88" width="60" height="7" fill="#1E2923" />
      <rect x="53" y="86.5" width="14" height="10" rx="2" stroke="#D4AF37" strokeWidth="2.5" fill="none" />
      {/* Hat */}
      <path d="M37 42C39 22 52 13 69 16C79 18 86 26 88 36L82 42H37Z" fill="#B22222" />
      <circle cx="89" cy="36" r="6.5" fill="#FFFFFF" />
      {/* Face */}
      <circle cx="60" cy="51" r="19" fill="#FAD2B8" />
      {/* Hat Trim */}
      <rect x="36" y="37" width="48" height="10" rx="5" fill="#FFFFFF" />
      {/* Beard & Mustache */}
      <path d="M40 53C40 69 49 78 60 78C71 78 80 69 80 53C74 56 67 57 60 57C53 57 46 56 40 53Z" fill="#FFFFFF" />
      <path d="M48 56C52 53 56 54 60 57C64 54 68 53 72 56" fill="#FFFFFF" stroke="#E6DFD5" strokeWidth="1.5" strokeLinecap="round" />
      {/* Eyes & Cheeks */}
      <circle cx="52" cy="50" r="2.7" fill="#1E2923" />
      <circle cx="68" cy="50" r="2.7" fill="#1E2923" />
      <circle cx="46" cy="54" r="3.2" fill="#E07A7A" opacity="0.55" />
      <circle cx="74" cy="54" r="3.2" fill="#E07A7A" opacity="0.55" />
      {/* Nose */}
      <circle cx="60" cy="53" r="3.6" fill="#E29578" />
      {/* Tiny wrapped gift held on right */}
      <rect x="75" y="76" width="22" height="20" rx="3" fill="#1B4332" />
      <rect x="84.5" y="76" width="3" height="20" fill="#D4AF37" />
      <rect x="75" y="84.5" width="22" height="3" fill="#D4AF37" />
    </svg>
  );
}

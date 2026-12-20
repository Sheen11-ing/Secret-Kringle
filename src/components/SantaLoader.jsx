/**
 * Signature Secret Kringle Santa + Reindeer loading indicator.
 * Replaces generic loading dots with a refined snowy sleigh glide and 3 glowing dots.
 * Supports `page`, `inline`, and `button` variants and respects reduced-motion.
 */
export default function SantaLoader({
  label = 'Preparing your winter exchange...',
  variant = 'page',
}) {
  if (variant === 'button') {
    return (
      <span className="santa-loader-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    );
  }

  return (
    <div
      className={`santa-loader ${variant === 'inline' ? 'santa-loader-inline' : 'santa-loader-page'}`}
      role="status"
      aria-live="polite"
    >
      <div className="santa-track" aria-hidden="true">
        <div className="santa-sleigh-runner">
          <svg width="108" height="40" viewBox="0 0 120 44" fill="none">
            {/* Sparkle trail */}
            <circle cx="8" cy="30" r="2" fill="#D6B477" opacity="0.65" />
            <circle cx="16" cy="26" r="1.6" fill="#FCF7F2" opacity="0.55" />
            {/* Sleigh */}
            <path
              d="M20 28H46C50 28 53 24 54 19H58C57 29 52 34 42 34H20C15 34 12 31 12 26L16 25C17 27 18 28 20 28Z"
              fill="#720D24"
            />
            <path d="M14 36H54C58 36 61 34 62 30" stroke="#D6B477" strokeWidth="2" strokeLinecap="round" />
            {/* Santa */}
            <circle cx="34" cy="16" r="5" fill="#F4DFC8" />
            <path d="M26 28C26 22 29 20 34 20C39 20 42 22 42 28H26Z" fill="#720D24" />
            <path d="M30 12L38 9L36 15H29Z" fill="#720D24" />
            <circle cx="39" cy="9" r="2" fill="#FCF7F2" />
            <path d="M32 16C33 17.5 35 17.5 36 16" stroke="#8C4E3E" strokeWidth="1" strokeLinecap="round" />
            {/* Reins */}
            <path d="M44 23L80 20" stroke="#D6B477" strokeWidth="1.2" opacity="0.85" />
            {/* Reindeer */}
            <g transform="translate(76, 10)">
              <ellipse cx="14" cy="15" rx="9.5" ry="5" fill="#D6B477" />
              <path d="M20 13L26 6L31 9L26 15Z" fill="#D6B477" />
              <path d="M25 6L23 1M26 4L29 2" stroke="#F0D7A3" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M8 18L4 26M12 19L10 26M19 18L24 25M22 17L28 22" stroke="#D6B477" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="32" cy="9" r="2.2" fill="#720D24" />
            </g>
          </svg>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <span style={{ color: 'var(--text-silver)', fontSize: '0.92rem', fontWeight: 500 }}>
          {label}
        </span>
        <span className="santa-loader-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}

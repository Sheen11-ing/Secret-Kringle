import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Interactive CSS 3D gift box card.
 * Tilts smoothly on pointer movement, opens its 3D lid with sparkle highlights on click,
 * and navigates to the linked existing application route.
 */
export default function GiftBox3D({
  title,
  subtitle,
  to,
  tone = 'emerald',
  ctaLabel = 'Open Feature',
}) {
  const navigate = useNavigate();
  const [opened, setOpened] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.round(-offsetY * 14),
      y: Math.round(offsetX * 18),
    });
  }

  function handlePointerLeave() {
    setTilt({ x: 0, y: 0 });
  }

  function handleOpen() {
    setOpened(true);
    window.setTimeout(() => {
      navigate(to);
    }, 280);
  }

  return (
    <button
      type="button"
      className={`gift3d-card gift3d-tone-${tone} ${opened ? 'opened' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleOpen}
    >
      <div className="gift3d-stage" aria-hidden="true">
        <div className="gift3d-sparkles">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div
          className="gift3d-cube"
          style={{
            transform: `rotateX(${-16 + tilt.x}deg) rotateY(${-28 + tilt.y}deg)`,
          }}
        >
          <div className="gift3d-lid">
            <div className="gift3d-bow">
              <span />
              <span />
            </div>
          </div>
          <div className="gift3d-face gift3d-front" />
          <div className="gift3d-face gift3d-right" />
          <div className="gift3d-face gift3d-back" />
          <div className="gift3d-face gift3d-left" />
        </div>
        <div className="gift3d-shadow" />
      </div>

      <h3 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{title}</h3>
      <p className="muted-copy" style={{ fontSize: '0.86rem', marginBottom: '0.85rem' }}>
        {subtitle}
      </p>
      <span
        style={{
          marginTop: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.83rem',
          fontWeight: 700,
          color: 'var(--accent-gold-bright)',
        }}
      >
        <span>{ctaLabel}</span>
        <ArrowRight size={14} />
      </span>
    </button>
  );
}

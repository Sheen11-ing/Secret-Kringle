import { useEffect, useRef } from 'react';

// Varied normalized cubic-Bezier paths across the entire viewport (both directions, arcs, and dives)
const FLIGHT_PATHS = [
  // 0: Left-lower -> arc high across center -> right-mid
  {
    p0: { x: -0.26, y: 0.72 },
    p1: { x: 0.25, y: 0.08 },
    p2: { x: 0.68, y: 0.24 },
    p3: { x: 1.24, y: 0.56 },
    durationMs: 14500,
  },
  // 1: Right-upper -> diagonal dive across mid-screen -> left-lower (reversed facing!)
  {
    p0: { x: 1.22, y: 0.16 },
    p1: { x: 0.74, y: 0.68 },
    p2: { x: 0.32, y: 0.30 },
    p3: { x: -0.28, y: 0.76 },
    durationMs: 14000,
  },
  // 2: Left-upper -> dip low through center -> soar up right-upper
  {
    p0: { x: -0.28, y: 0.16 },
    p1: { x: 0.28, y: 0.78 },
    p2: { x: 0.72, y: 0.54 },
    p3: { x: 1.24, y: 0.14 },
    durationMs: 15000,
  },
  // 3: Right-lower -> sweeping climb across center -> left-upper (reversed facing!)
  {
    p0: { x: 1.24, y: 0.78 },
    p1: { x: 0.72, y: 0.16 },
    p2: { x: 0.30, y: 0.48 },
    p3: { x: -0.28, y: 0.16 },
    durationMs: 14500,
  },
  // 4: Left-mid -> wide S-wave high and low -> right-mid
  {
    p0: { x: -0.28, y: 0.46 },
    p1: { x: 0.28, y: 0.08 },
    p2: { x: 0.70, y: 0.84 },
    p3: { x: 1.24, y: 0.30 },
    durationMs: 15500,
  },
];

function evalCubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x;
  const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y;

  // Derivative for velocity tangent
  const dx =
    3 * uu * (p1.x - p0.x) +
    6 * u * t * (p2.x - p1.x) +
    3 * tt * (p3.x - p2.x);
  const dy =
    3 * uu * (p1.y - p0.y) +
    6 * u * t * (p2.y - p1.y) +
    3 * tt * (p3.y - p2.y);

  return { x, y, dx, dy };
}

function CartoonReindeer({ x, y, scale = 1, isRudolph = false, delayClass = '' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={`cartoon-reindeer-body ${delayClass}`}>
        {/* Far-side legs */}
        <path
          d="M28 40 L20 55 L14 58"
          stroke="#7A4424"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="reindeer-leg-back"
        />
        <path
          d="M52 38 L66 47 L72 44"
          stroke="#7A4424"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="reindeer-leg-front"
        />

        {/* Tail */}
        <ellipse cx="14" cy="29" rx="5" ry="3.5" fill="#F2DEC4" stroke="#592C14" strokeWidth="1.5" />

        {/* Torso */}
        <ellipse cx="38" cy="34" rx="22" ry="12" fill="#B66E3E" stroke="#4D240E" strokeWidth="2" />
        {/* Belly highlight */}
        <path d="M24 39 Q38 44 51 37" stroke="#E5B98A" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />

        {/* Neck & Cream Chest */}
        <path
          d="M49 32 Q55 18 61 13 L69 17 Q65 30 57 38 Z"
          fill="#B66E3E"
          stroke="#4D240E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="59" cy="26" rx="5.5" ry="8" fill="#F2DFC6" />

        {/* Near-side legs */}
        <path
          d="M24 38 L10 50 L4 52"
          stroke="#9E582E"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="reindeer-leg-back"
        />
        <path
          d="M53 36 L68 38 L76 31"
          stroke="#9E582E"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="reindeer-leg-front"
        />

        {/* Red & Gold Harness Strap + Bell */}
        <path d="M48 27 L58 37" stroke="#D92638" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M36 23 L38 45" stroke="#D92638" strokeWidth="3" strokeLinecap="round" />
        <circle cx="57" cy="36" r="3.4" fill="#F5C344" stroke="#5C3604" strokeWidth="1.2" />

        {/* Head & Ear */}
        <ellipse cx="67" cy="14" rx="10" ry="7.5" fill="#B66E3E" stroke="#4D240E" strokeWidth="2" />
        <ellipse cx="75" cy="16" rx="6" ry="4.5" fill="#DFAA7B" stroke="#4D240E" strokeWidth="1.6" />
        <ellipse cx="59" cy="10" rx="4.2" ry="2.4" transform="rotate(-28 59 10)" fill="#B66E3E" stroke="#4D240E" strokeWidth="1.5" />

        {/* Eye & Smile */}
        <circle cx="67.5" cy="12" r="2" fill="#2A1107" />
        <circle cx="68.2" cy="11.3" r="0.7" fill="#FFFFFF" />
        <path d="M72 18.5 Q75 20.5 78 18" stroke="#4D240E" strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* Antlers */}
        <path
          d="M62 8 L58 -6 M59 0 L53 -3 M60 3 L66 -2 M66 8 L68 -6 M67 1 L74 -3"
          stroke="#6E3A18"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Nose (Glowing Red for Rudolph!) */}
        {isRudolph ? (
          <g className="rudolph-nose">
            <circle cx="80.5" cy="15" r="7" fill="#FF4252" opacity="0.45" />
            <circle cx="80.5" cy="15" r="3.6" fill="#FF2B3E" stroke="#6E0713" strokeWidth="1.2" />
            <circle cx="79.5" cy="13.8" r="1.1" fill="#FFD1D6" />
          </g>
        ) : (
          <circle cx="80" cy="15" r="2.6" fill="#3B1A0D" />
        )}
      </g>
    </g>
  );
}

/**
 * Animated Cartoon Santa & Leaping Reindeer Team roaming dynamically
 * across the entire viewport along curved multi-directional flight paths.
 */
export default function FlyingSanta() {
  const rigRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const rig = rigRef.current;
    if (!canvas || !rig) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;
    let rafId = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    let pathIndex = 0;
    let startTime = performance.now();
    let pauseUntil = startTime + 500;
    let prevAngle = 0;

    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function spawnMagicTrail(tailX, tailY, facingLeft) {
      const dir = facingLeft ? 1 : -1;
      for (let i = 0; i < 2; i += 1) {
        const isGold = Math.random() > 0.32;
        particles.push({
          x: tailX + (Math.random() - 0.5) * 14,
          y: tailY + (Math.random() - 0.5) * 14,
          vx: dir * (0.65 + Math.random() * 1.1),
          vy: (Math.random() - 0.4) * 0.85,
          radius: isGold ? 1.8 + Math.random() * 2.1 : 1.3 + Math.random() * 1.5,
          life: 1,
          decay: 0.014 + Math.random() * 0.014,
          isGold,
          isStar: isGold && Math.random() > 0.68,
        });
      }
      if (particles.length > 110) {
        particles.splice(0, particles.length - 110);
      }
    }

    function drawStar(x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(255, 229, 152, ${alpha})`;
      ctx.shadowColor = 'rgba(240, 196, 108, 0.85)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9);
      ctx.lineTo(r * 0.55, -r * 0.55);
      ctx.lineTo(r * 1.9, 0);
      ctx.lineTo(r * 0.55, r * 0.55);
      ctx.lineTo(0, r * 1.9);
      ctx.lineTo(-r * 0.55, r * 0.55);
      ctx.lineTo(-r * 1.9, 0);
      ctx.lineTo(-r * 0.55, -r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function step(now) {
      ctx.clearRect(0, 0, width, height);

      if (reducedMotion) {
        rig.style.opacity = '0';
        return;
      }

      if (now < pauseUntil) {
        rig.style.opacity = '0';
      } else {
        const path = FLIGHT_PATHS[pathIndex];
        const elapsed = now - startTime - (pauseUntil - startTime);
        let t = elapsed / path.durationMs;

        if (t >= 1) {
          pathIndex = (pathIndex + 1) % FLIGHT_PATHS.length;
          startTime = now;
          pauseUntil = now + 1100; // Brief natural pause between sky passes
          rig.style.opacity = '0';
          t = 1;
        } else {
          const { x, y, dx, dy } = evalCubicBezier(path.p0, path.p1, path.p2, path.p3, t);
          const px = x * width;
          const bobY = Math.sin(t * Math.PI * 6) * 14;
          const py = y * height + bobY;

          const facingLeft = dx < 0;
          const worldDx = dx * width;
          const worldDy = dy * height;
          const targetPitch = Math.max(
            -22,
            Math.min(22, (Math.atan2(worldDy, Math.max(40, Math.abs(worldDx))) * 180) / Math.PI)
          );
          prevAngle = prevAngle + (targetPitch - prevAngle) * 0.14;

          // Subtle depth scale variation as sleigh sweeps closer/farther
          const depthScale = (width < 640 ? 0.68 : 0.94) + Math.sin(t * Math.PI) * 0.12;
          const fadeIn = Math.min(1, t / 0.08);
          const fadeOut = Math.min(1, (1 - t) / 0.08);
          const opacity = Math.min(fadeIn, fadeOut) * 0.96;

          rig.style.opacity = String(opacity);
          rig.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scaleX(${
            facingLeft ? -1 : 1
          }) scale(${depthScale.toFixed(3)}) rotate(${prevAngle.toFixed(2)}deg)`;

          // Emit sparkling stardust from the rear of the sleigh
          const rect = rig.getBoundingClientRect();
          if (rect.right > -30 && rect.left < width + 30) {
            const tailX = facingLeft
              ? rect.right - rect.width * 0.14
              : rect.left + rect.width * 0.14;
            const tailY = rect.top + rect.height * 0.66;
            spawnMagicTrail(tailX, tailY, facingLeft);
          }
        }
      }

      // Render sparkle particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.isStar) {
          drawStar(p.x, p.y, p.radius, p.life * 0.85);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          if (p.isGold) {
            ctx.fillStyle = `rgba(245, 211, 134, ${p.life * 0.82})`;
            ctx.shadowColor = 'rgba(214, 180, 119, 0.75)';
            ctx.shadowBlur = 8;
          } else {
            ctx.fillStyle = `rgba(255, 249, 242, ${p.life * 0.58})`;
            ctx.shadowBlur = 0;
          }
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      rafId = window.requestAnimationFrame(step);
    }

    const handleMotion = (e) => {
      reducedMotion = e.matches;
      window.cancelAnimationFrame(rafId);
      particles.length = 0;
      ctx.clearRect(0, 0, width, height);
      if (!reducedMotion) {
        startTime = performance.now();
        pauseUntil = startTime + 300;
        rafId = window.requestAnimationFrame(step);
      }
    };

    window.addEventListener('resize', handleResize);
    mediaQuery.addEventListener('change', handleMotion);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(step);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', handleMotion);
    };
  }, []);

  return (
    <div className="santa-sky-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="santa-trail-canvas" />

      <div ref={rigRef} className="santa-cartoon-rig">
        <svg
          viewBox="0 0 470 155"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="santa-cartoon-svg"
        >
          <defs>
            <linearGradient id="sleighBodyGrad" x1="25" y1="60" x2="155" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D6233E" />
              <stop offset="55%" stopColor="#A6142B" />
              <stop offset="100%" stopColor="#6E091A" />
            </linearGradient>
            <linearGradient id="sleighGoldGrad" x1="12" y1="60" x2="170" y2="132" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE89C" />
              <stop offset="50%" stopColor="#F0B747" />
              <stop offset="100%" stopColor="#BD791C" />
            </linearGradient>
          </defs>

          {/* Back Reins (far side) */}
          <path
            d="M126 69 Q210 88 286 68 Q340 58 410 47"
            stroke="#B81D33"
            strokeWidth="2.1"
            strokeOpacity="0.85"
            fill="none"
          />

          {/* Three Leaping Cartoon Reindeer */}
          <CartoonReindeer x={228} y={42} scale={0.76} delayClass="reindeer-delay-2" />
          <CartoonReindeer x={294} y={32} scale={0.82} delayClass="reindeer-delay-1" />
          <CartoonReindeer x={364} y={24} scale={0.88} isRudolph />

          {/* Golden & Red Front Reins connecting reindeer to Santa */}
          <path
            d="M128 72 Q215 98 302 74 Q360 62 426 52"
            stroke="#F5BD41"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Santa + Sleigh Assembly */}
          <g className="cartoon-sleigh-group">
            {/* Overflowing Colorful Gifts & "TOYS" Sack */}
            <g transform="translate(26 42)">
              {/* Blue Gift */}
              <rect x="14" y="6" width="24" height="24" rx="3" fill="#2E96D1" stroke="#0C354D" strokeWidth="2" />
              <rect x="23" y="6" width="6" height="24" fill="#F7D06B" />
              {/* Green Gift */}
              <rect x="0" y="18" width="24" height="24" rx="3" fill="#238A47" stroke="#093017" strokeWidth="2" />
              <rect x="9" y="18" width="6" height="24" fill="#E3324D" />
              {/* Gold Gift */}
              <rect x="28" y="16" width="26" height="25" rx="3" fill="#F0B747" stroke="#593204" strokeWidth="2" />
              <rect x="38" y="16" width="6" height="25" fill="#D92638" />
              {/* "TOYS" Canvas Sack */}
              <path
                d="M18 36 C12 36 10 58 22 62 L52 60 C60 54 55 34 45 33 L42 26 L27 26 Z"
                fill="#C49A6C"
                stroke="#593B1E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <text
                x="23"
                y="50"
                fill="#593B1E"
                fontSize="8.5"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                TOYS
              </text>
            </g>

            {/* Cartoon Santa Claus */}
            <g transform="translate(76 28)">
              {/* Santa Torso */}
              <path
                d="M14 34 C8 38 6 58 14 66 L44 66 C48 56 44 37 36 33 Z"
                fill="#D6233E"
                stroke="#590814"
                strokeWidth="2.2"
              />
              {/* Black Belt & Gold Buckle */}
              <rect x="11" y="51" width="33" height="6.5" rx="2" fill="#24130D" />
              <rect x="27" y="50" width="9" height="8.5" rx="1.5" stroke="#F5BD41" strokeWidth="2" fill="none" />

              {/* Santa Animated Waving Back Arm */}
              <g className="santa-waving-arm">
                <path
                  d="M15 38 C7 29 5 20 8 14"
                  stroke="#D6233E"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="8" cy="13" r="5" fill="#FFF9F4" stroke="#590814" strokeWidth="1.5" />
                <circle cx="8" cy="10" r="4.5" fill="#D6233E" stroke="#590814" strokeWidth="1.5" />
              </g>

              {/* Santa Front Arm Holding Reins */}
              <path
                d="M36 38 Q46 43 52 43"
                stroke="#D6233E"
                strokeWidth="9.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="52" cy="43" r="4.8" fill="#FFF9F4" stroke="#590814" strokeWidth="1.5" />

              {/* Face & Beard */}
              <circle cx="29" cy="23" r="11" fill="#FFD5B8" stroke="#592E18" strokeWidth="1.8" />
              <circle cx="34.5" cy="24.5" r="2.2" fill="#FF8C8C" opacity="0.7" />
              <circle cx="33" cy="20.5" r="1.6" fill="#2A1107" />
              <circle cx="39" cy="22.5" r="2.6" fill="#FFA696" stroke="#592E18" strokeWidth="1.2" />
              {/* Fluffy White Beard & Mustache */}
              <path
                d="M17 24 C14 33 21 43 31 43 C40 43 44 34 40 27 C36 30 27 30 17 24 Z"
                fill="#FFFDFB"
                stroke="#856A5C"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M27 25 Q34 29 41 25 Q36 22 27 25 Z"
                fill="#FFFFFF"
                stroke="#856A5C"
                strokeWidth="1.2"
              />

              {/* Red Santa Hat + Pom-Pom */}
              <path
                d="M18 16 C16 4 28 -1 39 8 C34 8 34 15 38 16 Z"
                fill="#D6233E"
                stroke="#590814"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M18 16 C10 13 6 19 8 23"
                stroke="#D6233E"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="7" cy="24" r="4.2" fill="#FFFDFB" stroke="#856A5C" strokeWidth="1.4" />
              <rect x="17" y="13" width="23" height="6" rx="3" fill="#FFFDFB" stroke="#856A5C" strokeWidth="1.4" />
            </g>

            {/* Curved Crimson & Gold Sleigh Body */}
            <path
              d="M24 72 C24 98 42 114 78 114 L138 114 C162 114 176 94 172 78 C170 72 161 72 160 80 C158 92 146 96 132 96 L88 96 C68 96 58 70 36 68 C29 67 24 69 24 72 Z"
              fill="url(#sleighBodyGrad)"
              stroke="#4D0712"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Gold Trim Border Along Sleigh Rim */}
            <path
              d="M26 70 C48 70 60 95 86 95 L133 95 C148 95 160 89 162 77"
              stroke="url(#sleighGoldGrad)"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Decorative Gold Swirl on Sleigh Side */}
            <path
              d="M54 96 Q74 108 98 103 T144 103"
              stroke="#F5BD41"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.85"
              fill="none"
            />

            {/* Golden Sleigh Runners & Struts */}
            <path
              d="M58 114 L54 127 M124 114 L128 127"
              stroke="url(#sleighGoldGrad)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M24 120 C16 120 14 128 24 129 L154 129 C174 129 188 114 178 104 C173 99 165 103 168 109"
              stroke="url(#sleighGoldGrad)"
              strokeWidth="4.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

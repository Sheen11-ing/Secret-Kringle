import { useEffect, useRef } from 'react';

/**
 * Global cinematic midnight-winter backdrop:
 * - Multi-depth canvas snowfall (foreground flakes move slightly faster; distant flakes are tiny & slow)
 * - Soft mist & distant stars
 * - Subtle dark pine silhouette horizon
 * - Respects prefers-reduced-motion
 */
export default function WinterAtmosphere() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;
    let animationFrameId = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const flakeCount = width < 768 ? 36 : 68;
    const flakes = Array.from({ length: flakeCount }, (_, idx) => {
      const depth = idx % 3; // 0 = far, 1 = mid, 2 = near
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: depth === 0 ? 1.1 : depth === 1 ? 1.9 : 2.8,
        speedY: depth === 0 ? 0.28 : depth === 1 ? 0.55 : 0.92,
        drift: (Math.random() - 0.5) * 0.35,
        opacity: depth === 0 ? 0.24 : depth === 1 ? 0.42 : 0.65,
        phase: Math.random() * Math.PI * 2,
      };
    });

    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        if (!reducedMotion) {
          flake.y += flake.speedY;
          flake.phase += 0.012;
          flake.x += flake.drift + Math.sin(flake.phase) * 0.22;

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 8) flake.x = -8;
          if (flake.x < -8) flake.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 231, 240, ${flake.opacity})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    }

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      window.cancelAnimationFrame(animationFrameId);
      drawFrame();
    };

    window.addEventListener('resize', handleResize);
    mediaQuery.addEventListener('change', handleMotionChange);
    drawFrame();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div className="winter-atmosphere" aria-hidden="true">
      <div className="winter-mist" />
      <canvas ref={canvasRef} className="winter-snow-canvas" />
      <span className="ambient-ornament orn-left" />
      <span className="ambient-ornament orn-right" />
      <span className="ambient-ornament orn-star" />
      <svg
        viewBox="0 0 1440 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        className="winter-horizon-svg"
      >
        <path
          d="M0 158C280 118 520 172 790 142C1060 112 1260 158 1440 132V220H0V158Z"
          fill="#092B25"
          opacity="0.7"
        />
        <g fill="#0D4035" opacity="0.65">
          <path d="M58 62L22 188H94L58 62Z" />
          <path d="M126 92L94 198H158L126 92Z" />
          <path d="M1322 86L1286 198H1358L1322 86Z" />
          <path d="M1388 54L1344 188H1432L1388 54Z" />
        </g>
      </svg>
    </div>
  );
}

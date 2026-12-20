import { useEffect, useRef } from 'react';
import CartoonTree from './CartoonTree';

/**
 * Velvet Royal Christmas global atmosphere:
 * - Soft ambient crimson/gold velvet lighting overlay
 * - Delicate multi-depth snowfall + champagne-gold sparkles
 * - Animated cartoon evergreen Christmas trees with twinkling lights along bottom edges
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

    const flakeCount = width < 768 ? 34 : 64;
    const flakes = Array.from({ length: flakeCount }, (_, idx) => {
      const depth = idx % 3;
      const isSparkle = idx % 10 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isSparkle ? 1.6 : depth === 0 ? 1.0 : depth === 1 ? 1.7 : 2.5,
        speedY: depth === 0 ? 0.24 : depth === 1 ? 0.48 : 0.82,
        drift: (Math.random() - 0.5) * 0.3,
        opacity: isSparkle ? 0.56 : depth === 0 ? 0.2 : depth === 1 ? 0.38 : 0.58,
        phase: Math.random() * Math.PI * 2,
        isSparkle,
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
          flake.phase += 0.015;
          flake.x += flake.drift + Math.sin(flake.phase) * 0.22;

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 8) flake.x = -8;
          if (flake.x < -8) flake.x = width + 8;
        }

        const twinkle = flake.isSparkle ? 0.5 + 0.5 * Math.sin(flake.phase * 2.5) : 1;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = flake.isSparkle
          ? `rgba(240, 215, 163, ${flake.opacity * twinkle})`
          : `rgba(252, 247, 242, ${flake.opacity})`;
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
      <div className="velvet-ambient-overlay" />
      <canvas ref={canvasRef} className="winter-snow-canvas" />

      <div className="forest-backdrop">
        <div className="forest-cluster forest-cluster-left-bg">
          <CartoonTree variant="lights" />
        </div>
        <div className="forest-cluster forest-cluster-left-fg">
          <CartoonTree variant="ornate" />
        </div>
        <div className="forest-cluster forest-cluster-right-bg">
          <CartoonTree variant="ornate" />
        </div>
        <div className="forest-cluster forest-cluster-right-fg">
          <CartoonTree variant="lights" />
        </div>
        <div className="forest-ground-mist" />
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';

/**
 * Campo de flujo generativo en canvas: partículas que siguen un campo de ángulos
 * (suma de senos) y se arremolinan en lima alrededor del cursor.
 * - Se pausa cuando sale del viewport (IntersectionObserver) o la pestaña se oculta.
 * - Con prefers-reduced-motion (igual que el prototipo aprobado): las partículas siguen
 *   fluyendo y reaccionando al cursor, pero el campo deja de deformarse con el tiempo.
 */
function FlowField({ className }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const host = cv.parentElement;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let W = 0, H = 0, t = 0, raf = 0, visible = true;
    let mx = -1e4, my = -1e4;
    let seed = 3;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * d;
      cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.fillStyle = '#0b0c0d';
      ctx.fillRect(0, 0, W, H);
    };
    size();

    // velocidad ajustada con el dueño (2026-11-30): ~40 % más lento que el prototipo
    const SPEED = 0.75;
    const DRIFT = still ? 0 : 0.0014;
    const N = W < 700 || coarse ? 600 : 1300;
    const pts = Array.from({ length: N }, () => ({ x: rnd() * W, y: rnd() * H, l: rnd() * 200 }));
    const R2 = 26000;

    const step = () => {
      ctx.fillStyle = 'rgba(11,12,13,.06)'; // estela algo más larga para compensar la menor velocidad
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (const p of pts) {
        const a = Math.sin(p.x * 0.004 + t) * 1.6 + Math.cos(p.y * 0.005 - t * 0.7) * 1.6 + Math.sin((p.x + p.y) * 0.0015 + t * 0.4);
        let vx = Math.cos(a), vy = Math.sin(a);
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        const hot = d2 < R2;
        if (hot) {
          const f = (1 - d2 / R2) * 3.2, d = Math.sqrt(d2 + 1);
          vx += (-dy / d) * f * 0.8;
          vy += (dx / d) * f * 0.8;
        }
        const nx = p.x + vx * SPEED, ny = p.y + vy * SPEED;
        ctx.strokeStyle = hot ? 'rgba(212,243,106,.7)' : 'rgba(236,235,230,.22)';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        p.x = nx;
        p.y = ny;
        if (--p.l < 0 || p.x < 0 || p.x > W || p.y < 0 || p.y > H) {
          p.x = rnd() * W;
          p.y = rnd() * H;
          p.l = 100 + rnd() * 200;
        }
      }
      t += DRIFT;
    };

    const loop = () => {
      step();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    start();

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => { mx = my = -1e4; };
    const onVis = () => (document.hidden ? stop() : start());

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? start() : stop();
    });
    io.observe(cv);

    let lastW = W;
    const ro = new ResizeObserver(() => {
      if (Math.abs(cv.clientWidth - lastW) < 2 && Math.abs(cv.clientHeight - H) < 2) return;
      lastW = cv.clientWidth;
      size();
    });
    ro.observe(cv);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export default FlowField;

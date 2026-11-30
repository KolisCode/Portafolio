import { useEffect, useRef } from 'react';

/**
 * Campo de flujo generativo en canvas: partículas que siguen un campo de ángulos
 * (suma de senos) y se arremolinan en lima alrededor del cursor.
 *
 * Dos presets:
 * - `hero`:    el del inicio, denso y visible; escucha el cursor en su contenedor.
 * - `ambient`: fondo fijo del resto del sitio, mismo campo pero tenue, lento y con estela
 *              larga; escucha el cursor en toda la ventana y no dibuja mientras el hero
 *              ocupe la pantalla (para no gastar dos canvas a la vez).
 *
 * - Se pausa cuando sale del viewport (IntersectionObserver) o la pestaña se oculta.
 * - Con prefers-reduced-motion (igual que el prototipo aprobado): las partículas siguen
 *   fluyendo y reaccionando al cursor, pero el campo deja de deformarse con el tiempo.
 */
const PRESETS = {
  // velocidad ajustada con el dueño (2026-11-30): ~40 % más lento que el prototipo
  hero: {
    count: (small) => (small ? 600 : 1300),
    speed: 0.75,
    drift: 0.0014,
    fade: 'rgba(11,12,13,.06)',
    base: 'rgba(236,235,230,.22)',
    hot: 'rgba(212,243,106,.7)',
    radius2: 26000,
    swirl: 2.56,
    global: false,
  },
  ambient: {
    count: (small) => (small ? 200 : 420),
    speed: 0.42,
    drift: 0.0008,
    fade: 'rgba(11,12,13,.035)',
    base: 'rgba(236,235,230,.06)',
    hot: 'rgba(212,243,106,.3)',
    radius2: 42000,
    swirl: 1.6,
    global: true,
  },
};

function FlowField({ className, preset = 'hero' }) {
  const ref = useRef(null);

  useEffect(() => {
    const cfg = PRESETS[preset] ?? PRESETS.hero;
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const host = cfg.global ? window : cv.parentElement;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let W = 0, H = 0, t = 0, raf = 0, visible = true, frame = 0, heroCovers = false;
    let mx = -1e4, my = -1e4;
    let seed = preset === 'ambient' ? 11 : 3;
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

    const DRIFT = still ? 0 : cfg.drift;
    const N = cfg.count(W < 700 || coarse);
    const pts = Array.from({ length: N }, () => ({ x: rnd() * W, y: rnd() * H, l: rnd() * 200 }));

    // el fondo ambiental no dibuja mientras el hero tape casi toda la pantalla
    const checkHero = () => {
      const hero = document.getElementById('hero');
      if (!hero) return false;
      const r = hero.getBoundingClientRect();
      return r.bottom > window.innerHeight * 0.9 && r.top <= 0;
    };

    const step = () => {
      ctx.fillStyle = cfg.fade;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (const p of pts) {
        const a = Math.sin(p.x * 0.004 + t) * 1.6 + Math.cos(p.y * 0.005 - t * 0.7) * 1.6 + Math.sin((p.x + p.y) * 0.0015 + t * 0.4);
        let vx = Math.cos(a), vy = Math.sin(a);
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        const hot = d2 < cfg.radius2;
        if (hot) {
          const f = (1 - d2 / cfg.radius2) * cfg.swirl, d = Math.sqrt(d2 + 1);
          vx += (-dy / d) * f;
          vy += (dx / d) * f;
        }
        const nx = p.x + vx * cfg.speed, ny = p.y + vy * cfg.speed;
        ctx.strokeStyle = hot ? cfg.hot : cfg.base;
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
      if (cfg.global && frame++ % 20 === 0) heroCovers = checkHero();
      if (!heroCovers) step();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // pinta un poco de estela de entrada para que el fondo no arranque vacío
    if (cfg.global) for (let i = 0; i < 90; i++) step();
    start();

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = (e) => {
      if (cfg.global && e.relatedTarget) return; // en window, solo al salir de la ventana
      mx = my = -1e4;
    };
    const onVis = () => (document.hidden ? stop() : start());

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener(cfg.global ? 'pointerout' : 'pointerleave', onLeave);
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
      host.removeEventListener(cfg.global ? 'pointerout' : 'pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [preset]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export default FlowField;

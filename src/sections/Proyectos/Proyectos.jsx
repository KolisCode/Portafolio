import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Proyectos.css';
import { proyectos, estadoKey } from '../../data/proyectos.js';
import { ArrowIcon } from '../../components/CtaButton/CtaButton.jsx';

const MAX_FOTOS = 4;   // capturas que recorre la vista previa
const SLIDE_MS = 1600; // tiempo por captura

const FILTROS = [
  { key: 'all', label: 'Todos' },
  { key: 'live', label: 'En producción' },
  { key: 'dev', label: 'En desarrollo' },
  { key: 'case', label: 'Casos de estudio' },
];

function Proyectos() {
  const [filtro, setFiltro] = useState('all');
  const [hover, setHover] = useState(null);
  const filtrosRef = useRef(null);
  const indRef = useRef(null);
  const listRef = useRef(null);
  const prevRef = useRef(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const visibles = proyectos.filter((p) => filtro === 'all' || estadoKey(p.estado) === filtro);
  const cuenta = (k) => (k === 'all' ? proyectos.length : proyectos.filter((p) => estadoKey(p.estado) === k).length);

  // Indicador deslizante bajo el filtro activo
  useLayoutEffect(() => {
    const move = () => {
      const btn = filtrosRef.current?.querySelector('[aria-pressed="true"]');
      const ind = indRef.current;
      if (!btn || !ind) return;
      ind.style.width = `${btn.offsetWidth}px`;
      ind.style.transform = `translateX(${btn.offsetLeft}px)`;
    };
    move();
    window.addEventListener('resize', move);
    return () => window.removeEventListener('resize', move);
  }, [filtro]);

  // Vista previa que sigue al cursor con inercia (solo con puntero fino)
  useEffect(() => {
    const list = listRef.current;
    const pv = prevRef.current;
    if (!list || !pv || window.matchMedia('(pointer: coarse)').matches) return;
    const p = pos.current;
    let raf = 0;
    const tick = () => {
      p.x += (p.tx - p.x) * 0.1;
      p.y += (p.ty - p.y) * 0.1;
      const rot = Math.max(-6, Math.min(6, (p.tx - p.x) * 0.03));
      pv.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${rot}deg)`;
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      const r = list.getBoundingClientRect();
      p.tx = Math.min(r.width - 430, e.clientX - r.left + 40);
      p.ty = Math.max(-40, e.clientY - r.top - 150);
      if (!raf) {
        p.x = p.tx;
        p.y = p.ty;
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    list.addEventListener('pointermove', onMove);
    list.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      list.removeEventListener('pointermove', onMove);
      list.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const activo = hover != null ? proyectos.find((p) => p.slug === hover) : null;

  // Lo que se ve en la vista previa: el proyecto activo o, mientras se cierra, el último.
  const [visto, setVisto] = useState(null);
  const [slide, setSlide] = useState(0);
  if (activo && activo !== visto) {
    setVisto(activo);
    setSlide(0);
  }
  const fotos = (visto?.imagenes ?? []).slice(0, MAX_FOTOS);

  // Mientras el cursor está sobre un proyecto, la vista previa recorre sus capturas.
  useEffect(() => {
    if (!activo || fotos.length < 2) return;
    const id = setInterval(() => setSlide((i) => (i + 1) % fotos.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [activo, fotos.length]);

  // Precarga las capturas de la vista previa cuando la sección se acerca a la pantalla,
  // para que el primer hover no muestre el recuadro vacío mientras baja la imagen.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      proyectos.forEach((p) => p.imagenes.slice(0, MAX_FOTOS).forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }));
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="proyectos" className="section proyectos">
      <div className="proyectos__head">
        <div>
          <p className="section__label">Proyectos</p>
          <h2 className="proyectos__title">
            Trabajo seleccionado<sup>{String(visibles.length).padStart(2, '0')}</sup>
          </h2>
        </div>

        <div className="proyectos__filtros" ref={filtrosRef} role="group" aria-label="Filtrar proyectos por estado">
          <span className="proyectos__ind" ref={indRef} aria-hidden="true" />
          {FILTROS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filtro === f.key}
              onClick={() => setFiltro(f.key)}
              disabled={cuenta(f.key) === 0}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="proyectos__wrap" ref={listRef}>
      <ul className="proyectos__lista">
        {visibles.map((p, i) => (
          <li key={`${filtro}-${p.slug}`} className="proyecto" style={{ '--e': `${i * 0.07}s` }}>
            <Link
              to={`/proyectos/${p.slug}`}
              className="proyecto__link"
              onMouseEnter={() => setHover(p.slug)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p.slug)}
              onBlur={() => setHover(null)}
            >
              <span className="proyecto__n">{String(proyectos.indexOf(p) + 1).padStart(2, '0')}</span>
              <h3 className="proyecto__nombre">{p.nombre}</h3>
              <div className="proyecto__info">
                <p className="proyecto__tagline">{p.tagline}</p>
                <div className="proyecto__chips">
                  {p.stack.slice(0, 4).map((t) => <span key={t}>{t}</span>)}
                </div>
              </div>
              <span className={`proyecto__estado proyecto__estado--${estadoKey(p.estado)}`}>{p.estado}</span>
              <span className="proyecto__go" aria-hidden="true"><ArrowIcon /></span>
            </Link>
          </li>
        ))}
      </ul>
        <div className={`proyectos__prev${activo ? ' is-on' : ''}`} ref={prevRef} aria-hidden="true">
          <div className="proyectos__prev-bar">
            <i /><i /><i />
            <span>{visto ? `${visto.slug} · ${visto.estado.toLowerCase()}` : ''}</span>
          </div>
          <div className="proyectos__prev-body">
            {visto && fotos.length > 0 ? (
              fotos.map((src, i) => (
                <img
                  key={`${visto.slug}-${i}`}
                  src={src}
                  alt=""
                  className={i === slide ? 'is-cur' : ''}
                  decoding="async"
                />
              ))
            ) : (
              <div className="proyectos__prev-ph"><b>{visto?.nombre}</b></div>
            )}
            {visto && (
              <div className="proyectos__prev-cap">
                <b>{visto.nombre}</b>
                <span>{visto.tagline}</span>
              </div>
            )}
            {fotos.length > 1 && (
              <div className="proyectos__prev-prog" key={`${visto?.slug}-${slide}`}>
                {fotos.map((_, i) => (
                  <i key={i} className={i < slide ? 'is-done' : i === slide ? 'is-cur' : ''} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Proyectos;

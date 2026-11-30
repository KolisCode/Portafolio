import { useRef } from 'react';
import { Link } from 'react-router-dom';
import './CtaButton.css';

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 13L13 3M5 3h8v8" />
    </svg>
  );
}

/**
 * Botón principal de contacto: magnético, texto que rueda, flecha que sale y entra,
 * relleno que sube. Renderiza <Link> si recibe `to`, <a> si recibe `href`.
 */
function CtaButton({ children, to, href, size = 'md', ...rest }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.transition = 'box-shadow .5s';
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform .6s var(--ease-out), box-shadow .5s';
    el.style.transform = '';
  };

  const content = (
    <>
      <span className="cta__roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      <span className="cta__arrow">
        <ArrowIcon />
        <ArrowIcon />
      </span>
    </>
  );

  const props = {
    ref,
    className: `cta cta--${size}`,
    onMouseMove: onMove,
    onMouseLeave: onLeave,
    ...rest,
  };

  if (to) return <Link to={to} {...props}>{content}</Link>;
  return <a href={href} {...props}>{content}</a>;
}

export default CtaButton;

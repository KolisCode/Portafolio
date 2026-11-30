import './Hero.css';
import FlowField from '../../components/FlowField/FlowField.jsx';
import CtaButton from '../../components/CtaButton/CtaButton.jsx';

const LINEAS = [
  'Ingeniería de software',
  <>e <em>IA aplicada</em>, de la idea</>,
  'a producción.',
];

function Hero() {
  return (
    <section id="hero" className="hero">
      <FlowField className="hero__canvas" />
      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__inner">
        <p className="hero__kicker">Jhohan Bustamante · KolisCode</p>
        <h1 className="hero__title">
          {LINEAS.map((l, i) => (
            <span key={i} className="mask hero__line" style={{ '--d': `${0.15 + i * 0.12}s` }}>
              <span>{l}{' '}</span>
            </span>
          ))}
        </h1>
        <p className="hero__lead">
          Desarrollador full-stack en Colombia. Diseño APIs, productos web y agentes de IA
          que la gente usa todos los días, de la base de datos al despliegue.
        </p>
        <div className="hero__cta">
          <CtaButton to="/#contacto">Hablemos de tu proyecto</CtaButton>
          <span className="hero__avail">
            <i aria-hidden="true" /> Disponible para proyectos nuevos
          </span>
        </div>
      </div>

      <a href="#proyectos" className="hero__scroll">
        <span>Trabajo seleccionado</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </a>
    </section>
  );
}

export default Hero;

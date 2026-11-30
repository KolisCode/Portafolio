import './Contacto.css';
import CtaButton, { ArrowIcon } from '../../components/CtaButton/CtaButton.jsx';

const EMAIL = 'jhohantma@gmail.com';

const links = [
  { label: 'Correo', valor: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'LinkedIn', valor: 'perfil profesional', href: 'https://www.linkedin.com/in/jhohanbustamante-developer-full-stack' },
  { label: 'GitHub', valor: 'github.com/KolisCode', href: 'https://github.com/KolisCode' },
  { label: 'WhatsApp', valor: 'mensaje directo', href: 'https://wa.me/573208146176' },
];

function Contacto() {
  return (
    <section id="contacto" className="section contacto">
      <div className="contacto__main">
        <p className="section__label">Contacto</p>
        <h2 className="contacto__title">
          <span className="mask" style={{ '--d': '0s' }}><span>¿Tienes un proyecto</span></span>
          <span className="mask" style={{ '--d': '.12s' }}><span>en <em>mente</em>?</span></span>
        </h2>
        <p className="contacto__texto">
          Cuéntame qué quieres construir o en qué punto está tu producto. Respondo
          personalmente y te digo con franqueza si puedo ayudarte.
        </p>
        <CtaButton href={`mailto:${EMAIL}`} size="lg">Iniciar conversación</CtaButton>
      </div>

      <ul className="contacto__lista stagger">
        {links.map(({ label, valor, href }) => {
          const externo = href.startsWith('http');
          return (
            <li key={label}>
              <a
                href={href}
                className="contacto__link"
                {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="contacto__link-txt">
                  {label}
                  <small>{valor}</small>
                </span>
                <ArrowIcon />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default Contacto;

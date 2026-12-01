import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-black px-13 py-6 md:px-23 lg:min-h-[317px] lg:py-9">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-10 md:grid-cols-3">
        <div className="flex flex-col gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Contacto</h3>
          <a
            href="https://wa.me/+34640205150"
            className="footer-link"
            target="_blank"
          >
            WhatsApp
          </a>
          <a
            href="mailto:info@kosmokey.es"
            className="footer-link"
            target="_blank"
          >
            info@kosmokey.es
          </a>
        </div>
        <div className="flex flex-col gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Síguenos</h3>
          <a
            href="https://www.instagram.com/kosmokey.collective"
            className="footer-link"
            target="_blank"
          >
            Instagram
          </a>
        </div>
        <div className="flex flex-col gap-12 md:gap-16">
          <div className="col-start-2 flex flex-col gap-8 md:gap-12 md:col-start-auto">
            <Link to="/aviso-legal" className="footer-link uppercase">
              Aviso legal
            </Link>
            <Link
              to="/politica-de-privacidad"
              className="footer-link uppercase"
            >
              Política de privacidad
            </Link>
            <Link
              to="/terminos-y-condiciones"
              className="footer-link uppercase"
            >
              Términos y condiciones
            </Link>
          </div>
          <div className="flex gap-6">
            <Link to="/politica-de-cookies" className="footer-link">
              Política de Cookies
            </Link>
            <a
              href="https://sylviagon.com/"
              className="footer-link"
              target="_blank"
            >
              Site by SYLVIAGON
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

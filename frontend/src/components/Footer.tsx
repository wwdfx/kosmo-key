import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-black px-8 py-8 md:px-16 lg:min-h-[317px] lg:px-23 lg:py-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-10">
        <div className="flex flex-col gap-10 lg:gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Contacto</h3>
          <a
            href="https://wa.me/+34640205150"
            className="footer-link font-redhat"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            href="mailto:info@kosmokey.es"
            className="footer-link font-redhat"
          >
            info@kosmokey.es
          </a>
        </div>
        <div className="flex flex-col gap-10 lg:gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Síguenos</h3>
          <a
            href="https://www.instagram.com/kosmokey.collective"
            className="footer-link font-redhat"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
        <div className="col-span-2 flex flex-col gap-10 md:col-span-1 md:gap-14">
          <div className="flex flex-col gap-7 md:gap-11">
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
          <div className="flex flex-wrap gap-6">
            <Link to="/politica-de-cookies" className="footer-link font-redhat">
              Política de Cookies
            </Link>
            <a
              href="https://sylviagon.com/"
              className="footer-link font-redhat"
              target="_blank"
              rel="noopener noreferrer"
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

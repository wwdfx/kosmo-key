import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-black px-13 py-6 md:px-23 lg:min-h-[317px] lg:py-9">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
        <div className="flex flex-col gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Contacto</h3>
          <a
            href="https://wa.me/+34640205150"
            className="text-[14px] lg:text-[20px]"
          >
            Whatsapp
          </a>
          <a
            href="mailto:info@kosmokey.es"
            className="text-[14px] lg:text-[20px]"
          >
            info@kosmokey.es
          </a>
        </div>
        <div className="flex flex-col gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">Síguenos</h3>
          <a
            href="https://www.instagram.com/kosmokey.collective"
            className="text-[14px] lg:text-[20px]"
          >
            Instagram
          </a>
        </div>
        <div className="flex flex-col gap-12.5">
          <Link
            to="/aviso-legal"
            className="text-[14px] uppercase lg:text-[20px]"
          >
            Aviso legal
          </Link>
          <Link
            to="/politica-de-privacidad"
            className="text-[14px] uppercase lg:text-[20px]"
          >
            Política de privacidad
          </Link>
          <Link
            to="/terminos-y-condiciones"
            className="text-[14px] uppercase lg:text-[20px]"
          >
            Términos y condiciones
          </Link>
          <Link
            to="/politica-de-cookies"
            className="text-[14px] lg:text-[20px]"
          >
            Política de Cookies
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

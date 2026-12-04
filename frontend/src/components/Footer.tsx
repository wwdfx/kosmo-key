import { NavLink } from "react-router-dom";
import { useCms } from "../context/CmsContext";

function Footer() {
  const { content } = useCms();
  const { footer } = content.site;

  return (
    <footer className="bg-black px-8 py-8 md:px-16 lg:min-h-[317px] lg:px-23 lg:py-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-10">
        <div className="flex flex-col gap-10 lg:gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">
            {footer.contactHeading}
          </h3>
          <a
            href={footer.whatsappUrl}
            className="footer-link font-redhat"
            target="_blank"
            rel="noopener noreferrer"
          >
            {footer.whatsappLabel}
          </a>
          <a
            href={`mailto:${footer.email}`}
            className="footer-link font-redhat"
          >
            {footer.email}
          </a>
        </div>
        <div className="flex flex-col gap-10 lg:gap-12.5">
          <h3 className="text-[14px] uppercase lg:text-[20px]">
            {footer.followHeading}
          </h3>
          <a
            href={footer.instagramUrl}
            className="footer-link font-redhat"
            target="_blank"
            rel="noopener noreferrer"
          >
            {footer.instagramLabel}
          </a>
        </div>
        <div className="col-span-2 flex flex-col gap-10 md:col-span-1 md:gap-14">
          <div className="flex flex-col gap-7 md:gap-11">
            <NavLink
              to="/aviso-legal"
              className={({ isActive }) =>
                `footer-link uppercase ${isActive ? "text-(--accent-green)" : ""}`
              }
            >
              {footer.legalNoticeLabel}
            </NavLink>
            <NavLink
              to="/politica-de-privacidad"
              className={({ isActive }) =>
                `footer-link uppercase ${isActive ? "text-(--accent-green)" : ""}`
              }
            >
              {footer.privacyLabel}
            </NavLink>
            <NavLink
              to="/terminos-y-condiciones"
              className={({ isActive }) =>
                `footer-link uppercase ${isActive ? "text-(--accent-green)" : ""}`
              }
            >
              {footer.termsLabel}
            </NavLink>
          </div>
          <div className="flex flex-wrap gap-6">
            <NavLink
              to="/politica-de-cookies"
              className={({ isActive }) =>
                `footer-link font-redhat ${isActive ? "text-(--accent-green)" : ""}`
              }
            >
              {footer.cookiesLabel}
            </NavLink>
            <a
              href={footer.creditsUrl}
              className="footer-link font-redhat"
              target="_blank"
              rel="noopener noreferrer"
            >
              {footer.creditsLabel}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

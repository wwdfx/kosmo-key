import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../assets/icons/logo.svg";
import { User, ShoppingBag, Menu, X } from "lucide-react";

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function openMenu() {
    setIsMenuOpen(true);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="flex flex-col gap-2.5 px-5 py-6 md:px-8 lg:px-[50px] lg:py-10">
      <div className="flex items-center justify-between">
        <div className="flex flex-1">
          {isMenuOpen ? (
            <button
              className="cursor-pointer lg:hidden"
              onClick={closeMenu}
              aria-label="Cerrar menú"
            >
              <X size={28} color="white" />
            </button>
          ) : (
            <button
              className="cursor-pointer lg:hidden"
              onClick={openMenu}
              aria-label="Abrir menú"
            >
              <Menu size={28} color="white" />
            </button>
          )}
        </div>
        <div>
          <Link to="/">
            <img src={Logo} alt="Kosmo Key" className="mx-auto w-fit" />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end gap-3.5 lg:pr-[15px]">
          <button
            className="cursor-pointer header-link"
            aria-label="Mi cuenta"
            title="Mi cuenta"
          >
            <User color="white" className="size-7 lg:size-[34px]" />
          </button>
          <button
            className="cursor-pointer header-link"
            aria-label="Shopping cart"
            title="Shopping cart"
          >
            <ShoppingBag color="white" className="size-6 lg:size-7" />
          </button>
        </div>
      </div>
      <ul
        className={
          isMenuOpen
            ? "mx-auto grid w-full max-w-[420px] grid-cols-2 gap-x-6 gap-y-4 py-4 text-center text-[12px] uppercase lg:mx-0 lg:flex lg:max-w-none lg:justify-between lg:gap-2 lg:py-0 lg:text-left"
            : "hidden text-[12px] uppercase lg:flex lg:justify-between lg:gap-2"
        }
      >
        <li>
          <Link to="/servicios" onClick={closeMenu} className="header-link">
            Servicios
          </Link>
        </li>
        <li>
          <Link to="/terapias" onClick={closeMenu} className="header-link">
            Terapias
          </Link>
        </li>
        <li>
          <Link to="/programas" onClick={closeMenu} className="header-link">
            Programas
          </Link>
        </li>
        <li>
          <Link to="/productos" onClick={closeMenu} className="header-link">
            Productos
          </Link>
        </li>
        <li>
          <Link to="/experiencias" onClick={closeMenu} className="header-link">
            Experiencias
          </Link>
        </li>
      </ul>
    </header>
  );
}

export default Header;

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "../assets/icons/logo.svg";
import { User, ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCms } from "../context/CmsContext";

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { totalCount, openCart } = useCart();
  const { content } = useCms();

  const navItems = [
    { label: content.site.nav.servicios, to: "/servicios" },
    { label: content.site.nav.terapias, to: "/terapias" },
    { label: content.site.nav.programas, to: "/programas" },
    { label: content.site.nav.productos, to: "/productos" },
    { label: content.site.nav.experiencias, to: "/experiencias" },
  ];

  function openMenu() {
    setIsMenuOpen(true);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="flex flex-col gap-3 px-5 py-6 md:px-8 lg:px-[50px] lg:py-9">
      <div className="flex items-center justify-between">
        <div className="flex flex-1">
          {isMenuOpen ? (
            <button
              type="button"
              className="cursor-pointer lg:hidden"
              onClick={closeMenu}
              aria-label="Cerrar menú"
            >
              <X size={28} color="white" />
            </button>
          ) : (
            <button
              type="button"
              className="cursor-pointer lg:hidden"
              onClick={openMenu}
              aria-label="Abrir menú"
            >
              <Menu size={28} color="white" />
            </button>
          )}
        </div>
        <div>
          <Link to="/" onClick={closeMenu}>
            <img
              src={Logo}
              alt={content.site.brandName}
              className="mx-auto w-fit"
            />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end gap-3.5 lg:pr-[15px]">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="cursor-pointer header-link"
            aria-label="Panel de administración"
            title="Panel de administración"
          >
            <User color="white" strokeWidth={1.5} className="size-6 lg:size-7" />
          </button>
          <button
            type="button"
            onClick={openCart}
            className="relative cursor-pointer header-link"
            aria-label="Cesta de compra"
            title="Cesta de compra"
          >
            <ShoppingBag
              color="white"
              strokeWidth={1.5}
              className="size-6 lg:size-7"
            />
            {totalCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex size-4.5 items-center justify-center rounded-full bg-(--accent-green) text-[10px] font-bold text-black">
                {totalCount}
              </span>
            )}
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
        {navItems.map((item) => {
          const isActive = pathname === item.to;
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={closeMenu}
                className={`header-link ${
                  isActive ? "text-(--accent-green)" : "text-white"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </header>
  );
}

export default Header;

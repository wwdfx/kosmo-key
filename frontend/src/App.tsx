import { useEffect } from "react";
import "./App.css";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ServiciosPage from "./pages/ServiciosPage";
import TerapiasPage from "./pages/TerapiasPage";
import ProgramasPage from "./pages/ProgramasPage";
import ProductosPage from "./pages/ProductosPage";
import ExperienciasPage from "./pages/ExperienciasPage";
import AvisoLegalPage from "./pages/AvisoLegalPage";
import PoliticaDePrivacidadPage from "./pages/PoliticaDePrivacidadPage";
import TerminosYCondicionesPage from "./pages/TerminosYCondicionesPage";
import PoliticaDeCookiesPage from "./pages/PoliticaDeCookiesPage";

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/servicios" element={<ServiciosPage />} />
        <Route path="/terapias" element={<TerapiasPage />} />
        <Route path="/programas" element={<ProgramasPage />} />
        <Route path="/productos" element={<ProductosPage />} />
        <Route path="/experiencias" element={<ExperienciasPage />} />
        <Route path="/aviso-legal" element={<AvisoLegalPage />} />
        <Route
          path="/politica-de-privacidad"
          element={<PoliticaDePrivacidadPage />}
        />
        <Route
          path="/terminos-y-condiciones"
          element={<TerminosYCondicionesPage />}
        />
        <Route
          path="/politica-de-cookies"
          element={<PoliticaDeCookiesPage />}
        />
      </Routes>
      <Footer />
    </>
  );
}

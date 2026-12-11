import { useEffect } from "react";
import "./App.css";
import { MotionConfig } from "motion/react";
import { Routes, Route, useLocation } from "react-router-dom";
import { CmsProvider } from "./context/CmsContext";
import { CartProvider } from "./context/CartContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import CookieBanner from "./components/CookieBanner";
import HomePage from "./pages/HomePage";
import ServiciosPage from "./pages/ServiciosPage";
import TerapiasPage from "./pages/TerapiasPage";
import ProgramasPage from "./pages/ProgramasPage";
import ProductosPage from "./pages/ProductosPage";
import ExperienciasPage from "./pages/ExperienciasPage";
import CheckoutResultPage from "./pages/CheckoutResultPage";
import CourseLandingPage from "./pages/CourseLandingPage";
import CoursePlayerPage from "./pages/CoursePlayerPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import AvisoLegalPage from "./pages/AvisoLegalPage";
import PoliticaDePrivacidadPage from "./pages/PoliticaDePrivacidadPage";
import TerminosYCondicionesPage from "./pages/TerminosYCondicionesPage";
import PoliticaDeCookiesPage from "./pages/PoliticaDeCookiesPage";

export default function App() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");
  const isCoursePlayer =
    pathname.includes("/aprender") || pathname.includes("/leccion/");
  const hideChrome = isAdminRoute || isCoursePlayer;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <CmsProvider>
        <CartProvider>
          {!hideChrome && <Header />}
          {!isAdminRoute && <CartDrawer />}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/servicios" element={<ServiciosPage />} />
            <Route path="/terapias" element={<TerapiasPage />} />
            <Route path="/programas" element={<ProgramasPage />} />
            <Route path="/productos" element={<ProductosPage />} />
            <Route path="/experiencias" element={<ExperienciasPage />} />
            <Route path="/cursos" element={<CourseLandingPage />} />
            <Route path="/cursos/:slug" element={<CourseLandingPage />} />
            <Route
              path="/cursos/:slug/aprender"
              element={<CoursePlayerPage />}
            />
            <Route
              path="/cursos/:slug/leccion/:lessonId"
              element={<CoursePlayerPage />}
            />
            <Route path="/admin" element={<AdminPage />} />
            <Route
              path="/checkout/success"
              element={<CheckoutResultPage outcome="success" />}
            />
            <Route
              path="/checkout/cancel"
              element={<CheckoutResultPage outcome="cancel" />}
            />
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
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          {!hideChrome && <Footer />}
          {!hideChrome && <CookieBanner />}
        </CartProvider>
      </CmsProvider>
    </MotionConfig>
  );
}

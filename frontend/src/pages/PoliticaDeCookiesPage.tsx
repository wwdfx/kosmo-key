import LegalPageRenderer from "../components/LegalPageRenderer";
import { useCms } from "../context/CmsContext";

function PoliticaDeCookiesPage() {
  const { content } = useCms();
  return <LegalPageRenderer page={content.legal.politicaCookies} />;
}

export default PoliticaDeCookiesPage;

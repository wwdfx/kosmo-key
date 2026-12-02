import LegalPageRenderer from "../components/LegalPageRenderer";
import { useCms } from "../context/CmsContext";

function PoliticaDePrivacidadPage() {
  const { content } = useCms();
  return <LegalPageRenderer page={content.legal.politicaPrivacidad} />;
}

export default PoliticaDePrivacidadPage;

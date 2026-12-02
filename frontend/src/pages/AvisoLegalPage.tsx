import LegalPageRenderer from "../components/LegalPageRenderer";
import { useCms } from "../context/CmsContext";

function AvisoLegalPage() {
  const { content } = useCms();
  return <LegalPageRenderer page={content.legal.avisoLegal} />;
}

export default AvisoLegalPage;

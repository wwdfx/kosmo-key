import LegalPageRenderer from "../components/LegalPageRenderer";
import { useCms } from "../context/CmsContext";

function TerminosYCondicionesPage() {
  const { content } = useCms();
  return <LegalPageRenderer page={content.legal.terminosCondiciones} />;
}

export default TerminosYCondicionesPage;

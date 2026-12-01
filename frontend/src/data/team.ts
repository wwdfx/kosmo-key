import Ona from "../assets/images/team/OnadiStefano.jpg";
import Sylvia from "../assets/images/team/SylviaGon.jpg";
import Daniela from "../assets/images/team/DanielaRojas.jpg";
import Viktor from "../assets/images/team/ViktorIhnatiev.jpg";
import Ani from "../assets/images/team/AniBasualdo.jpg";
import Lluis from "../assets/images/team/LluisEspinosa.jpg";
import Fernando from "../assets/images/team/FernandoRespira.jpg";
import Jana from "../assets/images/team/JanaTransition.jpg";
import Delia from "../assets/images/team/DeliaSteegmann.jpg";
import Laura from "../assets/images/team/LauraKattar.png";

export const pages = {
  servicios: { label: "Servicios", to: "/servicios" },
  terapias: { label: "Terapias", to: "/terapias" },
  programas: { label: "Programas", to: "/programas" },
};

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  title: string;
  page: keyof typeof pages;
  bio?: string;
  image?: string;
};

export const team: TeamMember[] = [
  {
    id: 1,
    name: "Ona di Stefano",
    role: "Fundadora y estrategia de marca",
    title: "Ona di Stefano · Kosmokey Architecture",
    page: "servicios",
    bio: "Une la biodescodificación y el desarrollo humano con el emprendimiento consciente, acompañando a personas y profesionales en su transformación personal y el crecimiento estratégico de sus negocios.",
    image: Ona,
  },
  {
    id: 2,
    name: "Sylvia Gon",
    role: "Diseño de marca y presencia digital",
    title: "Silvia · Estrategia e identidad de marca",
    page: "servicios",
    bio: "Especialista en estrategia de marca, identidad visual y dirección creativa. Acompaña a proyectos a descubrir su esencia y convertirla en una identidad coherente, auténtica y con presencia.",
    image: Sylvia,
  },
  {
    id: 3,
    name: "Daniela Rojas",
    role: "Edición de video y creación de contenido",
    title: "Daniela · Edición y producción audiovisual",
    page: "servicios",
    bio: "Especialista en edición de vídeo y creación de contenido audiovisual. Transforma ideas y experiencias en piezas visuales que comunican, conectan y dan vida a cada proyecto.",
    image: Daniela,
  },
  {
    id: 4,
    name: "Viktor Ihnatiev",
    role: "Desarrollo web y automatización de procesos",
    title: "Viktor Ihnatiev",
    page: "servicios",
    bio: "Desarrollo web y automatización de procesos",
    image: Viktor,
  },
  {
    id: 5,
    name: "Ani Basualdo",
    role: "Terapia integral y automatización de procesos",
    title: "Ani Basualdo · Espacio ConSiente",
    page: "terapias",
    bio: "Creadora de Espacio ConSiente, especialista en medicina integrativa, yoga, mindfulness, astrología y terapias energéticas. Integra diferentes disciplinas para el autoconocimiento y el bienestar integral.",
    image: Ani,
  },
  {
    id: 6,
    name: "Lluis Espinosa",
    role: "Terapia en biodescodificación y transgeneracional",
    title: "Lluís Espinosa · Enlazador de Mundos",
    page: "programas",
    bio: "Especialista en biodescodificación, transgeneracional y medicina ancestral. Creador de Enlazador de Mundos, un espacio de autoconocimiento y exploración interior.",
    image: Lluis,
  },
  {
    id: 7,
    name: "Fernando Respira",
    role: "Instructor de breathwork y bienestar metabólico",
    title: "Fernando Martínez",
    page: "terapias",
    bio: "Instructor de breathwork, especialista en ayuno consciente, reset metabólico y bienestar integral.",
    image: Fernando,
  },
  {
    id: 8,
    name: "Jana Transition",
    role: "Facilitadora de meditación y transformación energética",
    title: "Jana Portis",
    page: "terapias",
    bio: "Creadora de frecuencias cuánticas. Especializada en experiencias de recalibración energética y conexión interna. Sus sesiones están orientadas a localizar bloqueos o a integrar procesos desde tu espacio interno.",
    image: Jana,
  },
  {
    id: 9,
    name: "Delia Steegmann",
    role: "Terapeuta de biodecodificación y transgeneracional",
    title: "Delia Steegmann",
    page: "terapias",
    bio: "Especialista en transgeneracional y memoria familiar. Acompaña procesos individuales para comprender las lealtades invisibles, los conflictos heredados y su influencia en nuestras relaciones.",
    image: Delia,
  },
  {
    id: 10,
    name: "Laura Kattar",
    role: "Especialista en yoga y en bienestar integral",
    title: "Laura Kattar",
    page: "programas",
    bio: "Instructora de yoga, especializada en ayuno consciente, bienestar integral y equilibrio cuerpo-mente.",
    image: Laura,
  },
];

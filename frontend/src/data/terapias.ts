import biodescodificacionImg from "../assets/images/terapias/biodescodificacion.jpg";
import constelacionesImg from "../assets/images/terapias/constelaciones-cuanticas.jpg";
import respiracionImg from "../assets/images/terapias/respiracion-conectada.jpg";
import meditacionImg from "../assets/images/terapias/meditacion-cuantica.jpg";

export interface KosmoTherapy {
  slug: string;
  title: string;
  description: string;
  durationLine: string;
  priceLine: string;
  priceEur: number;
  durationLabel: string;
  image: string;
  layout: "text-left" | "image-left";
  overlayClass?: string;
  titleClass: string;
  /**
   * Each therapy has its own dedicated Calendly link.
   * When set, clicking RESERVAR opens that therapy's Calendly page directly.
   */
  calendlyUrl?: string;
}

export const terapias: KosmoTherapy[] = [
  {
    slug: "biodescodificacion",
    title: "Biodescodificación",
    description:
      "Comprende tu historia personal y familiar, explora la dimensión emocional de tus síntomas y enfermedades e identifica los patrones inconscientes que condicionan tu vida.",
    durationLine: "Duración: 80 minutos.",
    priceLine: "Precio: 70 €.",
    priceEur: 70,
    durationLabel: "80 minutos",
    image: biodescodificacionImg,
    layout: "text-left",
    overlayClass: "bg-black/10",
    titleClass:
      "justify-center text-center text-[20px] md:text-[22px] lg:text-[24px]",
    calendlyUrl:
      import.meta.env.VITE_CALENDLY_BIODESCODIFICACION_URL ||
      "https://calendly.com/deliasteegmann/biodescodificacion",
  },
  {
    slug: "constelaciones-cuanticas",
    title: "Constelaciones cuánticas",
    description:
      "Haz visible lo que está detrás de tus conflictos. A través de ejercicios sistémicos, observa desde una nueva perspectiva las dinámicas familiares, las cargas emocionales y los vínculos que pueden estar condicionando tu vida, para encontrar nuevas formas de resolverlos.",
    durationLine: "Duración: 60 minutos",
    priceLine: "Precio: 77€",
    priceEur: 77,
    durationLabel: "60 minutos",
    image: constelacionesImg,
    layout: "image-left",
    overlayClass: "bg-black/30",
    titleClass:
      "justify-start text-left text-[22px] md:text-[26px] lg:text-[32px]",
    calendlyUrl:
      import.meta.env.VITE_CALENDLY_CONSTELACIONES_URL ||
      "https://calendly.com/onadistefano/constelacion",
  },
  {
    slug: "respiracion-conectada",
    title: "Respiración conectada",
    description:
      "Descubre qué sucede en tu espacio interno a través de la respiración. Explora tus emociones, libera tensiones y desarrolla una mayor conexión con tu cuerpo.",
    durationLine: "Duración: 80 minutos.",
    priceLine: "Precio: 80 €.",
    priceEur: 80,
    durationLabel: "80 minutos",
    image: respiracionImg,
    layout: "text-left",
    overlayClass: "bg-black/30",
    titleClass:
      "justify-end text-right text-[22px] md:text-[28px] lg:text-[36px]",
    calendlyUrl:
      import.meta.env.VITE_CALENDLY_RESPIRACION_URL ||
      "https://calendly.com/onadistefano/respiracion-conectada",
  },
  {
    slug: "meditacion-cuantica",
    title: "Meditación cuántica",
    description:
      "Explora tu conciencia a través del sonido, las frecuencias y la visualización. Una experiencia inmersiva para ampliar tu percepción y trascender los condicionamientos mentales.",
    durationLine: "Duración: 80 minutos.",
    priceLine: "Precio: 70 €.",
    priceEur: 70,
    durationLabel: "80 minutos",
    image: meditacionImg,
    layout: "image-left",
    titleClass:
      "justify-start text-left text-[22px] md:text-[28px] lg:text-[36px]",
    calendlyUrl:
      import.meta.env.VITE_CALENDLY_MEDITACION_URL ||
      "https://calendly.com/janatransition/60min",
  },
];

import kitSensorialImg from "../assets/images/productos/kit-sensorial.jpg";
import kitMeditationImg from "../assets/images/productos/kit-meditation.jpg";
import kitCreatorImg from "../assets/images/productos/kit-creator.jpg";
import kitAyunoImg from "../assets/images/productos/kit-ayuno.jpg";

export interface ProductIncludeItem {
  label?: string;
  text: string;
}

export interface KosmoProduct {
  id: string;
  slug: string;
  title: string;
  priceEur: number;
  priceDisplay: string;
  shippingNote: string;
  description: string;
  image: string;
  includes: ProductIncludeItem[];
}

export const productos: KosmoProduct[] = [
  {
    id: "prod-kit-sensorial",
    slug: "kit-sensorial",
    title: "KIT SENSORIAL",
    priceEur: 35,
    priceDisplay: "35€",
    shippingNote: "Envío incluido en el precio",
    description:
      "Una colección de piezas sensoriales elaboradas en bioplástico para explorar, manipular, estimular los sentidos y mejorar la concentración a través del juego y el movimiento.",
    image: kitSensorialImg,
    includes: [
      {
        label: "Estrella sonora:",
        text: "un fidget táctil y auditivo que invita a explorar sensaciones y mantener las manos en movimiento.",
      },
      {
        label: "Slug articulado:",
        text: "una figura flexible y moldeable que combina una experiencia táctil dinámica con un sonido que evoca a la naturaleza.",
      },
      {
        label: "Cubo infinito:",
        text: "movimientos repetitivos y fluidos que ayudan a canalizar la inquietud y favorecer la concentración.",
      },
      {
        label: "Tiburón ballena:",
        text: "una figura flexible con segmentos móviles que invita a explorar el movimiento y el sonido puedes usarla de llavero.",
      },
      {
        label: "Nudo infinito:",
        text: "una pieza manipulable que invita a jugar con las manos, explorar formas y liberar tensión.",
      },
    ],
  },
  {
    id: "prod-kit-meditation",
    slug: "kit-meditation",
    title: "KIT MEDITATION",
    priceEur: 95,
    priceDisplay: "95€",
    shippingNote: "Envío incluido en el precio",
    description:
      "Una selección de elementos pensados para acompañar tus momentos de meditación, facilitar la conexión contigo mismo y crear un ambiente propicio para la calma y la presencia.",
    image: kitMeditationImg,
    includes: [
      {
        text: "Auriculares con cancelación de ruido, audio inmersivo y batería de larga duración para que nada interrumpa tus sesiones de meditación.",
      },
      {
        text: "Roll on olfativo de aceite lavanda bio para calmar tu estrés.",
      },
      {
        text: "Antifaz térmico que brinda alivio natural fatiga visual y ayuda a entrar en un estado profundo de meditación.",
      },
      {
        text: "Atado de salvia con flores secas de siete colores que representan los chakras para conectar directamente con tu interior.",
      },
    ],
  },
  {
    id: "prod-kit-creator",
    slug: "kit-creator",
    title: "KIT CREATOR",
    priceEur: 115,
    priceDisplay: "115€",
    shippingNote: "Envío incluido en el precio",
    description:
      "Un conjunto de herramientas diseñadas para dar vida a tus proyectos en redes sociales, facilitar la creación de contenido y ayudarte a comunicar tus ideas con mayor calidad y profesionalidad.",
    image: kitCreatorImg,
    includes: [
      {
        text: "Antorcha led para teléfono para mejorar la iluminación de tu contenido.",
      },
      {
        text: "Pantalla monitor de selfie inalámbrica para que puedas grabar con tu cámara trasera y no perder nada.",
      },
      {
        text: "Micrófono inalámbrico compatible con iPhone y Android conexión tipo C para tener el mejor sonido.",
      },
      {
        text: "Trípode extensible y mando para teléfono para poder grabarte tanto en interior y exteriores garantizando un buen encuadre.",
      },
    ],
  },
  {
    id: "prod-kit-ayuno",
    slug: "kit-ayuno",
    title: "KIT AYUNO",
    priceEur: 65,
    priceDisplay: "65€",
    shippingNote: "Envío incluido en el precio",
    description:
      "Una selección de elementos para acompañar tu programa de ayuno, fomentar hábitos conscientes y convertir el proceso en una experiencia de cuidado y conexión contigo mismo.",
    image: kitAyunoImg,
    includes: [
      {
        text: "Cofre 6 flores (hibisco, caléndula, rosa, jazmín y saúco) con té verde para acompañar el ayuno.",
      },
      {
        text: "Botella con generador de agua de hidrógeno para un agua que mejora tu bienestar interno.",
      },
      {
        text: "Cristales de aventurina verde para deshacerte del malestar creciendo tu energía y fuerza interna.",
      },
      {
        text: "Limpiador de lengua con estuche de viaje para librar a tu boca de bacterias indeseadas y del mal aliento, aportando bienestar bucal.",
      },
    ],
  },
];

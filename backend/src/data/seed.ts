import { env } from '../config/env.js';
import {
  ExperienceItem,
  ProductItem,
  ProgramItem,
  ServiceItem,
  TeamMember,
  TherapySession,
} from '../models/catalog.types.js';

/**
 * TEAM ("La Familia Kosmo")
 * Matches all 10 team members displayed in the frontend Slider component & Figma.
 */
export const KOSMO_TEAM: TeamMember[] = [
  {
    id: 'team-ona',
    slug: 'ona-di-stefano',
    name: 'Ona di Stefano',
    role: 'Fundadora y estrategia de marca',
    bio: 'Fundadora de Kosmo Key. Especialista en arquitectura de marca, visión estratégica y dirección de negocios conscientes.',
    specialties: ['Kosmo Architecture', 'Estrategia de Marca', 'Consultoría Personalizada'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/ona-di-stefano`,
  },
  {
    id: 'team-sylvia',
    slug: 'sylvia-gon',
    name: 'Sylvia Gon',
    role: 'Diseño de marca y presencia digital',
    bio: 'Directora creativa y diseñadora de experiencias sensoriales y digitales para marcas con propósito.',
    specialties: ['Identidad Visual', 'Presencia Digital', 'Kit Sensorial'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/sylvia-gon`,
  },
  {
    id: 'team-daniela',
    slug: 'daniela-rojas',
    name: 'Daniela Rojas',
    role: 'Edición de video y creación de contenido',
    bio: 'Narradora visual especializada en producción audiovisual y contenido estratégico para redes sociales.',
    specialties: ['Estrategia Redes Sociales', 'Producción Audiovisual'],
  },
  {
    id: 'team-viktor',
    slug: 'viktor-ihnatiev',
    name: 'Viktor Ihnatiev',
    role: 'Desarrollo web y automatización de procesos',
    bio: 'Arquitecto de software y especialista en digitalización de negocios, plataformas e-commerce, CRMs y automatizaciones.',
    specialties: ['Digitalización de Negocio', 'E-Commerce', 'CRM & Automatización'],
  },
  {
    id: 'team-ani',
    slug: 'ani-basualdo',
    name: 'Ani Basualdo',
    role: 'Terapia integral y automatización de procesos',
    bio: 'Terapeuta integral que une el acompañamiento humano con la organización y fluidez de sistemas.',
    specialties: ['Terapia Integral', 'Acompañamiento Holístico', 'The Source'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/ani-basualdo`,
  },
  {
    id: 'team-lluis',
    slug: 'lluis-espinosa',
    name: 'Lluís Espinosa',
    role: 'Terapia en biodescodificación y transgeneracional',
    bio: 'Especialista en Biodescodificación y análisis transgeneracional. Director del Programa ORIGEN en Kosmo Key.',
    specialties: ['Biodescodificación', 'Transgeneracional', 'Programa ORIGEN'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/lluis-espinosa`,
  },
  {
    id: 'team-fernando',
    slug: 'fernando-respira',
    name: 'Fernando Respira',
    role: 'Instructor de breathwork y bienestar metabólico',
    bio: 'Facilitador de Respiración Conectada y protocolos de regulación fisiológica y salud metabólica.',
    specialties: ['Respiración Conectada', 'Breathwork', 'Inner Space'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/fernando-respira`,
  },
  {
    id: 'team-jana',
    slug: 'jana-transition',
    name: 'Jana Transition',
    role: 'Facilitadora de meditación y transformación energética',
    bio: 'Guía de Meditación Cuántica y procesos de transformación energética e integración interior.',
    specialties: ['Meditación Cuántica', 'Transformación Energética', 'The Sanctuary'],
    calendlyUrl: env.CALENDLY_MEDITACION_URL,
  },
  {
    id: 'team-delia',
    slug: 'delia-steegmann',
    name: 'Delia Steegmann',
    role: 'Terapeuta de biodescodificación y transgeneracional',
    bio: 'Especialista en transgeneracional y memoria familiar. Acompaña procesos individuales para comprender las lealtades invisibles, los conflictos heredados y su influencia en nuestras relaciones.',
    specialties: ['Biodescodificación', 'Transgeneracional', 'Memoria Familiar'],
    calendlyUrl: env.CALENDLY_BIODESCODIFICACION_URL,
  },
  {
    id: 'team-laura',
    slug: 'laura-kattar',
    name: 'Laura Kattar',
    role: 'Guía de ayuno consciente y procesos depurativos',
    bio: 'Acompaño procesos de depuración y transformación personal a través del ayuno consciente, el movimiento y el cuidado integral del cuerpo, facilitando experiencias para reconectar con el bienestar, la claridad y la vitalidad.',
    specialties: ['Ayuno Consciente', 'Procesos Depurativos', 'Metamorfosis'],
    calendlyUrl: `${env.CALENDLY_BASE_URL}/laura-kattar`,
  },
];

/**
 * 1. SERVICIOS (/api/servicios)
 * Aligns 1:1 with the 4 sections on ServiciosPage.tsx
 */
export const KOSMO_SERVICES: ServiceItem[] = [
  {
    id: 'srv-kosmo-architecture',
    slug: 'kosmo-architecture',
    title: 'KOSMO ARCHITECTURE',
    category: 'STRATEGY',
    shortDescription:
      'Estrategia de marca para dejar de tomar decisiones a ciegas y empieces a construir tu negocio con dirección.',
    fullDescription:
      'Construimos la arquitectura estratégica de tu marca y de tu ecosistema de clientes. Definimos posicionamiento, propuesta de valor, recorrido del cliente y modelo de negocio para que cada decisión tenga propósito y retorno.',
    deliverables: [
      'Auditoría profunda de modelo de negocio y posicionamiento',
      'Arquitectura de cliente ideal (Customer Architecture Strategy)',
      'Manual de identidad verbal, narrativa y dirección estratégica',
      'Hoja de ruta de implementación a 90 días',
    ],
    leadFacilitators: ['Ona di Stefano', 'Sylvia Gon'],
    actionType: 'CALENDLY',
    calendlyUrl: env.CALENDLY_CONSULTING_URL,
    ctaText: 'Exploremos tu proyecto',
  },
  {
    id: 'srv-digitalizacion-negocio',
    slug: 'digitalizacion-de-negocio',
    title: 'DIGITALIZACIÓN DE NEGOCIO',
    category: 'DIGITALIZATION',
    shortDescription:
      'Transformamos tu negocio en una experiencia digital. Diseñamos tu web, desarrollamos tu presencia en redes sociales y conectamos tus canales digitales para que tu marca gane visibilidad, llegue a nuevas audiencias y crezca en el entorno online.',
    fullDescription:
      'Desarrollo integral de tu infraestructura digital: diseño y programación web a medida, tiendas e-commerce con pasarelas de pago (Stripe), implementación de CRMs, embudos de captación y automatización de procesos operativos.',
    deliverables: [
      'Diseño y desarrollo de sitio web o plataforma E-Commerce a medida',
      'Implementación e integración de CRM y gestión de clientes',
      'Automatización de reservas (Calendly), pagos (Stripe) y flujos de email',
      'Optimización técnica, rendimiento y analítica digital',
    ],
    leadFacilitators: ['Viktor Ihnatiev', 'Sylvia Gon', 'Ani Basualdo'],
    actionType: 'CALENDLY',
    calendlyUrl: env.CALENDLY_CONSULTING_URL,
    ctaText: 'Impulsa tu negocio',
  },
  {
    id: 'srv-estrategia-redes-sociales',
    slug: 'estrategia-redes-sociales',
    title: 'ESTRATEGIA REDES SOCIALES',
    category: 'SMM',
    shortDescription:
      'Diseñamos una estrategia de comunicación para que tus redes sociales trabajen a favor de tu negocio. Definimos tu mensaje, contenido y dirección creativa para conectar con tu audiencia, fortalecer tu marca y transformar tu presencia digital en oportunidades de crecimiento.',
    fullDescription:
      'Estrategia Social Media Marketing (SMM) orientada a conversión y comunidad. Creamos pilares de contenido, guiones, dirección de arte y edición de vídeo profesional para posicionar tu voz de forma auténtica.',
    deliverables: [
      'Estrategia editorial y pilares de comunicación mensuales',
      'Dirección creativa, guionización y edición de video (Reels / Shorts)',
      'Optimización de perfiles y embudo orgánico de conversión',
      'Informe mensual de métricas, alcance y crecimiento de comunidad',
    ],
    leadFacilitators: ['Ona di Stefano', 'Daniela Rojas', 'Sylvia Gon'],
    actionType: 'CALENDLY',
    calendlyUrl: env.CALENDLY_CONSULTING_URL,
    ctaText: 'Demos voz a tu marca',
  },
  {
    id: 'srv-consultoria-personalizada',
    slug: 'consultoria-personalizada',
    title: 'CONSULTORÍA PERSONALIZADA',
    category: 'CONSULTING',
    shortDescription:
      'Sesiones individuales de asesoramiento para resolver dudas, explorar oportunidades y encontrar soluciones a los retos de tu negocio. Claridad, orientación y acciones concretas para avanzar con confianza.',
    fullDescription:
      'Sesión intensiva 1:1 reservada directamente a través de Calendly para desbloquear cuellos de botella estratégicos, digitales o comunicacionales de tu proyecto con el equipo experto de Kosmo Key.',
    deliverables: [
      'Sesión 1:1 en directo de 80 minutos por videollamada',
      'Diagnóstico accionable sobre tu reto principal de negocio',
      'Grabación de la sesión y resumen con próximos pasos concretos',
      'Reserva inmediata de fecha y hora vía Calendly',
    ],
    leadFacilitators: ['Ona di Stefano', 'Viktor Ihnatiev'],
    actionType: 'CALENDLY',
    calendlyUrl: env.CALENDLY_CONSULTING_URL,
    priceEur: 75,
    priceDisplay: '75 € (80 minutos)',
    ctaText: 'Agenda tu consultoría',
  },
];

/**
 * 2. TERAPIAS (/api/terapias)
 * Matches the 4 sections on TerapiasPage.tsx
 */
export const KOSMO_THERAPIES: TherapySession[] = [
  {
    id: 'ter-biodescodificacion',
    slug: 'biodescodificacion',
    title: 'BIODESCODIFICACIÓN',
    subtitle: 'Terapia en biodescodificación y análisis transgeneracional',
    shortDescription:
      'Comprende tu historia personal y familiar, explora la dimensión emocional de tus síntomas y enfermedades e identifica los patrones inconscientes que condicionan tu vida.',
    fullDescription:
      'Acompañamiento terapéutico individual con Delia Steegmann para identificar las memorias emocionales y programas transgeneracionales que condicionan tu bienestar actual, integrando recursos prácticos de toma de conciencia y liberación.',
    facilitatorName: 'Delia Steegmann',
    facilitatorSlug: 'delia-steegmann',
    durationMinutes: 80,
    format: 'Online',
    priceEur: 70,
    priceCents: 7000,
    currency: 'EUR',
    calendlyUrl: env.CALENDLY_BIODESCODIFICACION_URL,
    calendlyEventSlug: 'biodescodificacion',
    benefits: [
      'Identificación de patrones inconscientes y lealtades familiares',
      'Comprensión del sentido biológico y emocional de bloqueos recurrentes',
      'Herramientas personalizadas de integración para tu vida diaria',
    ],
    ctaText: 'RESERVAR',
  },
  {
    id: 'ter-constelaciones',
    slug: 'constelaciones-cuanticas',
    title: 'CONSTELACIONES CUÁNTICAS',
    subtitle: 'Constelaciones familiares y mirada sistémica',
    shortDescription:
      'Haz visible lo que está detrás de tus conflictos. A través de ejercicios sistémicos, observa desde una nueva perspectiva las dinámicas familiares, las cargas emocionales y los vínculos que pueden estar condicionando tu vida, para encontrar nuevas formas de resolverlos.',
    fullDescription:
      'Sesiones individuales de configuración sistémica donde hacemos visible las dinámicas ocultas de tu árbol familiar o proyecto, restaurando el orden y liberando cargas que no te corresponden.',
    facilitatorName: 'Lluís Espinosa',
    facilitatorSlug: 'lluis-espinosa',
    durationMinutes: 60,
    format: 'Online',
    priceEur: 77,
    priceCents: 7700,
    currency: 'EUR',
    calendlyUrl: env.CALENDLY_CONSTELACIONES_URL,
    calendlyEventSlug: 'constelaciones-cuanticas',
    benefits: [
      'Resolución de conflictos vinculares de pareja, familia o trabajo',
      'Liberación de cargas sistémicas heredadas',
      'Reconexión con tu fuerza y claridad para avanzar',
    ],
    ctaText: 'RESERVAR',
  },
  {
    id: 'ter-respiracion-conectada',
    slug: 'respiracion-conectada',
    title: 'RESPIRACIÓN CONECTADA',
    subtitle: 'Breathwork consciente y regulación del sistema nervioso',
    shortDescription:
      'Descubre qué sucede en tu espacio interno a través de la respiración. Explora tus emociones, libera tensiones y desarrolla una mayor conexión con tu cuerpo.',
    fullDescription:
      'Sesiones guiadas de Breathwork y Respiración Conectada con Fernando Respira para desbloquear el diafragma, reducir el estrés crónico, mejorar la flexibilidad metabólica y alcanzar estados profundos de claridad mental.',
    facilitatorName: 'Fernando Respira',
    facilitatorSlug: 'fernando-respira',
    durationMinutes: 80,
    format: 'Online',
    priceEur: 80,
    priceCents: 8000,
    currency: 'EUR',
    calendlyUrl: env.CALENDLY_RESPIRACION_URL,
    calendlyEventSlug: 'respiracion-conectada',
    benefits: [
      'Descarga profunda de estrés físico y emocional acumulado',
      'Optimización de la capacidad respiratoria y energía vital',
      'Protocolo práctico de respiración para aplicar en casa',
    ],
    ctaText: 'RESERVAR',
  },
  {
    id: 'ter-meditacion-cuantica',
    slug: 'meditacion-cuantica',
    title: 'MEDITACIÓN CUÁNTICA',
    subtitle: 'Transformación energética y coherencia interior',
    shortDescription:
      'Explora tu conciencia a través del sonido, las frecuencias y la visualización. Una experiencia inmersiva para ampliar tu percepción y trascender los condicionamientos mentales.',
    fullDescription:
      'Sesión individual guiada por Jana Transition que combina meditación profunda, visualización cuántica y armonización energética para disolver resistencias internas y elevar tu estado de coherencia.',
    facilitatorName: 'Jana Transition',
    facilitatorSlug: 'jana-transition',
    durationMinutes: 80,
    format: 'Online',
    priceEur: 70,
    priceCents: 7000,
    currency: 'EUR',
    calendlyUrl: env.CALENDLY_MEDITACION_URL,
    calendlyEventSlug: '60min',
    benefits: [
      'Calma mental profunda y reducción de ruido interior',
      'Reprogramación de enfoque e intención consciente',
      'Audio de meditación personalizada para práctica continua',
    ],
    ctaText: 'RESERVAR',
  },
];

/**
 * 3. PROGRAMAS (/api/programas)
 * Matches all 5 official programs on ProgramasPage.tsx & Figma (2002:4).
 */
export const KOSMO_PROGRAMS: ProgramItem[] = [
  {
    id: 'prog-the-source',
    slug: 'the-source',
    title: 'THE SOURCE',
    subtitle: 'CON ONA DI STEFANO, SYLVIA GON Y ANI BASUALDO',
    instructorName: 'Ona di Stefano, Sylvia Gon y Ani Basualdo',
    instructorSlug: 'ona-di-stefano',
    summary:
      'Una experiencia de 30 días que integra el desarrollo personal con el crecimiento profesional.',
    description:
      'Comprende quién eres como creador de tu proyecto, identifica los bloqueos que condicionan tu relación con el dinero, la visibilidad y las ventas, y obtén herramientas concretas para desarrollar tu marca e impulsar tu negocio.',
    includes: [
      'Archivo base: Identificar la fase de salud, las necesidades y los objetivos de tu proyecto',
      'Herencia invisible: Desmontando los patrones inconscientes y familiares que pueden estar limitando tu crecimiento profesional',
      'Arquitectura verbal: Deshacer los bloqueos internos que interfieren en tu manera de comunicarte',
      'Presencia memorable: Definir la presencia digital y el universo visual de tu marca alineada con el propósito de tu negocio',
      'El puente de valor: Estrategias concretas de digitalización y ventas conscientes',
      'Alquimia y expansión: Cierre e integración para sostener los cambios y avanzar con claridad en tu proyecto',
      'Contenido extra: Recursos y herramientas de trabajo, grabaciones de las sesiones, networking entre participantes',
    ],
    format: 'Online, grupo reducido (30 días, 6 sesiones)',
    priceEur: 197,
    priceCents: 19700,
    currency: 'EUR',
    paymentType: 'one_time',
    priceDisplay: '197€',
    guaranteeDays: 7,
    guaranteeText: 'Garantía: 7 días.',
    ctaText: 'RESERVAR',
    featured: true,
    status: 'OPEN',
  },
  {
    id: 'prog-origen',
    slug: 'programa-origen',
    title: 'ORIGEN',
    subtitle: 'CON LLUÍS ESPINOSA',
    instructorName: 'Lluís Espinosa',
    instructorSlug: 'lluis-espinosa',
    summary:
      'Comprende tu historia personal y familiar, explora la dimensión emocional de tus síntomas y enfermedades e identifica los patrones inconscientes que condicionan tu vida.',
    description:
      'Adquiere herramientas para aplicar este conocimiento tanto en el ámbito personal como profesional.',
    includes: [
      '8 encuentros online con el mentor',
      'Formación teórica completa',
      'Sesiones de resolución de preguntas',
      'Prácticas entre compañeros',
      'Sesiones terapéuticas reales grabadas',
      'Ejercicios individuales en grupo',
      'E-books y material didáctico',
      'Acompañamiento durante los 6 meses, acceso a la plataforma durante 3 años',
      'Diploma acreditativo',
    ],
    format: 'Online, grupo reducido (6 meses)',
    priceEur: 799,
    priceCents: 79900,
    currency: 'EUR',
    paymentType: 'one_time',
    priceDisplay: '799 €',
    guaranteeDays: 7,
    guaranteeText: 'Garantía: 7 días.',
    ctaText: 'RESERVAR',
    featured: true,
    status: 'OPEN',
  },
  {
    id: 'prog-the-sanctuary',
    slug: 'the-sanctuary',
    title: 'THE SANCTUARY',
    subtitle: 'CON JANA TRANSITION',
    instructorName: 'Jana Transition',
    instructorSlug: 'jana-transition',
    summary:
      'Una experiencia inmersiva de meditación consciente a través del sonido, las frecuencias y la visualización.',
    description:
      'Un viaje hacia tu espacio interno, amplía tu percepción y reconecta con la totalidad de lo que eres.',
    includes: [
      'Acceso a la membresía: 21 días de experiencia guiada',
      'Meditaciones con sonido inmersivo: Frecuencias sonoras y visualizaciones conscientes',
      'Chat de apoyo',
      'Acceso en cualquier momento: Avanza libremente el contenido',
    ],
    format: 'Online (21 días)',
    priceEur: 340,
    priceCents: 34000,
    currency: 'EUR',
    paymentType: 'one_time',
    priceDisplay: '340 €',
    guaranteeDays: 7,
    guaranteeText: 'Garantía: 7 días.',
    ctaText: 'COMPRAR',
    featured: false,
    status: 'OPEN',
  },
  {
    id: 'prog-metamorfosis',
    slug: 'metamorfosis',
    title: 'METAMORFOSIS',
    subtitle: 'CON LAURA KATTAR',
    instructorName: 'Laura Kattar',
    instructorSlug: 'laura-kattar',
    summary:
      'Una experiencia de transformación física y emocional a través del ayuno consciente, la respiración y el movimiento.',
    description:
      'Comprende tu relación con la alimentación, conecta con tu cuerpo y adquiere herramientas para transformar tus hábitos y cuidar tu bienestar.',
    includes: [
      '7 días de ayuno líquido guiado: 7 plantillas con menús pre y post ayuno',
      '7 vídeos de movimiento consciente',
      'Guía de alimentación líquida: plantas e infusiones',
      'Workbook y diario de integración',
      'Acompañamiento diario: Grupo privado de WhatsApp',
      'Recetas: Cristales de Agua y Bebida Isotónica',
    ],
    format: 'Online (7 días)',
    priceEur: 180,
    priceCents: 18000,
    currency: 'EUR',
    paymentType: 'one_time',
    priceDisplay: '180 €',
    guaranteeDays: 7,
    guaranteeText: 'Garantía: 7 días.',
    ctaText: 'RESERVAR',
    featured: false,
    status: 'OPEN',
  },
  {
    id: 'prog-inner-space',
    slug: 'inner-space',
    title: 'INNER SPACE',
    subtitle: 'CON FERNANDO RESPIRA',
    instructorName: 'Fernando Respira',
    instructorSlug: 'fernando-respira',
    summary:
      'Un programa que integra la biodescodificación emocional y la respiración consciente para explorar tu espacio interno.',
    description:
      'Comprende los conflictos o patrones que se expresan en tu vida, conectar el origen, tu vitalidad y abrir nuevas comprensiones de ti.',
    includes: [
      '1 sesión individual de biodescodificación al inicio',
      '2 sesiones grupales de respiración consciente',
      '1 sesión individual de biodescodificación al finalizar el proceso',
      'Herramientas para integrar lo experimentado en tu vida cotidiana',
    ],
    format: 'Online (4 sesiones)',
    priceEur: 370,
    priceCents: 37000,
    currency: 'EUR',
    paymentType: 'one_time',
    priceDisplay: '370 €',
    guaranteeDays: 7,
    guaranteeText: 'Garantía: 7 días.',
    ctaText: 'RESERVAR',
    featured: false,
    status: 'OPEN',
  },
];

/**
 * 4. PRODUCTOS (/api/productos)
 * Matches all 4 official physical wellness & creator kits from Figma & PDF modals.
 */
export const KOSMO_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-kit-sensorial',
    slug: 'kit-sensorial',
    title: 'KIT SENSORIAL',
    subtitle: 'Envío incluido en el precio',
    description:
      'Una colección de piezas sensoriales elaboradas en bioplástico para explorar, manipular, estimular los sentidos y mejorar la concentración a través del juego y el movimiento.',
    productType: 'physical',
    priceEur: 35,
    priceCents: 3500,
    currency: 'EUR',
    priceDisplay: '35€',
    inStock: true,
    stockCount: 30,
    requiresShipping: true,
    status: 'AVAILABLE',
    creatorName: 'Sylvia Gon',
    highlights: [
      'Estrella sonora: un fidget táctil y auditivo que invita a explorar sensaciones y mantener las manos en movimiento.',
      'Slug articulado: una figura flexible y moldeable que combina una experiencia táctil dinámica con un sonido que evoca a la naturaleza.',
      'Cubo infinito: movimientos repetitivos y fluidos que ayudan a canalizar la inquietud y favorecer la concentración.',
      'Tiburón ballena: una figura flexible con segmentos móviles que invita a explorar el movimiento y el sonido puedes usarla de llavero.',
      'Nudo infinito: una pieza manipulable que invita a jugar con las manos, explorar formas y liberar tensión.',
    ],
  },
  {
    id: 'prod-kit-meditation',
    slug: 'kit-meditation',
    title: 'KIT MEDITATION',
    subtitle: 'Envío incluido en el precio',
    description:
      'Una selección de elementos pensados para acompañar tus momentos de meditación, facilitar la conexión contigo mismo y crear un ambiente propicio para la calma y la presencia.',
    productType: 'physical',
    priceEur: 95,
    priceCents: 9500,
    currency: 'EUR',
    priceDisplay: '95€',
    inStock: true,
    stockCount: 25,
    requiresShipping: true,
    status: 'AVAILABLE',
    creatorName: 'Jana Transition',
    highlights: [
      'Auriculares con cancelación de ruido, audio inmersivo y batería de larga duración para que nada interrumpa tus sesiones de meditación.',
      'Roll on olfativo de aceite lavanda bio para calmar tu estrés.',
      'Antifaz térmico que brinda alivio natural fatiga visual y ayuda a entrar en un estado profundo de meditación.',
      'Atado de salvia con flores secas de siete colores que representan los chakras para conectar directamente con tu interior.',
    ],
  },
  {
    id: 'prod-kit-creator',
    slug: 'kit-creator',
    title: 'KIT CREATOR',
    subtitle: 'Envío incluido en el precio',
    description:
      'Un conjunto de herramientas diseñadas para dar vida a tus proyectos en redes sociales, facilitar la creación de contenido y ayudarte a comunicar tus ideas con mayor calidad y profesionalidad.',
    productType: 'physical',
    priceEur: 115,
    priceCents: 11500,
    currency: 'EUR',
    priceDisplay: '115€',
    inStock: true,
    stockCount: 20,
    requiresShipping: true,
    status: 'AVAILABLE',
    creatorName: 'Daniela Rojas & Ona di Stefano',
    highlights: [
      'Antorcha led para teléfono para mejorar la iluminación de tu contenido.',
      'Pantalla monitor de selfie inalámbrica para que puedas grabar con tu cámara trasera y no perder nada.',
      'Micrófono inalámbrico compatible con iPhone y Android conexión tipo C para tener el mejor sonido.',
      'Trípode extensible y mando para teléfono para poder grabarte tanto en interior y exteriores garantizando un buen encuadre.',
    ],
  },
  {
    id: 'prod-kit-ayuno',
    slug: 'kit-ayuno',
    title: 'KIT AYUNO',
    subtitle: 'Envío incluido en el precio',
    description:
      'Una selección de elementos para acompañar tu programa de ayuno, fomentar hábitos conscientes y convertir el proceso en una experiencia de cuidado y conexión contigo mismo.',
    productType: 'physical',
    priceEur: 65,
    priceCents: 6500,
    currency: 'EUR',
    priceDisplay: '65€',
    inStock: true,
    stockCount: 25,
    requiresShipping: true,
    status: 'AVAILABLE',
    creatorName: 'Laura Kattar',
    highlights: [
      'Cofre 6 flores (hibisco, caléndula, rosa, jazmín y saúco) con té verde para acompañar el ayuno.',
      'Botella con generador de agua de hidrógeno para un agua que mejora tu bienestar interno.',
      'Cristales de aventurina verde para deshacerte del malestar creciendo tu energía y fuerza interna.',
      'Limpiador de lengua con estuche de viaje para librar a tu boca de bacterias indeseadas y del mal aliento, aportando bienestar bucal.',
    ],
  },
];

/**
 * 5. EXPERIENCIAS (/api/experiencias)
 * Currently TBD — captures priority waitlist signups.
 */
export const KOSMO_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-retiro-the-source',
    slug: 'inmersion-presencial-the-source',
    title: 'INMERSIÓN PRESENCIAL: THE SOURCE',
    subtitle: 'Encuentro vivencial de naturaleza, respiración, biodescodificación y comunidad',
    description:
      'Próximamente anunciaremos las fechas y localización de nuestra primera experiencia inmersiva presencial con la familia Kosmo Key. Únete a la lista prioritaria para recibir la invitación antes de la apertura pública.',
    location: 'Por confirmar (TBD)',
    dateDisplay: 'Próximamente (TBD)',
    status: 'TBD',
    ctaText: 'Avisadme',
  },
];

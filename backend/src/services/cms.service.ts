import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import type { CmsContent, SubmissionRecords } from '../models/cms.types.js';
import type { OrderRecord } from '../models/catalog.types.js';

const CMS_FILE = path.join(env.DATA_DIR, 'cms-content.json');
const SUBMISSIONS_FILE = path.join(env.DATA_DIR, 'submissions.json');
const ORDERS_FILE = path.join(env.DATA_DIR, 'orders.json');
export const UPLOADS_DIR = path.join(env.DATA_DIR, 'uploads');

function ensureStorageDirs(): void {
  fs.mkdirSync(env.DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureStorageDirs();
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function getDefaultCmsContent(): CmsContent {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    site: {
      brandName: 'Kosmo Key',
      nav: {
        servicios: 'Servicios',
        terapias: 'Terapias',
        programas: 'Programas',
        productos: 'Productos',
        experiencias: 'Experiencias',
      },
      footer: {
        contactHeading: 'Contacto',
        whatsappLabel: 'WhatsApp',
        whatsappUrl: 'https://wa.me/+34640205150',
        email: 'info@kosmokey.es',
        followHeading: 'Síguenos',
        instagramLabel: 'Instagram',
        instagramUrl: 'https://www.instagram.com/kosmokey.collective',
        legalNoticeLabel: 'Aviso legal',
        privacyLabel: 'Política de privacidad',
        termsLabel: 'Términos y condiciones',
        cookiesLabel: 'Política de Cookies',
        creditsLabel: 'Site by SYLVIAGON',
        creditsUrl: 'https://sylviagon.com/',
      },
    },
    home: {
      heroBgImage: '',
      myceliumBgImage: '',
      heroTitleLine1: 'The',
      heroTitleLine2: 'Source',
      heroSubtitle: 'Vuelve al lugar donde todo comienza',
      heroCtaLabel: 'Conoce el programa',
      heroCtaLink: '/programas',
      manifestoHeading: 'Kosmokey',
      manifestoSubtitle: 'Un ecosistema de desarrollo humano',
      manifestoBody:
        'Que reúne profesionales, experiencias, conocimientos, productos y espacios para ampliar nuestra forma de comprender y vivir la vida',
      teamHeading: 'Conoce a la familia Kosmo',
      teamLinkLabel: 'Descubre todos los servicios >',
      teamLinkTo: '/servicios',
      reviewsHeading: 'Qué dicen de nosotras',
      reviewsBgImage: '',
      testimonials: [
        {
          id: 'rev-1',
          quote:
            '‘’Tenía el centro lleno, pero no conseguía llegar a fin de mes. Ona y su equipo me ayudaron a cambiar mi forma de entender el valor de mi trabajo y lo que cobraba por él’’.',
          author: 'M. S. — Kosmo Architecture',
          indent: false,
        },
        {
          id: 'rev-2',
          quote:
            '‘’Pensaba que mi problema era la estrategia. Ona y el equipo Kosmo me ayudaron a identificar lo que realmente me frenaba y a empezar a crecer sin sacrificar mi calidad de vida’’.',
          author: 'N. R. — Kosmo Architecture',
          indent: false,
        },
        {
          id: 'rev-3',
          quote:
            '‘’Sabía lo que amaba de mi trabajo, pero no sabía transmitirlo. Sylvia y Ona me ayudaron a encontrar esa claridad y a comunicar desde lo que realmente soy y siento’’.',
          author: 'L. C. — Identidad de marca',
          indent: true,
        },
        {
          id: 'rev-4',
          quote:
            '‘’En una sola sesión entendí qué estaba pasando en mi negocio y en mi manera de actuar. Salí con una claridad increíble para pasar a la acción’’.',
          author: 'M. S. — Consultoría de marca',
          indent: true,
        },
      ],
      newsletterHeading: 'No te pierdas nada',
      newsletterSubtitle:
        'Únete a nuestra newsletter para no perderte ninguna novedad',
      newsletterPlaceholder: 'TU EMAIL',
      newsletterCtaLabel: 'Suscribirme',
    },
    team: [
      {
        id: 'team-1',
        name: 'Ona di Stefano',
        role: 'Fundadora y estrategia de marca',
        title: 'Ona di Stefano · Kosmokey Architecture',
        page: 'servicios',
        bio: 'Une la biodescodificación y el desarrollo humano con el emprendimiento consciente, acompañando a personas y profesionales en su transformación personal y el crecimiento estratégico de sus negocios.',
        image: '',
        defaultImageKey: 'team-ona',
      },
      {
        id: 'team-2',
        name: 'Sylvia Gon',
        role: 'Diseño de marca y presencia digital',
        title: 'Silvia · Estrategia e identidad de marca',
        page: 'servicios',
        bio: 'Especialista en estrategia de marca, identidad visual y dirección creativa. Acompaña a proyectos a descubrir su esencia y convertirla en una identidad coherente, auténtica y con presencia.',
        image: '',
        defaultImageKey: 'team-sylvia',
      },
      {
        id: 'team-3',
        name: 'Daniela Rojas',
        role: 'Edición de video y creación de contenido',
        title: 'Daniela · Edición y producción audiovisual',
        page: 'servicios',
        bio: 'Especialista en edición de vídeo y creación de contenido audiovisual. Transforma ideas y experiencias en piezas visuales que comunican, conectan y dan vida a cada proyecto.',
        image: '',
        defaultImageKey: 'team-daniela',
      },
      {
        id: 'team-4',
        name: 'Viktor Ihnatiev',
        role: 'Desarrollo web y automatización de procesos',
        title: 'Viktor Ihnatiev',
        page: 'servicios',
        bio: 'Desarrollo web y automatización de procesos',
        image: '',
        defaultImageKey: 'team-viktor',
      },
      {
        id: 'team-5',
        name: 'Ani Basualdo',
        role: 'Terapia integral y automatización de procesos',
        title: 'Ani Basualdo · Espacio ConSiente',
        page: 'terapias',
        bio: 'Creadora de Espacio ConSiente, especialista en medicina integrativa, yoga, mindfulness, astrología y terapias energéticas. Integra diferentes disciplinas para el autoconocimiento y el bienestar integral.',
        image: '',
        defaultImageKey: 'team-ani',
      },
      {
        id: 'team-6',
        name: 'Lluis Espinosa',
        role: 'Terapia en biodescodificación y transgeneracional',
        title: 'Lluís Espinosa · Enlazador de Mundos',
        page: 'programas',
        bio: 'Especialista en biodescodificación, transgeneracional y medicina ancestral. Creador de Enlazador de Mundos, un espacio de autoconocimiento y exploración interior.',
        image: '',
        defaultImageKey: 'team-lluis',
      },
      {
        id: 'team-7',
        name: 'Fernando Respira',
        role: 'Instructor de breathwork y bienestar metabólico',
        title: 'Fernando Martínez',
        page: 'terapias',
        bio: 'Instructor de breathwork, especialista en ayuno consciente, reset metabólico y bienestar integral.',
        image: '',
        defaultImageKey: 'team-fernando',
      },
      {
        id: 'team-8',
        name: 'Jana Transition',
        role: 'Facilitadora de meditación y transformación energética',
        title: 'Jana Portis',
        page: 'terapias',
        bio: 'Creadora de frecuencias cuánticas. Especializada en experiencias de recalibración energética y conexión interna. Sus sesiones están orientadas a localizar bloqueos o a integrar procesos desde tu espacio interno.',
        image: '',
        defaultImageKey: 'team-jana',
      },
      {
        id: 'team-9',
        name: 'Delia Steegmann',
        role: 'Terapeuta de biodecodificación y transgeneracional',
        title: 'Delia Steegmann',
        page: 'terapias',
        bio: 'Especialista en transgeneracional y memoria familiar. Acompaña procesos individuales para comprender las lealtades invisibles, los conflictos heredados y su influencia en nuestras relaciones.',
        image: '',
        defaultImageKey: 'team-delia',
      },
      {
        id: 'team-10',
        name: 'Laura Kattar',
        role: 'Especialista en yoga y en bienestar integral',
        title: 'Laura Kattar',
        page: 'programas',
        bio: 'Instructora de yoga, especializada en ayuno consciente, bienestar integral y equilibrio cuerpo-mente.',
        image: '',
        defaultImageKey: 'team-laura',
      },
    ],
    servicios: {
      backgroundImage: '',
      items: [
        {
          id: 'srv-kosmo-architecture',
          slug: 'kosmo-architecture',
          title: 'Kosmo architecture',
          subtitle: 'Estrategia y arquitectura de marca',
          description:
            'Estrategia de marca para dejar de tomar decisiones a ciegas y empieces a construir tu negocio con dirección. Define tu esencia, encuentra tu posicionamiento y descubre qué hace única tu propuesta para construir una marca coherente, con propósito y una visión clara de hacia dónde quieres llegar.',
          ctaLabel: 'Exploremos tu proyecto',
          calendlyUrl: env.CALENDLY_CONSULTING_URL,
          image: '',
          defaultImageKey: 'bg-mycelium',
          layout: 'text-left',
        },
        {
          id: 'srv-digitalizacion-negocio',
          slug: 'digitalizacion-de-negocio',
          title: 'Digitalización de negocio',
          subtitle: 'Web, e-commerce, canales digitales y automatización',
          description:
            'Transformamos tu negocio en una experiencia digital. Diseñamos tu web, conectamos tus canales digitales y redes sociales para que tu marca gane presencia. Cada proyecto es diferente. Por eso, definimos el presupuesto tras una llamada de diagnóstico y entender qué necesitas',
          ctaLabel: 'Impulsa tu negocio',
          calendlyUrl: env.CALENDLY_CONSULTING_URL,
          image: '',
          defaultImageKey: 'srv-sprout',
          layout: 'image-left',
        },
        {
          id: 'srv-estrategia-redes-sociales',
          slug: 'estrategia-redes-sociales',
          title: 'Estrategia redes sociales',
          subtitle: 'Comunicación, contenido y dirección creativa',
          description:
            'Diseñamos una estrategia de comunicación para que tus redes sociales trabajen a favor de tu negocio. Definimos tu mensaje, contenido y dirección creativa para fortalecer tu marca y transformar tu presencia digital en oportunidades de crecimiento. Cada proyecto es diferente. Por eso, definimos el presupuesto tras una llamada de diagnóstico y entender qué necesitas',
          ctaLabel: 'Demos voz a tu marca',
          calendlyUrl: env.CALENDLY_CONSULTING_URL,
          image: '',
          defaultImageKey: 'srv-moss',
          layout: 'text-left',
        },
        {
          id: 'srv-consultoria-personalizada',
          slug: 'consultoria-personalizada',
          title: 'Consultoría personalizada',
          subtitle: 'Sesión individual de asesoramiento estratégico',
          description:
            'Sesiones individuales de asesoramiento para resolver dudas, explorar oportunidades y encontrar soluciones a los retos de tu negocio. Claridad, orientación y acciones concretas para avanzar con confianza.',
          durationLabel: '80 minutos',
          priceEur: 75,
          priceLine: 'Precio: 75€',
          ctaLabel: 'Agenda tu consultoría',
          calendlyUrl: env.CALENDLY_CONSULTING_URL,
          image: '',
          defaultImageKey: 'srv-mushroom',
          layout: 'image-left',
        },
      ],
    },
    terapias: {
      backgroundImage: '',
      items: [
        {
          id: 'ter-biodescodificacion',
          slug: 'biodescodificacion',
          title: 'Biodescodificación',
          description:
            'Comprende tu historia personal y familiar, explora la dimensión emocional de tus síntomas y enfermedades e identifica los patrones inconscientes que condicionan tu vida.',
          durationLine: 'Duración: 80 minutos.',
          priceLine: 'Precio: 70 €.',
          durationLabel: '80 minutos',
          priceEur: 70,
          ctaLabel: 'Reservar',
          calendlyUrl: env.CALENDLY_BIODESCODIFICACION_URL,
          image: '',
          defaultImageKey: 'ter-biodescodificacion',
          layout: 'text-left',
          overlayClass: 'bg-black/10',
          titleClass:
            'justify-center text-center text-[20px] md:text-[22px] lg:text-[24px]',
        },
        {
          id: 'ter-constelaciones',
          slug: 'constelaciones-cuanticas',
          title: 'Constelaciones cuánticas',
          description:
            'Haz visible lo que está detrás de tus conflictos. A través de ejercicios sistémicos, observa desde una nueva perspectiva las dinámicas familiares, las cargas emocionales y los vínculos que pueden estar condicionando tu vida, para encontrar nuevas formas de resolverlos.',
          durationLine: 'Duración: 60 minutos',
          priceLine: 'Precio: 77€',
          durationLabel: '60 minutos',
          priceEur: 77,
          ctaLabel: 'Reservar',
          calendlyUrl: env.CALENDLY_CONSTELACIONES_URL || '',
          image: '',
          defaultImageKey: 'ter-constelaciones',
          layout: 'image-left',
          overlayClass: 'bg-black/30',
          titleClass:
            'justify-start text-left text-[22px] md:text-[26px] lg:text-[32px]',
        },
        {
          id: 'ter-respiracion-conectada',
          slug: 'respiracion-conectada',
          title: 'Respiración conectada',
          description:
            'Descubre qué sucede en tu espacio interno a través de la respiración. Explora tus emociones, libera tensiones y desarrolla una mayor conexión con tu cuerpo.',
          durationLine: 'Duración: 80 minutos.',
          priceLine: 'Precio: 80 €.',
          durationLabel: '80 minutos',
          priceEur: 80,
          ctaLabel: 'Reservar',
          calendlyUrl: env.CALENDLY_RESPIRACION_URL || '',
          image: '',
          defaultImageKey: 'ter-respiracion',
          layout: 'text-left',
          overlayClass: 'bg-black/30',
          titleClass:
            'justify-end text-right text-[22px] md:text-[28px] lg:text-[36px]',
        },
        {
          id: 'ter-meditacion-cuantica',
          slug: 'meditacion-cuantica',
          title: 'Meditación cuántica',
          description:
            'Explora tu conciencia a través del sonido, las frecuencias y la visualización. Una experiencia inmersiva para ampliar tu percepción y trascender los condicionamientos mentales.',
          durationLine: 'Duración: 80 minutos.',
          priceLine: 'Precio: 70 €.',
          durationLabel: '80 minutos',
          priceEur: 70,
          ctaLabel: 'Reservar',
          calendlyUrl: env.CALENDLY_MEDITACION_URL,
          image: '',
          defaultImageKey: 'ter-meditacion',
          layout: 'image-left',
          titleClass:
            'justify-start text-left text-[22px] md:text-[28px] lg:text-[36px]',
        },
      ],
    },
    programas: {
      backgroundImage: '',
      items: [
        {
          id: 'prog-the-source',
          slug: 'the-source',
          title: 'The Source',
          subtitle: 'Con Ona di Stefano, Sylvia Gon y Ani Basualdo',
          featured: true,
          leftHeading: 'La persona detrás del proyecto',
          paragraphs: [
            'Una experiencia de 30 días que integra el desarrollo personal con el crecimiento empresarial.',
            'Comprende qué está frenando realmente tu proyecto, identifica los bloqueos que condicionan tu relación con el dinero, la visibilidad y las ventas, y adquiere herramientas concretas para desarrollar tu marca e impulsar tu negocio.',
          ],
          modality: 'Online, grupo reducido',
          duration: '30 días, 6 sesiones',
          priceEur: 197,
          priceDisplay: '197€',
          includesTitle: '¿Qué sesiones incluye?',
          includes: [
            '- Apertura: identifica tu situación actual, tus necesidades y los objetivos de tu proyecto.',
            '- Biodescodificación: comprende los patrones emocionales y familiares que pueden estar limitando tu crecimiento profesional.',
            '- Constelaciones cuánticas: haz visibles las dinámicas que interfieren en tu manera de emprender.',
            '- Estrategia empresarial: define tu propuesta de valor, estructura tu oferta y establece una dirección clara para tu negocio.',
            '- Desarrollo de marca: trabaja tu identidad, posicionamiento y comunicación. Adquiere recursos prácticos para dar visibilidad a tu proyecto.',
            '- Cierre e integración: integra lo trabajado y define tus próximos pasos.',
          ],
          extraContentLabel: 'Contenido extra:',
          extraContentText:
            'Recursos y herramientas de trabajo, grabaciones de las sesiones, networking entre participantes.',
          ctaLabel: 'Reservar',
          image: '',
          defaultImageKey: 'prog-the-source',
        },
        {
          id: 'prog-origen',
          slug: 'programa-origen',
          title: 'Origen',
          subtitle: 'Con Lluís Espinosa',
          leftHeading: 'Formación en biodescodificación',
          paragraphs: [
            'Comprende tu historia personal y familiar, explora la dimensión emocional de tus síntomas y enfermedades e identifica los patrones inconscientes que condicionan tu vida. Adquiere herramientas para aplicar este conocimiento tanto en el ámbito personal como profesional.',
          ],
          modality: 'Online, grupo reducido',
          duration: '6 meses',
          priceEur: 799,
          priceDisplay: '799 €',
          includesTitle: '¿Qué incluye?',
          includes: [
            '- 8 encuentros online en directo.',
            '- Formación teórica y práctica.',
            '- Exploración del árbol genealógico.',
            '- Prácticas entre compañeros.',
            '- Sesiones terapéuticas reales grabadas.',
            '- Resolución de dudas en grupo.',
            '- E-books y material didáctico.',
            '- Acompañamiento durante la formación.',
            '- Acceso a la plataforma durante 3 años.',
            '- Diploma de finalización.',
          ],
          ctaLabel: 'Reservar',
          image: '',
          defaultImageKey: 'prog-origen',
          darkOverlay: true,
        },
        {
          id: 'prog-the-sanctuary',
          slug: 'the-sanctuary',
          title: 'The Sanctuary',
          subtitle: 'Con Jana Transition',
          paragraphs: [
            'Una experiencia inmersiva de recalibración emocional a través del sonido, las frecuencias y la meditación cuántica. Explora tu espacio interno, amplía tu percepción y reconecta con la totalidad de lo que eres.',
          ],
          modality: 'Online',
          duration: '21 días',
          priceEur: 340,
          priceDisplay: '340 €',
          includesTitle: '¿Qué incluye?',
          includes: [
            '- Sesión de bienvenida.',
            '- 21 días de exploración interior.',
            '- Meditaciones cuánticas guiadas.',
            '- Experiencias sonoras y frecuencias inmersivas.',
            '- Chat de apoyo.',
            '- Sesión de cierre e integración.',
            '- Acceso ilimitado al contenido.',
          ],
          ctaLabel: 'Comprar',
          image: '',
          defaultImageKey: 'prog-the-sanctuary',
        },
        {
          id: 'prog-metamorfosis',
          slug: 'metamorfosis',
          title: 'Metamorfosis',
          subtitle: 'Con Laura Kattar',
          leftHeading: 'Los 7 portales',
          paragraphs: [
            'Una experiencia de transformación física y emocional a través del ayuno consciente, la respiración y el movimiento. Comprende tu relación con la alimentación, conecta con tu cuerpo y adquiere herramientas para transformar tus hábitos y cuidar tu bienestar.',
          ],
          modality: 'Online',
          duration: '7 días',
          priceEur: 180,
          priceDisplay: '180 €',
          includesTitle: '¿Qué incluye?',
          includes: [
            '- 7 días de ayuno líquido guiado.',
            '- 7 prácticas de respiración y pranayama.',
            '- 7 vídeos de movimiento consciente.',
            '- Guía de alimentación líquida, plantas e infusiones.',
            '- Workbook y rituales de integración.',
            '- Acompañamiento diario.',
            '- Grupo privado de WhatsApp.',
            '- Regalos: Decreto del Agua y belleza ancestral.',
          ],
          ctaLabel: 'Reservar',
          image: '',
          defaultImageKey: 'prog-metamorfosis',
        },
        {
          id: 'prog-inner-space',
          slug: 'inner-space',
          title: 'Inner Space',
          subtitle: 'Con Fernando Respira',
          paragraphs: [
            'Un programa que integra la biodescodificación emocional y la respiración conectada para explorar tu espacio interno, comprender los conflictos y patrones que te condicionan, liberar tensiones e integrar lo vivido desde una nueva comprensión de ti.',
          ],
          modality: 'Online.',
          duration: '4 sesiones',
          priceEur: 370,
          priceDisplay: '370 €',
          includesTitle: '¿Qué incluye?',
          includes: [
            '- 1 sesión individual de biodescodificación emocional.',
            '- 2 sesiones grupales de respiración conectada.',
            '- 1 sesión individual de biodescodificación, cierre e integración.',
            '- Herramientas para integrar lo experimentado en tu vida cotidiana.',
          ],
          ctaLabel: 'Reservar',
          image: '',
          defaultImageKey: 'prog-inner-space',
        },
      ],
    },
    productos: {
      heroBgImage: '',
      heroTitle: 'Acompaña tu bienestar',
      heroSubtitle:
        'Hemos creado una colección de kits que amplían y complementan nuestras terapias y programas. Herramientas pensadas para trasladar lo que descubres, aprendes y exploras a tu día a día.',
      addToCartLabel: 'Añadir a la cesta',
      includesHeading: 'INCLUYE',
      items: [
        {
          id: 'prod-kit-sensorial',
          slug: 'kit-sensorial',
          title: 'KIT SENSORIAL',
          priceEur: 35,
          priceDisplay: '35€',
          shippingNote: 'Envío incluido en el precio',
          description:
            'Una colección de piezas sensoriales elaboradas en bioplástico para explorar, manipular, estimular los sentidos y mejorar la concentración a través del juego y el movimiento.',
          image: '',
          defaultImageKey: 'prod-kit-sensorial',
          includes: [
            {
              label: 'Estrella sonora:',
              text: 'un fidget táctil y auditivo que invita a explorar sensaciones y mantener las manos en movimiento.',
            },
            {
              label: 'Slug articulado:',
              text: 'una figura flexible y moldeable que combina una experiencia táctil dinámica con un sonido que evoca a la naturaleza.',
            },
            {
              label: 'Cubo infinito:',
              text: 'movimientos repetitivos y fluidos que ayudan a canalizar la inquietud y favorecer la concentración.',
            },
            {
              label: 'Tiburón ballena:',
              text: 'una figura flexible con segmentos móviles que invita a explorar el movimiento y el sonido puedes usarla de llavero.',
            },
            {
              label: 'Nudo infinito:',
              text: 'una pieza manipulable que invita a jugar con las manos, explorar formas y liberar tensión.',
            },
          ],
        },
        {
          id: 'prod-kit-meditation',
          slug: 'kit-meditation',
          title: 'KIT MEDITATION',
          priceEur: 95,
          priceDisplay: '95€',
          shippingNote: 'Envío incluido en el precio',
          description:
            'Una selección de elementos pensados para acompañar tus momentos de meditación, facilitar la conexión contigo mismo y crear un ambiente propicio para la calma y la presencia.',
          image: '',
          defaultImageKey: 'prod-kit-meditation',
          includes: [
            {
              text: 'Auriculares con cancelación de ruido, audio inmersivo y batería de larga duración para que nada interrumpa tus sesiones de meditación.',
            },
            {
              text: 'Roll on olfativo de aceite lavanda bio para calmar tu estrés.',
            },
            {
              text: 'Antifaz térmico que brinda alivio natural fatiga visual y ayuda a entrar en un estado profundo de meditación.',
            },
            {
              text: 'Atado de salvia con flores secas de siete colores que representan los chakras para conectar directamente con tu interior.',
            },
          ],
        },
        {
          id: 'prod-kit-creator',
          slug: 'kit-creator',
          title: 'KIT CREATOR',
          priceEur: 115,
          priceDisplay: '115€',
          shippingNote: 'Envío incluido en el precio',
          description:
            'Un conjunto de herramientas diseñadas para dar vida a tus proyectos en redes sociales, facilitar la creación de contenido y ayudarte a comunicar tus ideas con mayor calidad y profesionalidad.',
          image: '',
          defaultImageKey: 'prod-kit-creator',
          includes: [
            {
              text: 'Antorcha led para teléfono para mejorar la iluminación de tu contenido.',
            },
            {
              text: 'Pantalla monitor de selfie inalámbrica para que puedas grabar con tu cámara trasera y no perder nada.',
            },
            {
              text: 'Micrófono inalámbrico compatible con iPhone y Android conexión tipo C para tener el mejor sonido.',
            },
            {
              text: 'Trípode extensible y mando para teléfono para poder grabarte tanto en interior y exteriores garantizando un buen encuadre.',
            },
          ],
        },
        {
          id: 'prod-kit-ayuno',
          slug: 'kit-ayuno',
          title: 'KIT AYUNO',
          priceEur: 65,
          priceDisplay: '65€',
          shippingNote: 'Envío incluido en el precio',
          description:
            'Una selección de elementos para acompañar tu programa de ayuno, fomentar hábitos conscientes y convertir el proceso en una experiencia de cuidado y conexión contigo mismo.',
          image: '',
          defaultImageKey: 'prod-kit-ayuno',
          includes: [
            {
              text: 'Cofre 6 flores (hibisco, caléndula, rosa, jazmín y saúco) con té verde para acompañar el ayuno.',
            },
            {
              text: 'Botella con generador de agua de hidrógeno para un agua que mejora tu bienestar interno.',
            },
            {
              text: 'Cristales de aventurina verde para deshacerte del malestar creciendo tu energía y fuerza interna.',
            },
            {
              text: 'Limpiador de lengua con estuche de viaje para librar a tu boca de bacterias indeseadas y del mal aliento, aportando bienestar bucal.',
            },
          ],
        },
      ],
    },
    experiencias: {
      backgroundImage: '',
      heading: 'Algo nuevo está tomando forma',
      paragraphs: [
        'Estamos trabajando en nuevas experiencias para explorar, aprender, conectar y ampliar nuestra forma de vivir la vida.',
        'Muy pronto estarán disponibles. Mientras tanto, déjanos tu email y sé de las primeras personas en descubrirlas.',
      ],
      emailPlaceholder: 'TU EMAIL',
      ctaLabel: 'Avisadme',
      successMessage:
        '¡Registrado! Te avisaremos en primicia cuando abramos plazas.',
    },
    legal: {
      avisoLegal: {
        title: 'Aviso legal',
        sections: [
          {
            id: 'al-1',
            body: 'Kosmo Key FZ-LLC, en calidad de titular del sitio web, cumple con la legislación vigente referente a la sociedad de la información, protección de datos y comercio electrónico.\n\nEl acceso y uso de esta web atribuye la condición de usuario e implica la aceptación plena y sin reservas del presente Aviso Legal, así como de las políticas de privacidad y cookies disponibles en el sitio.',
          },
          {
            id: 'al-2',
            heading: 'Datos identificativos del titular',
            body: 'Kosmo Key FZ-LLC\nNúmero: 105174530300001\nDirección: CWEP2184 Compass Building, Al Shohada Road, AL Hamra Industrial Zone-FZ, Ras Al Khaimah, Ras Al Khaimah, UAE',
          },
          {
            id: 'al-3',
            heading: 'Objeto',
            body: 'Este sitio web informa sobre los servicios y actividades de KOSMOKEY, así como el contacto online.',
          },
          {
            id: 'al-4',
            heading: 'Condiciones de uso',
            body: 'El usuario debe hacer un uso lícito de la web y sus contenidos, absteniéndose de actividades ilegales, lesivas a derechos o intereses de terceros, o que puedan dañar, inutilizar, sobrecargar o impedir el normal funcionamiento del sitio.',
          },
          {
            id: 'al-5',
            heading: 'Propiedad intelectual e industrial',
            body: 'Todos los contenidos y elementos visuales del sitio son propiedad de Kosmokey o terceros autorizados. Queda prohibida la reproducción, distribución, comunicación pública y transformación, salvo autorización expresa.',
          },
          {
            id: 'al-6',
            heading: 'Enlaces externos',
            body: 'Este sitio puede contener enlaces a páginas gestionadas por terceros. Kosmokey no responde por los contenidos o funcionamiento de tales sitios.',
          },
          {
            id: 'al-7',
            heading: 'Exclusión de responsabilidad',
            body: 'El titular no se responsabiliza por el mal uso del portal, la existencia de virus, ni por daños causados por la interrupción o falta de disponibilidad del sitio.',
          },
          {
            id: 'al-8',
            heading: 'Resolución de controversias, ley aplicable y jurisdicción',
            body: 'Cualquier conflicto relacionado con el sitio se somete a los Juzgados y Tribunales de Barcelona, aplicando la legislación española.',
          },
          {
            id: 'al-9',
            heading: 'Normativa de aplicación',
            body: 'La web www.kosmokey.es cumple con:\n• Reglamento (UE) 2016/679, General de Protección de Datos (RGPD)\n• Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos y garantía de derechos digitales (LOPDGDD)\n• Ley 34/2002, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE)\n• Guía de Cookies de la Agencia Española de Protección de Datos (AEPD, 2024)',
          },
        ],
      },
      politicaPrivacidad: {
        title: 'Política de privacidad',
        sections: [
          {
            id: 'pp-1',
            heading: '1. Responsable del tratamiento',
            body: 'Kosmo Key FZ-LLC\nNúmero: 105174530300001\nDirección: CWEP2184 Compass Building, Al Shohada Road, AL Hamra Industrial Zone-FZ, Ras Al Khaimah, Ras Al Khaimah, UAE\nMail: info@kosmokey.es',
          },
          {
            id: 'pp-2',
            heading: '2. Datos tratados y finalidades',
            body: 'Los datos personales se recogen a través de formularios de contacto o correos enviados a Kosmokey, con la finalidad de atender solicitudes de información, gestionar contratos de productos y servicios y enviar información relacionada con los servicios ofrecidos, facturación, el envío de comunicaciones comerciales (previo consentimiento del interesado) y el cumplimiento de obligaciones legales, así como la personalización de la experiencia del cliente.',
          },
          {
            id: 'pp-3',
            heading: '3. Base legal del tratamiento',
            body: 'El tratamiento de los datos se basa en el consentimiento del interesado o en la ejecución de un contrato del que el interesado es parte (artículos 6.1.a y 6.1.b RGPD).',
          },
          {
            id: 'pp-4',
            heading: '4. Comunicación de datos a terceros',
            body: 'No se prevén cesiones de datos a terceros salvo obligación legal o prestación de servicios por encargo de tratamiento (como proveedores técnicos).',
          },
          {
            id: 'pp-5',
            heading: '5. Conservación de los datos',
            body: 'Los datos personales proporcionados se conservarán mientras se mantenga la relación comercial y durante los plazos exigidos por la normativa aplicable. Transcurridos dichos plazos, los datos serán suprimidos de forma segura.',
          },
          {
            id: 'pp-6',
            heading: '6. Derechos de los interesados',
            body: 'Podrá ejercer sus derechos de acceso, rectificación, supresión, oposición, portabilidad y limitación del tratamiento mediante solicitud escrita al correo info@kosmokey.es. En caso de desacuerdo, puede presentar reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).',
          },
          {
            id: 'pp-7',
            heading: '7. Retirada del consentimiento',
            body: 'El consentimiento otorgado para el tratamiento de sus datos personales podrá ser retirado en cualquier momento mediante comunicación al correo electrónico info@kosmokey.es.',
          },
          {
            id: 'pp-8',
            heading: '8. Seguridad',
            body: 'Kosmokey aplica medidas técnicas y organizativas para garantizar la protección y confidencialidad de los datos personales tratados.',
          },
        ],
      },
      terminosCondiciones: {
        title: 'Términos y condiciones',
        sections: [
          {
            id: 'tc-1',
            heading: '1. Identificación del titular',
            body: 'En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa que este sitio web es titularidad de Kosmo Key FZ-LLC, Número: 105174530300001, Dirección: CWEP2184 Compass Building, Al Shohada Road, AL Hamra Industrial Zone-FZ, Ras Al Khaimah, UAE y correo electrónico de contacto: info@kosmokey.es.\nMás información en: www.kosmokey.es',
          },
          {
            id: 'tc-2',
            heading: '2. Objeto',
            body: 'Estas condiciones regulan el acceso, navegación y uso del sitio web de Kosmokey, así como las responsabilidades derivadas del uso de sus contenidos.',
          },
          {
            id: 'tc-3',
            heading: '3. Acceso y uso del sitio web',
            body: 'El acceso a este sitio web es libre y gratuito para los usuarios. El usuario se compromete a hacer un uso adecuado del contenido, respetando la ley, la moral y el orden público.',
          },
          {
            id: 'tc-4',
            heading: '4. Contenidos y derechos de propiedad intelectual e industrial',
            body: 'Todos los contenidos del presente sitio web son propiedad de Kosmokey o de terceros que hayan autorizado su uso. Queda prohibida la reproducción, distribución o modificación sin autorización expresa y escrita del titular.',
          },
          {
            id: 'tc-5',
            heading: '5. Responsabilidad',
            body: 'Kosmokey no se hace responsable del uso indebido que los usuarios puedan hacer del sitio web ni de daños derivados de interrupciones técnicas o consulta de enlaces externos.',
          },
          {
            id: 'tc-6',
            heading: '6. Enlaces externos',
            body: 'El sitio web puede incluir enlaces a otros sitios gestionados por terceros. Kosmokey no se responsabiliza del contenido de dichos sitios.',
          },
          {
            id: 'tc-7',
            heading: '7. Política de privacidad y política de cookies',
            body: 'El uso de este sitio implica la aceptación de la Política de Privacidad y la Política de Cookies disponibles en la web.',
          },
          {
            id: 'tc-8',
            heading: '8. Modificación de las condiciones',
            body: 'Kosmokey se reserva el derecho de modificar en cualquier momento los presentes términos y condiciones, publicando los cambios en la web.',
          },
          {
            id: 'tc-9',
            heading: '9. Resolución de conflictos y jurisdicción',
            body: 'Para resolver cualquier controversia derivada del acceso o uso de este sitio web, las partes se someten a la jurisdicción de los Juzgados y Tribunales de Barcelona.',
          },
        ],
      },
      politicaCookies: {
        title: 'Política de Cookies',
        sections: [
          {
            id: 'pc-1',
            heading: '1. Uso de cookies',
            body: 'Este sitio web utiliza cookies propias y de terceros con la finalidad de mejorar la experiencia de navegación, analizar el tráfico web y ofrecer contenidos personalizados.',
          },
          {
            id: 'pc-2',
            heading: '2. Definición de cookie',
            body: 'Una cookie es un pequeño archivo que el sitio web envía al navegador del usuario con el fin de almacenar información y permitir un funcionamiento más eficiente.',
          },
          {
            id: 'pc-3',
            heading: '3. Tipos de cookies utilizadas',
            body: '• Cookies técnicas: necesarias para el funcionamiento del sitio web.\n• Cookies de análisis: permiten medir y analizar el comportamiento de los usuarios en el sitio web.\n• Cookies de personalización: facilitan recordar sus preferencias de idioma o ajustes de visualización.',
          },
          {
            id: 'pc-4',
            heading: '4. Gestión de cookies',
            body: 'El usuario puede aceptar, rechazar o configurar las cookies desde el banner de consentimiento o mediante la configuración de su navegador.',
          },
          {
            id: 'pc-5',
            heading: '5. Desactivación de cookies',
            body: 'Los navegadores modernos permiten al usuario rechazar el uso de cookies desde las opciones de configuración del navegador.',
          },
          {
            id: 'pc-6',
            heading: '6. Normativa de aplicación',
            body: 'Ley 34/2002 (LSSI-CE, art. 22.2), Ley Orgánica 3/2018 (LOPDGDD), Reglamento (UE) 2016/679 (RGPD), Directiva ePrivacy y Guía de Cookies de la AEPD.',
          },
        ],
      },
    },
  };
}

let cachedCms: CmsContent | null = null;

export function getCmsContent(): CmsContent {
  if (cachedCms) return cachedCms;
  const defaults = getDefaultCmsContent();
  ensureStorageDirs();

  if (fs.existsSync(CMS_FILE)) {
    try {
      const raw = fs.readFileSync(CMS_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CmsContent>;
      cachedCms = {
        ...defaults,
        ...parsed,
        site: {
          ...defaults.site,
          ...(parsed.site || {}),
          nav: { ...defaults.site.nav, ...(parsed.site?.nav || {}) },
          footer: { ...defaults.site.footer, ...(parsed.site?.footer || {}) },
        },
        home: { ...defaults.home, ...(parsed.home || {}) },
        servicios: { ...defaults.servicios, ...(parsed.servicios || {}) },
        terapias: { ...defaults.terapias, ...(parsed.terapias || {}) },
        programas: { ...defaults.programas, ...(parsed.programas || {}) },
        productos: { ...defaults.productos, ...(parsed.productos || {}) },
        experiencias: { ...defaults.experiencias, ...(parsed.experiencias || {}) },
        legal: { ...defaults.legal, ...(parsed.legal || {}) },
      };
      return cachedCms;
    } catch (err) {
      console.error('[cms.service] Failed reading cms-content.json, using defaults:', err);
    }
  }

  cachedCms = defaults;
  return cachedCms;
}

export function saveCmsContent(partial: Partial<CmsContent>): CmsContent {
  const current = getCmsContent();
  const next: CmsContent = {
    ...current,
    ...partial,
    site: partial.site
      ? {
          ...current.site,
          ...partial.site,
          nav: { ...current.site.nav, ...(partial.site.nav || {}) },
          footer: { ...current.site.footer, ...(partial.site.footer || {}) },
        }
      : current.site,
    home: partial.home ? { ...current.home, ...partial.home } : current.home,
    servicios: partial.servicios
      ? { ...current.servicios, ...partial.servicios }
      : current.servicios,
    terapias: partial.terapias
      ? { ...current.terapias, ...partial.terapias }
      : current.terapias,
    programas: partial.programas
      ? { ...current.programas, ...partial.programas }
      : current.programas,
    productos: partial.productos
      ? { ...current.productos, ...partial.productos }
      : current.productos,
    experiencias: partial.experiencias
      ? { ...current.experiencias, ...partial.experiencias }
      : current.experiencias,
    legal: partial.legal
      ? { ...current.legal, ...partial.legal }
      : current.legal,
    version: (current.version || 1) + 1,
    updatedAt: new Date().toISOString(),
  };

  writeJsonAtomic(CMS_FILE, next);
  cachedCms = next;
  return next;
}

export function resetCmsContent(section?: keyof CmsContent): CmsContent {
  const defaults = getDefaultCmsContent();
  if (!section) {
    writeJsonAtomic(CMS_FILE, defaults);
    cachedCms = defaults;
    return defaults;
  }

  const current = getCmsContent();
  const next: CmsContent = {
    ...current,
    [section]: defaults[section],
    version: (current.version || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(CMS_FILE, next);
  cachedCms = next;
  return next;
}

// Persistent Submissions (Newsletter, Waitlist, Service Inquiries)
let cachedSubmissions: SubmissionRecords | null = null;

export function getSubmissions(): SubmissionRecords {
  if (cachedSubmissions) return cachedSubmissions;
  ensureStorageDirs();
  if (fs.existsSync(SUBMISSIONS_FILE)) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(SUBMISSIONS_FILE, 'utf8')
      ) as Partial<SubmissionRecords>;
      cachedSubmissions = {
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      };
      return cachedSubmissions;
    } catch {
      // Fallback to empty
    }
  }
  cachedSubmissions = { newsletter: [], waitlist: [], inquiries: [] };
  return cachedSubmissions;
}

export function saveSubmissions(records: SubmissionRecords): void {
  cachedSubmissions = records;
  try {
    writeJsonAtomic(SUBMISSIONS_FILE, records);
  } catch (err) {
    console.error('[cms.service] Failed persisting submissions:', err);
  }
}

// Persistent Orders helper
export function loadPersistedOrders(): OrderRecord[] {
  ensureStorageDirs();
  if (!fs.existsSync(ORDERS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function persistOrders(orders: OrderRecord[]): void {
  try {
    writeJsonAtomic(ORDERS_FILE, orders);
  } catch (err) {
    console.error('[cms.service] Failed persisting orders:', err);
  }
}

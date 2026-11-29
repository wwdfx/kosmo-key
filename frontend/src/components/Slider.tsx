import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { MoveLeft, MoveRight } from "lucide-react";
import "swiper/css";
import LiquidButton from "./LiquidButton";

import Ona from "../assets/images/team/OnadiStefano.jpg";
import Sylvia from "../assets/images/team/SylviaGon.jpg";
import Daniela from "../assets/images/team/DanielaRojas.jpg";
import Viktor from "../assets/images/team/ViktorIhnatiev.jpg";
import Ani from "../assets/images/team/AniBasualdo.jpg";
import Lluis from "../assets/images/team/LluisEspinosa.jpg";
import Fernando from "../assets/images/team/FernandoRespira.jpg";
import Jana from "../assets/images/team/JanaTransition.jpg";

type Card = {
  id: number;
  name: string;
  role: string;
  image?: string;
};

const cards: Card[] = [
  {
    id: 1,
    name: "Ona di Stefano",
    role: "Fundadora y estrategia de marca",
    image: Ona,
  },
  {
    id: 2,
    name: "Sylvia Gon",
    role: "Diseño de marca y presencia digital",
    image: Sylvia,
  },
  {
    id: 3,
    name: "Daniela Rojas",
    role: "Edición de video y creación de contenido",
    image: Daniela,
  },
  {
    id: 4,
    name: "Viktor Ihnatiev",
    role: "Desarrollo web y automatización de procesos",
    image: Viktor,
  },
  {
    id: 5,
    name: "Ani Basualdo",
    role: "Terapia integral y automatización de procesos",
    image: Ani,
  },
  {
    id: 6,
    name: "Lluis Espinosa",
    role: "Terapia en biodescodificación y transgeneracional",
    image: Lluis,
  },
  {
    id: 7,
    name: "Fernando Respira",
    role: "Instructor de breathwork y bienestar metabólico",
    image: Fernando,
  },
  {
    id: 8,
    name: "Jana Transition",
    role: "Facilitadora de meditación y transformación energética",
    image: Jana,
  },
  {
    id: 9,
    name: "Laura Kattar",
    role: "Especialista en yoga y en bienestar integral",
  },
];

function Slider() {
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[320px] md:max-w-[700px] lg:max-w-[1404px]">
      <Swiper
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        simulateTouch={false}
        breakpoints={{
          0: { slidesPerView: 1, slidesPerGroup: 1, spaceBetween: 24 },
          768: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 40 },
          1024: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 72 },
        }}
      >
        {cards.map((card) => (
          <SwiperSlide key={card.id}>
            {card.image ? (
              <img
                src={card.image}
                alt={card.name}
                className="aspect-[9/10] w-full rounded-4xl object-cover"
              />
            ) : (
              <div className="aspect-[9/10] w-full rounded-4xl bg-gray-300" />
            )}
            <div className="mt-5 text-center text-[18px] md:mt-6 md:text-[20px] lg:mt-[33px] lg:text-[22px]">
              <h3>{card.name}</h3>
              <p className="mx-auto max-w-[380px]">{card.role}</p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:gap-4 lg:mt-[37px] lg:gap-8">
              <LiquidButton className="px-3 py-2.5 text-[13px]">
                Más información
              </LiquidButton>
              <LiquidButton className="px-8.75 py-2.5 text-[13px] border-(--accent-green)/50! bg-(--accent-green)/10! text-(--accent-green) hover:bg-(--accent-green)/20! hover:border-(--accent-green)! active:bg-(--accent-green)/30!">
                Servicios
              </LiquidButton>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="mt-5 flex justify-end gap-4 lg:mt-7.5">
        <LiquidButton
          ariaLabel="Back"
          className="flex size-12 items-center justify-center"
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <MoveLeft size={24} strokeWidth={1.5} />
        </LiquidButton>
        <LiquidButton
          ariaLabel="Next"
          className="flex size-12 items-center justify-center"
          onClick={() => swiperRef.current?.slideNext()}
        >
          <MoveRight size={24} strokeWidth={1.5} />
        </LiquidButton>
      </div>
    </div>
  );
}

export default Slider;

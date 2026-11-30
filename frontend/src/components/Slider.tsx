import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { MoveLeft, MoveRight } from "lucide-react";
import "swiper/css";
import { team, pages } from "../data/team";
import type { TeamMember } from "../data/team";
import TeamModal from "./TeamModal";
import LiquidButton from "./LiquidButton";

function Slider() {
  const swiperRef = useRef<SwiperType | null>(null);
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const navigate = useNavigate();

  function goTo(path: string) {
    navigate(path);
  }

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
        {team.map((member) => (
          <SwiperSlide key={member.id} className="!h-auto !flex flex-col">
            {member.image ? (
              <img
                src={member.image}
                alt={member.name}
                className="aspect-[9/10] w-full rounded-4xl object-cover"
              />
            ) : (
              <div className="aspect-[9/10] w-full rounded-4xl bg-gray-300" />
            )}
            <div className="mb-6 mt-5 text-center text-[18px] md:mt-6 md:text-[20px] lg:mb-8 lg:mt-[33px] lg:text-[22px]">
              <h3 className="uppercase">{member.name}</h3>
              <p className="mx-auto max-w-[370px]">{member.role}</p>
            </div>
            <div className="mt-auto flex flex-wrap justify-center gap-2 md:gap-3 lg:flex-nowrap">
              <LiquidButton onClick={() => setSelected(member)}>
                Más información
              </LiquidButton>
              <LiquidButton
                variant="green"
                size="md"
                onClick={() => goTo(pages[member.page].to)}
              >
                {pages[member.page].label}
              </LiquidButton>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="mt-5 flex justify-end gap-4 lg:-mr-6 lg:mt-7.5">
        <LiquidButton
          size="icon"
          ariaLabel="Back"
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <MoveLeft size={24} strokeWidth={1.5} />
        </LiquidButton>
        <LiquidButton
          size="icon"
          ariaLabel="Next"
          onClick={() => swiperRef.current?.slideNext()}
        >
          <MoveRight size={24} strokeWidth={1.5} />
        </LiquidButton>
      </div>
      {selected && (
        <TeamModal member={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default Slider;

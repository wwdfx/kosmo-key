import type { ReactNode } from "react";
import heroBg from "../assets/images/backgrounds/hero-bg.jpg";

interface LiquidButtonProps {
  children: ReactNode;
  onClick?: (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) => void;
  href?: string;
  target?: string;
  rel?: string;
  className?: string;
  ariaLabel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: "default" | "green";
  size?:
    | "sm"
    | "md"
    | "service"
    | "therapy"
    | "lg"
    | "icon"
    | "program"
    | "product"
    | "avisadme";
}

const sizes: Record<NonNullable<LiquidButtonProps["size"]>, string> = {
  sm: "h-[41px] min-w-[168px] px-6 text-[13px] font-normal",
  md: "h-[41px] min-w-[140px] px-7 text-[13px] font-normal",
  service: "h-[41px] min-w-[202px] px-6 text-[13px] font-normal",
  therapy: "h-[41px] min-w-[140px] px-7 text-[13px] font-normal uppercase",
  program: "h-[41px] min-w-[140px] px-7 text-[13px] font-normal uppercase",
  product:
    "h-[52px] min-w-[230px] px-7 text-[15px] font-bold md:h-[59px] md:min-w-[255px] md:px-9 md:text-[16px]",
  avisadme: "h-[38px] min-w-[136px] px-6 text-[13px] font-normal",
  lg: "h-[58px] px-8 text-[16px] font-normal uppercase md:h-[74px] md:px-12 md:text-[18px] lg:h-[92px] lg:min-w-[454px] lg:px-14 lg:text-[22px]",
  icon: "size-[36px] lg:size-[42px] p-0",
};

export function LiquidButton({
  children,
  onClick,
  href,
  target,
  rel,
  className = "",
  ariaLabel,
  type = "button",
  disabled = false,
  variant = "default",
  size = "sm",
}: LiquidButtonProps) {
  const variantClass =
    variant === "green" ? "kosmo-pill-green" : "kosmo-pill-default";
  const pillClass = `kosmo-pill-btn ${variantClass} ${sizes[size]} disabled:cursor-not-allowed disabled:opacity-50`;

  const innerContent = (
    <>
      {variant === "green" && (
        <span
          aria-hidden="true"
          style={{ backgroundImage: `url(${heroBg})` }}
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35 brightness-75 saturate-150"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <div className={`inline-flex ${className}`}>
        <a
          href={href}
          target={target}
          rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
          onClick={onClick}
          aria-label={ariaLabel}
          className={pillClass}
        >
          {innerContent}
        </a>
      </div>
    );
  }

  return (
    <div className={`inline-flex ${className}`}>
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        aria-label={ariaLabel}
        className={pillClass}
      >
        {innerContent}
      </button>
    </div>
  );
}

export default LiquidButton;

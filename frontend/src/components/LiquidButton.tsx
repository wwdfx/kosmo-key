import type { ReactNode } from "react";
import LiquidGlass from "liquid-glass-react";

interface LiquidButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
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

const variants = {
  default: "border-white/10 text-white hover:bg-white/5",
  green:
    "border-(--accent-green)/50 bg-(--accent-green)/10 text-(--accent-green) hover:border-(--accent-green) hover:bg-(--accent-green)/20 active:bg-(--accent-green)/30",
};

const glass = {
  default: { blurAmount: 0.03, saturation: 140, displacementScale: 60 },
  green: { blurAmount: 0.02, saturation: 160, displacementScale: 40 },
};

const sizes = {
  sm: "px-6 py-3 text-[13px]",
  md: "px-8.5 py-3 text-[13px]",
  service: "px-4 py-2 text-[13px]",
  therapy: "px-6.75 py-2.5 text-[13px] uppercase",
  program: "px-7.5 py-4 text-[13px] uppercase",
  product: "px-8 py-3 text-[14px] font-bold md:px-13 md:py-5 md:text-[16px]",
  avisadme: "px-5 py-3.5 md:px-8 text-[13px]",
  lg: "px-8 py-4 text-[16px] uppercase md:px-10 md:py-5 md:text-[18px] lg:px-16 lg:py-8.5 lg:text-[22px]",
  icon: "flex size-12 items-center justify-center",
};

const supportsLiquidGlass =
  typeof navigator !== "undefined" &&
  /chrome|chromium|edg/i.test(navigator.userAgent) &&
  !/firefox|fxios|edgios|iphone|ipad|ipod/i.test(navigator.userAgent);

export function LiquidButton({
  children,
  onClick,
  className = "",
  ariaLabel,
  variant = "default",
  size = "sm",
}: LiquidButtonProps) {
  const buttonClass = `whitespace-nowrap rounded-full border transition duration-300 ${variants[variant]} ${sizes[size]}`;

  if (!supportsLiquidGlass) {
    return (
      <div className={`inline-block ${className}`}>
        <button
          onClick={onClick}
          aria-label={ariaLabel}
          className={`cursor-pointer backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] ${buttonClass}`}
        >
          {children}
        </button>
      </div>
    );
  }

  return (
    <div className={`relative inline-block ${className}`}>
      <LiquidGlass
        cornerRadius={999}
        padding="0px"
        aberrationIntensity={2}
        elasticity={0}
        {...glass[variant]}
        style={{ position: "absolute", top: "50%", left: "50%" }}
      >
        <button
          onClick={onClick}
          aria-label={ariaLabel}
          className={`cursor-pointer ${buttonClass}`}
        >
          {children}
        </button>
      </LiquidGlass>
      <span aria-hidden="true" className={`invisible block ${buttonClass}`}>
        {children}
      </span>
    </div>
  );
}

export default LiquidButton;

import { motion } from "motion/react";
import type { ReactNode } from "react";

export function Scroll({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, delay, ease: [0.2, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

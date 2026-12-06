import { motion } from "framer-motion";
import type { ChildrenProps } from "../types/ChildProps";

export default function AnimatedSection({
  children,
  delay = 0.25,
  className = "",
}: Readonly<
  ChildrenProps & { delay?: number; className?: string }
>) {
  return (
    <motion.section
      aria-label="Tablero de órdenes"
      role="region"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{
        duration: 0.25,
        delay: delay,
        type: "spring",
        stiffness: 100,
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

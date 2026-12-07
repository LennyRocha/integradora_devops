import { AutoSkeleton } from "auto-skeleton-react";
import type { ChildrenProps } from "../types/ChildProps";
import { motion } from "framer-motion";

export default function TableAnimatedWrapper({
  children,
  isLoading,
}: Readonly<ChildrenProps & { isLoading: boolean }>) {
  return (
    <AutoSkeleton
      loading={isLoading}
      config={{
        baseColor: "#3b414a",
        borderRadius: 4,
        minTextHeight: 12,
        maxDepth: 10,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{
          duration: 0.25,
          delay: 0.25,
          type: "spring",
          stiffness: 100,
        }}
        className="rounded-sm"
      >
        {children}
      </motion.div>
    </AutoSkeleton>
  );
}

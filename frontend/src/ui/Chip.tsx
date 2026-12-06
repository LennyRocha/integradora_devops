import {
  DynamicIcon,
  type IconName,
} from "lucide-react/dynamic";
import { motion } from "framer-motion";
import { X } from "lucide-react";

type Props = {
  onClick: () => void;
  onDelete?: () => void;
  selected: boolean;
  label: string;
  icon: IconName;
};

const MotionIcon = motion.create(DynamicIcon);

export default function Chip({
  onClick,
  onDelete,
  selected,
  label,
  icon,
}: Readonly<Props>) {
  return (
    <motion.div
      animate={{
        borderWidth: selected ? 2 : 1,
      }}
      transition={{ type: "spring", stiffness: 100 }}
      whileHover={{
        scale: 1.025,
      }}
      layoutId={label}
      className="flex items-center gap-2 p-2 rounded border border-surface-600 w-fit cursor-pointer shrink-0"
      onClick={onClick}
    >
      <MotionIcon
        name={icon}
        size={24}
        strokeWidth={selected ? 2 : 1}
        className="text-surface-600"
      />
      <motion.small
        className={`text-left text-xs ${selected ? "font-semibold" : ""}`}
        animate={{
          fontWeight: selected ? 600 : 400,
        }}
        transition={{ type: "spring", stiffness: 100 }}
      >
        {label}
      </motion.small>
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Delete ${label}`}
        >
          <X
            color="var(--color-primary-600)"
            className="hover:bg-background-800 rounded p-1"
            size={18}
          />
        </button>
      )}
    </motion.div>
  );
}

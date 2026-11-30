import { motion } from "framer-motion";
import Breadcrumb from "./Breadcrumb";
import Button from "./Button";
import useWatchResize from "../hooks/useWatchResize";
import type { IconName } from "lucide-react/dynamic";

type Props = {
  title: string;
  subtitle: string;
  mainButtonProps: {
    text: string;
    onClick: () => void;
    icon?: IconName;
  };
  secondButtonProps?: {
    text: string;
    onClick: () => void;
    icon?: IconName;
  };
  breads: {
    label: string;
    href: string;
    readonly?: boolean;
  }[];
  showButtons?: boolean;
};

export default function SectionHeader({
  title,
  subtitle,
  mainButtonProps,
  secondButtonProps,
  breads,
  showButtons = true,
}: Readonly<Props>) {
  const isMd = useWatchResize({
    pixeles: 768,
    metrica: "min",
  });
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{
        duration: 0.25,
        type: "spring",
        stiffness: 100,
      }}
    >
      <div className="max-md:flex max-md:items-center max-md:justify-center">
        <Breadcrumb items={breads} />
      </div>
      <nav className="flex justify-between items-center gap-2 max-md:flex-col max-md:gap-4 mt-2 mb-0">
        <div className="flex flex-col gap-1 max-md:items-center">
          <h3 className="font-medium text-left max-md:text-center">
            {title}
          </h3>
          <span className="text-surface-400 font-light text-left text-lg max-md:text-center">
            {subtitle}
          </span>
        </div>
        {showButtons && (
          <div className="flex gap-2 justify-center items-center max-md:w-full">
            {secondButtonProps && (
              <Button
                variant="secondary"
                fullWidth={!isMd}
                iconName={secondButtonProps.icon}
                onClick={secondButtonProps.onClick}
              >
                {secondButtonProps.text}
              </Button>
            )}
            <Button
              variant="cta"
              fullWidth={!isMd}
              iconName={mainButtonProps.icon}
              onClick={mainButtonProps.onClick}
            >
              {mainButtonProps.text}
            </Button>
          </div>
        )}
      </nav>
    </motion.div>
  );
}

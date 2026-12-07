import { motion } from "framer-motion";
import { FileQuestionMark } from "lucide-react";

type Props = {
  title: string;
  subtitle: string;
};

const TableEmptyComponent = ({
  title,
  subtitle,
}: Props) => {
  return (
    <motion.div
      className="w-full h-full min-h-[25dvh] flex items-center justify-center p-4 flex-col gap-2"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <FileQuestionMark
        size={48}
        className="text-surface-300"
      />
      <h5 className="text-surface-300">{title}</h5>
      <p>{subtitle}</p>
    </motion.div>
  );
};

export default TableEmptyComponent;

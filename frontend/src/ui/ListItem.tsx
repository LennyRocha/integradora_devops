import { motion } from "framer-motion";
type Props = {
  key: string | number;
  title: string;
  subtitle: string;
  description?: string;
  textComplement?: string;
  onClick?: () => void;
  rightContent?: React.ReactNode;
};

const ListItem = ({
  key,
  title,
  subtitle,
  description,
  textComplement,
  onClick,
  rightContent,
}: Props) => {
  const content = (
    <>
      {" "}
      <div className="flex items-center justify-between gap-1">
        <span className="text-xl text-left font-bold">{title}</span>
        {textComplement && (
          <span className="text-xs text-left font-extralight">
            {textComplement}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-1">
        <div className="flex flex-col items-center justify-start gap-1">
          <span className="text-md text-surface-400 text-left font-medium">
            {subtitle}
          </span>
          {description && (
            <div className="w-full flex items-center justify-between">
              <span className="text-sm text-surface-400 mt-0 text-left font-extralight">
                {description}
              </span>
            </div>
          )}
        </div>
        {rightContent && (
          <div className="flex items-center justify-end gap-1">
            {rightContent}
          </div>
        )}
      </div>
    </>
  );
  return onClick ? (
    <motion.button
      whileTap={{
        scale: 0.9,
      }}
      transition={{
        duration: 0.2,
      }}
      key={key}
      className="p-2 w-full flex flex-col gap-1 rounded hover:bg-background-800 transition-colors duration-200"
      onClick={onClick}
    >
      {content}
    </motion.button>
  ) : (
    <div
      key={key}
      className="p-2 w-full flex flex-col gap-1 rounded hover:bg-background-800 transition-colors duration-200"
    >
      {content}
    </div>
  );
};

export default ListItem;

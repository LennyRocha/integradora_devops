import React from "react";
import type { BitacoraType } from "../types/Bitacora";
import Avatar from "../../../ui/Avatar";
import { AnimatePresence, motion } from "framer-motion";
import Button from "../../../ui/Button";
import { ChevronDown } from "lucide-react";

type Props = {
  mov: BitacoraType;
};

const MotionChevron = motion.create(ChevronDown);

const BitacoraItem = ({ mov }: Props) => {
  const [show, setShow] = React.useState(false);
  return (
    <div>
      {" "}
      <div
        key={mov._id}
        className=" w-full flex flex-row gap-2 rounded hover:bg-background-800 transition-colors duration-200 items-center justify-content-between p-2"
        title={mov.accion}
      >
        <div className="shrink-0">
          <Avatar
            size={56}
            src={mov.usuario?.perfilFoto?.url}
            name={mov.usuario?.nombre}
          />
        </div>
        <div className="flex flex-col gap-1 items-start justify-center w-full">
          <span className="text-md text-left w-full truncate">
            {mov.usuario?.correo || "Usuario desconocido"}
          </span>
          <span className="text-surface-400 text-right text-sm shrink-0 font-light">
            {new Date(mov.createdAt).toLocaleString()}
          </span>
        </div>
        <Button
          iconButton
          onClick={() => setShow((prev) => !prev)}
        >
          <MotionChevron
            className="w-5 h-5"
            animate={{ rotate: show ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          />
        </Button>
      </div>
      <AnimatePresence>
        {show && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
            }}
            className="overflow-hidden bg-background-950 p-2"
          >
            <span className="text-surface-400 text-left text-sm line-clamp-2 font-extralight rounded">
              {mov.accion}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BitacoraItem;

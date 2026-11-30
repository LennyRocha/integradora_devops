import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  useEffect,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Button from "./Button";

type DialogProps = {
  open: boolean;
  children?: ReactNode;
  close?: () => void;
  closeButton?: boolean;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  title: string;
  confrimText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  isLoading: boolean;
};

const Dialog = ({
  open,
  children,
  close = () => {},
  closeButton = true,
  width,
  height,
  title,
  confrimText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  isLoading,
}: DialogProps) => {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    if (open)
      globalThis.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = "";
      globalThis.removeEventListener("keydown", handleEsc);
    };
  }, [open, close]);

  const dialog = (
    <AnimatePresence mode="wait">
      {open && (
        <motion.div
          layout
          className="fixed inset-0 p-2 m-0 border-none bg-black/50 flex flex-col justify-center items-center z-9999 "
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            layout
            onClick={(e: ReactMouseEvent<HTMLDivElement>) =>
              e.stopPropagation()
            }
            className="flex flex-col p-6 bg-background-900 rounded-sm text-text-primary overflow-hidden gap-2 xl:max-h-[60vh] shadow-2xl/50 border-surface-700 border"
            style={{
              width: width ?? "fit-content",
              height: height ?? "auto",
              maxWidth: "1000px",
              maxHeight: "calc(90vh - 1.2rem)",
              minWidth: "min(500px, 90vw)",
            }}
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="flex flex-col flex-1 min-h-0">
              <div className="w-full shrink-0 pb-4 flex flex-row justify-between items-center gap-2 border-b border-surface-600">
                <h4 className="text-lg font-semibold">
                  {title}
                </h4>
                {closeButton && (
                  <button
                    onClick={close}
                    aria-label="Cerrar modal"
                    title="Cerrar modal"
                    className="p-1 rounded-full hover:bg-background-800 transition duration-300 ease-out"
                  >
                    <X />
                  </button>
                )}
              </div>
              <div className="modal_body w-full overflow-y-auto flex-1 min-h-0 py-4 text-surface-400">
                {children}
              </div>
              <div className="w-full shrink-0 pt-4 border-t border-surface-600 flex justify-end">
                <Button
                  variant="tertiary"
                  onClick={() => {
                    if (!isLoading) close();
                  }}
                  extraClassName="text-primary-600"
                >
                  {cancelText}
                </Button>
                <Button
                  isWaiting={isLoading}
                  variant="tertiary"
                  onClick={onConfirm}
                  extraClassName="text-primary-600"
                >
                  {confrimText}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(dialog, document.body);
};

export default Dialog;

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type SectionProps = {
  children?: ReactNode;
};

function ModalHeader({ children }: Readonly<SectionProps>) {
  return (
    <div className="w-full shrink-0 border-b border-surface-700 pb-4 pr-10">
      {children}
    </div>
  );
}

function ModalBody({ children }: Readonly<SectionProps>) {
  return (
    <div className="modal-scrollbar w-full min-h-0 flex-1 overflow-y-auto py-4">
      {children}
    </div>
  );
}

function ModalFooter({ children }: Readonly<SectionProps>) {
  return (
    <div className="w-full shrink-0 border-t border-surface-700 pt-4 flex flex-wrap justify-end gap-2">
      {children}
    </div>
  );
}

type ModalProps = {
  open: boolean;
  children?: ReactNode;
  close?: () => void;
  closeButton?: boolean;
  closeButtonDirection?: "left" | "right";
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
};

type ModalComponent = ((
  props: Readonly<ModalProps>,
) => ReactElement | null) & {
  Header: typeof ModalHeader;
  Body: typeof ModalBody;
  Footer: typeof ModalFooter;
};

const Modal: ModalComponent = ({
  open,
  children,
  close,
  closeButton = true,
  closeButtonDirection = "right",
  width,
  height,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const previousActiveElement = document.activeElement;

    const focusableElements =
      modalRef.current?.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])',
      );

    (focusableElements?.[0] ?? modalRef.current)?.focus();

    return () => {
      (
        previousActiveElement as HTMLElement | null
      )?.focus();
    };
  }, [open]);

  const handleBackdropClick = (
    event: ReactMouseEvent<HTMLDivElement>,
  ) => {
    if (event.target === event.currentTarget) {
      close?.();
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-9999 flex items-center justify-center bg-black/60 p-2 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleBackdropClick}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative flex min-h-0 flex-col gap-2 overflow-hidden rounded-lg border border-surface-700 bg-background-900 p-4 text-surface-100 shadow-2xl sm:p-6"
            style={{
              width: width ?? "min(100%, 640px)",
              height: height ?? "auto",
              maxWidth: "100%",
              maxHeight: "calc(100dvh - 2rem)",
              minWidth: "min(320px, 90vw)",
            }}
            initial={{
              opacity: 0,
              y: 15,
              scale: 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 15,
              scale: 0.98,
            }}
            transition={{
              duration: 0.18,
              ease: "easeOut",
            }}
          >
            {closeButton && (
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar modal"
                title="Cerrar modal"
                className={`absolute top-4 z-10 rounded-md p-1.5 text-surface-400 transition-colors hover:bg-surface-800 hover:text-surface-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  closeButtonDirection === "left"
                    ? "left-4"
                    : "right-4"
                }`}
              >
                <X size={20} />
              </button>
            )}

            <div className="flex min-h-0 flex-1 flex-col">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

export default Modal;

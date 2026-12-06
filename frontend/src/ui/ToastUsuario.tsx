import { AnimatePresence, motion } from "framer-motion";
import { toast, type Toast } from "react-hot-toast";

type Props = {
  t: Toast;
  username: string;
  message: string;
  closeText?: string;
  foto?: string;
  onPress?: () => void;
};

const ToastUsuario = ({
  t,
  username,
  message,
  closeText = "Cerrar",
  foto,
  onPress,
}: Props) => {
  return (
    <AnimatePresence>
      {t.visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          className={`max-w-md w-full bg-background-800 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
        >
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="shrink-0 pt-0.5">
                {foto ? (
                  <img
                    className="h-10 w-10 rounded-full"
                    src={foto}
                    alt={`Foto de ${username}`}
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-content-center">
                    <h6 className="m-auto text-lg">
                      {" "}
                      {username.charAt(0).toUpperCase()}
                    </h6>
                  </div>
                )}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-surface-200 text-start">
                  {username}
                </p>
                <p className="mt-1 text-sm text-surface-400 text-start">
                  {message}
                </p>
              </div>
            </div>
          </div>
          <div className="flex border-l border-background-900">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                onPress?.();
              }}
              className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-surface-300 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600 underline"
            >
              {closeText}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ToastUsuario;

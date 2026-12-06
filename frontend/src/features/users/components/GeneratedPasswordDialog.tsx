import React from "react";
import Dialog from "../../../ui/Dialog";
import { MediumInput } from "../../../ui/Inputs";

type Props = {
  open: boolean;
  close: () => void;
  password: string;
};

export default function GeneratedPasswordDialog({
  open,
  close,
  password,
}: Readonly<Props>) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard
      .writeText(password)
      .then(() => {
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
        }, 2000);
      })
      .catch(console.error);
  };
  return (
    <Dialog
      open={open}
      close={close}
      onConfirm={close}
      title={"Contraseña generada"}
      isLoading={false}
    >
      <p>
        Copia la contraseña generada para el usuario, ya que no se podrá volver a ver después de cerrar este diálogo.
      </p>
      <MediumInput
        label="Contraseña"
        placeholder="Contraseña"
        readOnly
        value={password}
        icon={copied ? "check" : "copy"}
        onIconPress={handleCopy}
        fullWidth
      />
    </Dialog>
  );
}

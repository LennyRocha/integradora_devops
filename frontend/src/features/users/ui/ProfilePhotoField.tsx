/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import type Imagen from "../../../types/Imagen";
import DropZoneItem from "../../../ui/DropZoneItem";

type Props = {
  value: File | null;
  onChange: (file: File | null) => void;
  from?: "add" | "edit";
  currentImage?: string;
};

export default function ProfilePhotoField({
  value,
  onChange,
  from = "add",
  currentImage,
}: Readonly<Props>) {
  const [preview, setPreview] = useState<string>();

  useEffect(() => {
    if (!value) {
      setPreview(undefined);
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [value]);

  const img: Imagen = {
    url: value ?? currentImage,
    preview,
  };
  return (
    <div
      className={
        from === "add"
          ? "flex flex-row max-[425px]:flex-col justify-start items-center gap-4 w-full mb-2 max-[425px]:justify-center"
          : "flex flex-col justify-center items-center gap-4"
      }
    >
      <div
        className={
          from === "add"
            ? "h-32 w-32"
            : "min-sm:w-50 min-sm:h-50 w-37.5 h-37.5"
        }
      >
        <DropZoneItem
          dropType="profile"
          img={img}
          onDrop={(files) => onChange(files[0] ?? null)}
          onDelete={() => onChange(null)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <small className="text-sm font-medium text-surface-200 text-left max-[425px]:text-center">
          Foto de perfil (opcional)
        </small>
        <span className="text-xs text-surface-400 max-[425px]:text-center">
          JPG o PNG · Máximo 5 MB
        </span>
      </div>
    </div>
  );
}

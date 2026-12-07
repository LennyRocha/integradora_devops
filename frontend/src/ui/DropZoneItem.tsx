import type Imagen from "../types/Imagen";
import { useDropzone } from "react-dropzone";
import {  ImagePlus, Trash } from "lucide-react";

type Props = {
  img: Imagen;
  onDrop: (files: File[]) => void;
  onDelete: () => void;
  dropType: "profile" | "orden";
};

export default function DropZoneItem({
  img,
  onDrop,
  onDelete,
  dropType = "orden",
}: Readonly<Props>) {
  const { getRootProps, getInputProps, open } = useDropzone(
    {
      onDrop,
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
      },
      maxFiles: 1,
      maxSize: 5 * 1024 * 1024,
      multiple: false,
      noClick: true,
    },
  );

  const getImageSrc = (img: Imagen) => {
    if (!img?.url) return undefined;
    if (img.url instanceof File) return img.preview;
    return img.url;
  };

  const src = getImageSrc(img);

  return (
    <div
      {...getRootProps()}
      className={
        dropType === "orden"
          ? "w-full max-w-xs aspect-video min-h-37.5 h-full rounded-md overflow-hidden relative bg-transparent cursor-pointer border-2 border-dashed border-surface-400 flex items-center justify-center"
          : "w-full  max-w-62.5 max-h-62.5 aspect-square min-h-25 min-w-25 h-full rounded-[999px] relative bg-transparent cursor-pointer border-2 border-dashed border-surface-400 flex items-center justify-center"
      }
    >
      <input {...getInputProps()} />

      {src ? (
        <>
          <img
            src={src}
            className={`w-full h-full object-cover ${dropType === "orden" ? "rounded-md hover:scale-105 transition-transform duration-300" : "rounded-[999px]"}`}
            alt="Fotografía de perfil"
          />

          <div
            className={
              dropType === "orden"
                ? "flex gap-2 absolute top-1 right-1 z-999"
                : "flex gap-2 absolute -bottom-0.5 -right-0.5 z-999"
            }
          >
            <button
              type="button"
              aria-label="Cambiar imagen"
              title="Cambiar imagen"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                open();
              }}
              className="bg-surface-800 rounded-full p-2 text-white hover:bg-surface-700 transition-colors"
            >
              <ImagePlus size={20} />
            </button>

            <button
              aria-label="Quitar imagen"
              type="button"
              title="Quitar imagen"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete();
              }}
              className="bg-primary-600 rounded-full p-2 text-white hover:bg-primary-700 transition-colors"
            >
              <Trash size={20} />
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={open}
          className={`w-full h-full flex flex-col items-center justify-center text-text-secondary text-surface-500 hover:bg-background-950 transition-colors duration-300 ${dropType === "orden" ? "rounded-md" : "rounded-[999px]"}`}
        >
          <ImagePlus size={32} />
          <span className="text-xs">
            Agregar o arrastrar imagen
          </span>
        </button>
      )}
    </div>
  );
}

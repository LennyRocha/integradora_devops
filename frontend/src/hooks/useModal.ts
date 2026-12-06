import React from "react";

export default function useModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [id, setId] = React.useState<
    string | null
  >(null);

  const openModal = (id: string) => {
    setId(id);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setId(null);
  };

  return {
    isOpen,
    id,
    openModal,
    closeModal,
  };
}

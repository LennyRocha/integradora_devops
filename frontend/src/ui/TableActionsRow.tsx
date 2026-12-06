import React from "react";
import Button from "./Button";
import { Pencil } from "lucide-react";
import { CustomSwitch } from "./Inputs";

type Props = {
  active: boolean;
  onEdit: () => void;
  onToggleActive: (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  isLoadingEdit: boolean;
  isLoadingToggle: boolean;
};

const TableActionsRow = ({
  active,
  onEdit,
  onToggleActive,
  isLoadingEdit = false,
  isLoadingToggle = false,
}: Props) => {
  return (
    <div className="flex gap-2 justify-center items-center w-fit">
      <Button
        onClick={onEdit}
        iconButton
        variant="secondary"
        isWaiting={isLoadingEdit || isLoadingToggle}
      >
        <Pencil
          size={18}
          color="var(--color-surface-300)"
        />
      </Button>

      <div>
        <CustomSwitch
          checked={active}
          onChange={onToggleActive}
        />
      </div>
    </div>
  );
};

export default TableActionsRow;

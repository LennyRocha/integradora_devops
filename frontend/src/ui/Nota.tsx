import { StickyNote } from "lucide-react";

type Props = {
  nota: string;
};

const Nota = ({ nota }: Props) => {
  return (
    <div className="flex flex-row gap-1 items-center justify-start w-full">
      <StickyNote size={24} className="shrink-0" />
      <p className="text-left font-normal">{nota}</p>
    </div>
  );
};

export default Nota;

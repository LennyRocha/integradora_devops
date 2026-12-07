import CustomLink from "./Link";
import { ChevronRight } from "lucide-react";

export type Bread = {
  label: string;
  href: string;
  disabled?: boolean;
  readonly?: boolean;
};

type Props = {
  items: Bread[];
};

export default function Breadcrumb({
  items,
}: Readonly<Props>) {
  const lastIndex = items.length - 1;
  return (
    <div className="flex max-md:flex-wrap items-center justify-start gap-2 w-fit">
      {items.map((item, index) => (
        <div
          key={item.label}
          className="flex items-center gap-2 justify-center"
        >
          <CustomLink
            to={item.href}
            disabled={item.disabled ?? false}
            readonly={item.readonly ?? false}
          >
            {item.label}
          </CustomLink>
          {index !== lastIndex && (
            <ChevronRight
              size={16}
              color="var(--color-surface-400)"
            />
          )}
        </div>
      ))}
    </div>
  );
}

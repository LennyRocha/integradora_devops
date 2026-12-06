const SidebarItem = ({
  navigateFunc,
  icon,
  titile,
  isActive,
}: {
  navigateFunc: () => void;
  icon: React.ReactNode;
  titile: string;
  isActive: boolean;
}) => (
  <button
    className={`flex gap-2 justify-start items-center p-4 hover:bg-background-800 rounded-sm border-l-4 transition-colors duration-100  ${isActive ? "border-l-primary-600 text-primary-600 font-medium" : "border-l-transparent text-surface-400"}`}
    onClick={navigateFunc}
  >
    {icon} <p>{titile}</p>
  </button>
);

export default SidebarItem;

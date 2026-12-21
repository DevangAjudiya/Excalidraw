import { ReactNode } from "react";

export function IconButton({
  icon,
  onClick,
  activated = false,
  title,
}: {
  icon: ReactNode;
  onClick: () => void;
  activated?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
        activated
          ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
          : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
      }`}
    >
      {icon}
    </button>
  );
}

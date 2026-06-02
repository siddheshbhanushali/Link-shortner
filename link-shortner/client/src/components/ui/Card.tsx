import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  className,
  hover = false,
  onClick,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-xl bg-zinc-900 border border-zinc-800 p-5",
        hover &&
          "hover:border-zinc-700 hover:bg-zinc-800/50 cursor-pointer transition-all",
        className,
      )}
    >
      {children}
    </div>
  );
}

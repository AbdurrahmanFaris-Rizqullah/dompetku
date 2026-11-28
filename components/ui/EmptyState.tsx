import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({ icon: Icon, title, description, action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-6 text-center", className)}>
      <div className="w-16 h-16 rounded-2xl bg-[#EAF2FF] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-[#3478F6]" />
      </div>
      <h3 className="text-[#17243A] font-semibold text-base mb-1">{title}</h3>
      {description && <p className="text-[#8390A3] text-sm max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

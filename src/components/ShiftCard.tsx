import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ShiftType = "morning" | "afternoon" | "night" | "free";

export interface Shift {
  record_id?: string;
  id: string;
  employeeId: string;
  date: string;
  type: ShiftType;
  startTime: string;
  endTime: string;
}

interface ShiftCardProps {
  shift: Shift;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

const shiftLabels: Record<ShiftType, string> = {
  morning: "Früh",
  afternoon: "Spät",
  night: "Nacht",
  free: "Frei",
};

const shiftTimes: Record<ShiftType, string> = {
  morning: "06:00 - 14:00",
  afternoon: "14:00 - 22:00",
  night: "22:00 - 06:00",
  free: "—",
};

export function ShiftCard({ shift, onDelete, compact = false }: ShiftCardProps) {
  return (
    <div
      className={cn(
        "group relative animate-scale-in",
        compact ? "p-0" : "p-1"
      )}
    >
      <Badge
        variant={shift.type}
        className={cn(
          "w-full justify-between transition-all duration-200",
          compact ? "text-[10px] px-1.5 py-0.5" : "px-2 py-1.5"
        )}
      >
        <span className="flex flex-col items-start gap-0.5">
          <span className="font-semibold">{shiftLabels[shift.type]}</span>
          {!compact && (
            <span className="text-[10px] opacity-80">
              {shiftTimes[shift.type]}
            </span>
          )}
        </span>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="size-5 opacity-0 group-hover:opacity-100 transition-opacity -mr-1 hover:bg-foreground/10"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(shift.id);
            }}
          >
            <X className="size-3" />
          </Button>
        )}
      </Badge>
    </div>
  );
}

export { shiftLabels, shiftTimes };

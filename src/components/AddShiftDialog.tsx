import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type ShiftType, shiftLabels, shiftTimes } from "./ShiftCard";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface AddShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeName: string;
  date: Date;
  onConfirm: (type: ShiftType) => void;
}

const shiftTypes: ShiftType[] = ["morning", "afternoon", "night", "free"];

export function AddShiftDialog({
  open,
  onOpenChange,
  employeeName,
  date,
  onConfirm,
}: AddShiftDialogProps) {
  const [selectedType, setSelectedType] = useState<ShiftType>("morning");

  const handleConfirm = () => {
    onConfirm(selectedType);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schicht hinzufügen</DialogTitle>
          <DialogDescription>
            Schicht für <span className="font-medium text-foreground">{employeeName}</span> am{" "}
            <span className="font-medium text-foreground">
              {format(date, "EEEE, d. MMMM", { locale: de })}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 py-4">
          {shiftTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={cn(
                "flex flex-col items-start gap-1 p-4 rounded-xl border-2 transition-all duration-200",
                selectedType === type
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border hover:border-primary/40 hover:bg-muted/50"
              )}
            >
              <Badge variant={type} className="mb-1">
                {shiftLabels[type]}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {shiftTimes[type]}
              </span>
            </button>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleConfirm}>Hinzufügen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

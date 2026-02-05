import { Button } from "@/components/ui/button";
import { ShiftCard, type Shift, type ShiftType } from "./ShiftCard";
import { Plus, Trash2 } from "lucide-react";

export interface Employee {
  record_id?: string;
  id: string;
  name: string;
  role: string;
  color: string;
}

interface EmployeeRowProps {
  employee: Employee;
  shifts: Shift[];
  weekDates: Date[];
  onAddShift: (employeeId: string, date: Date) => void;
  onDeleteShift: (shiftId: string) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function EmployeeRow({
  employee,
  shifts,
  weekDates,
  onAddShift,
  onDeleteShift,
  onDeleteEmployee,
}: EmployeeRowProps) {
  const getShiftForDate = (date: Date): Shift | undefined => {
    const dateStr = date.toISOString().split("T")[0];
    return shifts.find((s) => s.date === dateStr && s.employeeId === employee.id);
  };

  return (
    <div className="grid grid-cols-[200px_repeat(7,1fr)] gap-2 items-center group animate-fade-in">
      {/* Employee info */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-card border shadow-sm transition-all duration-200 hover:shadow-md">
        <div
          className="size-10 rounded-full flex items-center justify-center text-sm font-semibold ring-2 ring-offset-2 ring-offset-background"
          style={{ backgroundColor: employee.color, color: "#fff", boxShadow: `0 0 0 2px ${employee.color}40` }}
        >
          {getInitials(employee.name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{employee.name}</p>
          <p className="text-xs text-muted-foreground truncate">{employee.role}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDeleteEmployee(employee.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      {/* Shifts for each day */}
      {weekDates.map((date) => {
        const shift = getShiftForDate(date);
        return (
          <div
            key={date.toISOString()}
            className="min-h-[60px] p-1 rounded-lg bg-muted/30 border border-transparent hover:border-primary/20 transition-all duration-200"
          >
            {shift ? (
              <ShiftCard shift={shift} onDelete={onDeleteShift} />
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="w-full h-full min-h-[52px] text-muted-foreground hover:text-primary hover:bg-primary/5 border-2 border-dashed border-transparent hover:border-primary/30 transition-all duration-200"
                onClick={() => onAddShift(employee.id, date)}
              >
                <Plus className="size-4" />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

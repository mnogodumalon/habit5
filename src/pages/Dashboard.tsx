import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployeeRow, type Employee } from "@/components/EmployeeRow";
import { type Shift, type ShiftType, shiftLabels } from "@/components/ShiftCard";
import { AddShiftDialog } from "@/components/AddShiftDialog";
import { AddEmployeeDialog } from "@/components/AddEmployeeDialog";
import { LivingAppsService } from "@/services/livingAppsService";
import type { Employees as EmployeesAPI, Shifts as ShiftsAPI } from "@/types/app";
import {
  addDays,
  startOfWeek,
  format,
  isToday,
} from "date-fns";
import { de } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  Users,
  Clock,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Transform API types to local types
const mapApiEmployee = (emp: EmployeesAPI): Employee => ({
  record_id: emp.record_id,
  id: emp.record_id,
  name: emp.fields.name || "",
  role: emp.fields.role || "",
  color: emp.fields.color || "#4A90D9",
});

const mapApiShift = (shift: ShiftsAPI): Shift => ({
  record_id: shift.record_id,
  id: shift.record_id,
  employeeId: shift.fields.employee_id || "",
  date: shift.fields.date || "",
  type: (shift.fields.shift_type as ShiftType) || "morning",
  startTime: shift.fields.start_time || "",
  endTime: shift.fields.end_time || "",
});

export default function Dashboard() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Dialog states
  const [addShiftDialog, setAddShiftDialog] = useState<{
    open: boolean;
    employeeId: string;
    date: Date;
  }>({ open: false, employeeId: "", date: new Date() });
  const [addEmployeeDialog, setAddEmployeeDialog] = useState(false);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [employeesData, shiftsData] = await Promise.all([
          LivingAppsService.getEmployees(),
          LivingAppsService.getShifts(),
        ]);
        setEmployees(employeesData.map(mapApiEmployee));
        setShifts(shiftsData.map(mapApiShift));
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Calculate week dates
  const weekStart = useMemo(
    () => startOfWeek(currentDate, { weekStartsOn: 1 }),
    [currentDate]
  );
  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  // Navigation
  const goToPreviousWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  const goToToday = () => setCurrentDate(new Date());

  // Stats
  const stats = useMemo(() => {
    const weekShifts = shifts.filter((s) =>
      weekDates.some((d) => format(d, "yyyy-MM-dd") === s.date)
    );
    const byType = weekShifts.reduce((acc, s) => {
      acc[s.type] = (acc[s.type] || 0) + 1;
      return acc;
    }, {} as Record<ShiftType, number>);

    return {
      total: weekShifts.length,
      morning: byType.morning || 0,
      afternoon: byType.afternoon || 0,
      night: byType.night || 0,
      free: byType.free || 0,
    };
  }, [shifts, weekDates]);

  // Handlers
  const handleAddShift = (employeeId: string, date: Date) => {
    const employee = employees.find((e) => e.id === employeeId);
    if (employee) {
      setAddShiftDialog({ open: true, employeeId, date });
    }
  };

  const handleConfirmAddShift = async (type: ShiftType) => {
    try {
      setActionLoading(true);
      const response = await LivingAppsService.createShift({
        employee_id: addShiftDialog.employeeId,
        date: format(addShiftDialog.date, "yyyy-MM-dd"),
        shift_type: type,
        start_time: "",
        end_time: "",
      });

      // Reload shifts
      const shiftsData = await LivingAppsService.getShifts();
      setShifts(shiftsData.map(mapApiShift));
    } catch (error) {
      console.error("Failed to add shift:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteShift = async (shiftId: string) => {
    try {
      setActionLoading(true);
      await LivingAppsService.deleteShift(shiftId);
      setShifts((prev) => prev.filter((s) => s.id !== shiftId));
    } catch (error) {
      console.error("Failed to delete shift:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddEmployee = async (name: string, role: string, color: string) => {
    try {
      setActionLoading(true);
      await LivingAppsService.createEmployee({
        name,
        role,
        color,
      });

      // Reload employees
      const employeesData = await LivingAppsService.getEmployees();
      setEmployees(employeesData.map(mapApiEmployee));
    } catch (error) {
      console.error("Failed to add employee:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      setActionLoading(true);

      // Delete all shifts for this employee
      const employeeShifts = shifts.filter((s) => s.employeeId === employeeId);
      await Promise.all(
        employeeShifts.map((s) => LivingAppsService.deleteShift(s.id))
      );

      // Delete employee
      await LivingAppsService.deleteEmployee(employeeId);

      setEmployees((prev) => prev.filter((e) => e.id !== employeeId));
      setShifts((prev) => prev.filter((s) => s.employeeId !== employeeId));
    } catch (error) {
      console.error("Failed to delete employee:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const selectedEmployee = employees.find(
    (e) => e.id === addShiftDialog.employeeId
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-4">
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="py-8">
              <div className="flex items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Laden...</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Schichtplaner</h1>
            <p className="text-muted-foreground mt-1">
              Verwalten Sie Schichten für Ihr Team
            </p>
          </div>
          <Button
            onClick={() => setAddEmployeeDialog(true)}
            className="gap-2"
            disabled={actionLoading}
          >
            {actionLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Mitarbeiter
          </Button>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="animate-slide-up">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{employees.length}</p>
                  <p className="text-xs text-muted-foreground">Mitarbeiter</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="animate-slide-up" style={{ animationDelay: "50ms" }}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-shift-morning/30 flex items-center justify-center">
                  <Clock className="size-5 text-shift-morning-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.morning}</p>
                  <p className="text-xs text-muted-foreground">Frühschichten</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-shift-afternoon/30 flex items-center justify-center">
                  <Clock className="size-5 text-shift-afternoon-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.afternoon}</p>
                  <p className="text-xs text-muted-foreground">Spätschichten</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="animate-slide-up" style={{ animationDelay: "150ms" }}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-shift-night/30 flex items-center justify-center">
                  <Clock className="size-5 text-shift-night-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.night}</p>
                  <p className="text-xs text-muted-foreground">Nachtschichten</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendar */}
        <Card className="animate-slide-up" style={{ animationDelay: "200ms" }}>
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="size-5" />
                Wochenübersicht
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Heute
                </Button>
                <Button variant="outline" size="icon" onClick={goToNextWeek}>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {format(weekStart, "d. MMMM", { locale: de })} –{" "}
              {format(addDays(weekStart, 6), "d. MMMM yyyy", { locale: de })}
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {/* Day headers */}
              <div className="grid grid-cols-[200px_repeat(7,1fr)] gap-2">
                <div />
                {weekDates.map((date) => (
                  <div
                    key={date.toISOString()}
                    className={cn(
                      "text-center p-2 rounded-lg transition-colors",
                      isToday(date)
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "bg-muted/50"
                    )}
                  >
                    <p className="text-xs uppercase">
                      {format(date, "EEE", { locale: de })}
                    </p>
                    <p className="text-lg font-semibold">{format(date, "d")}</p>
                  </div>
                ))}
              </div>

              {/* Employee rows */}
              {employees.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="size-12 mx-auto mb-4 opacity-50" />
                  <p>Keine Mitarbeiter vorhanden</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setAddEmployeeDialog(true)}
                  >
                    <Plus className="size-4 mr-2" />
                    Mitarbeiter hinzufügen
                  </Button>
                </div>
              ) : (
                employees.map((employee) => (
                  <EmployeeRow
                    key={employee.id}
                    employee={employee}
                    shifts={shifts}
                    weekDates={weekDates}
                    onAddShift={handleAddShift}
                    onDeleteShift={handleDeleteShift}
                    onDeleteEmployee={handleDeleteEmployee}
                  />
                ))
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t">
              <span className="text-sm text-muted-foreground">Legende:</span>
              {(["morning", "afternoon", "night", "free"] as ShiftType[]).map(
                (type) => (
                  <Badge key={type} variant={type}>
                    {shiftLabels[type]}
                  </Badge>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <AddShiftDialog
        open={addShiftDialog.open}
        onOpenChange={(open) =>
          setAddShiftDialog((prev) => ({ ...prev, open }))
        }
        employeeName={selectedEmployee?.name || ""}
        date={addShiftDialog.date}
        onConfirm={handleConfirmAddShift}
      />
      <AddEmployeeDialog
        open={addEmployeeDialog}
        onOpenChange={setAddEmployeeDialog}
        onConfirm={handleAddEmployee}
      />
    </div>
  );
}

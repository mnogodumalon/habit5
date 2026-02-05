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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (name: string, role: string, color: string) => void;
}

const roles = [
  "Schichtleiter",
  "Facharbeiter",
  "Auszubildender",
  "Praktikant",
  "Aushilfe",
];

const colors = [
  { name: "Blau", value: "#4A90D9" },
  { name: "Grün", value: "#4DB6AC" },
  { name: "Orange", value: "#FF8A65" },
  { name: "Lila", value: "#9575CD" },
  { name: "Rosa", value: "#F06292" },
  { name: "Türkis", value: "#26C6DA" },
];

export function AddEmployeeDialog({
  open,
  onOpenChange,
  onConfirm,
}: AddEmployeeDialogProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState(roles[0]);
  const [color, setColor] = useState(colors[0].value);

  const handleConfirm = () => {
    if (name.trim()) {
      onConfirm(name.trim(), role, color);
      setName("");
      setRole(roles[0]);
      setColor(colors[0].value);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mitarbeiter hinzufügen</DialogTitle>
          <DialogDescription>
            Fügen Sie einen neuen Mitarbeiter zum Schichtplan hinzu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Max Mustermann"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Rolle</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Farbe</Label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className="size-8 rounded-full transition-all duration-200 ring-offset-2 ring-offset-background hover:scale-110"
                  style={{
                    backgroundColor: c.value,
                    boxShadow:
                      color === c.value
                        ? `0 0 0 2px var(--ring), 0 0 0 4px ${c.value}40`
                        : "none",
                  }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleConfirm} disabled={!name.trim()}>
            Hinzufügen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

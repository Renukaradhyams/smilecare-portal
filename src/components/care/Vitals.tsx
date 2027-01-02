import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const FIELDS = [
  ["systolic", "BP upper", "mmHg"], ["diastolic", "BP lower", "mmHg"], ["pulse", "Pulse", "per min"], ["temperature", "Temperature", "°F"],
  ["spo2", "Oxygen", "%"], ["sugar", "Blood sugar", "mg/dL"], ["weight", "Weight", "kg"], ["height", "Height", "cm"],
];

export const vitalsText = (v: any): string => !v ? "" : [
  v.systolic && `BP ${v.systolic}/${v.diastolic}`, v.pulse && `Pulse ${v.pulse}`, v.temperature && `Temp ${v.temperature}°F`,
  v.spo2 && `Oxygen ${v.spo2}%`, v.sugar && `Sugar ${v.sugar}`, v.weight && `Weight ${v.weight} kg`, v.height && `Height ${v.height} cm`,
].filter(Boolean).join(" · ");

export function VitalsDialog({ visit, onClose, onSaved }: { visit: any; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(([k]) => [k, String(visit.vitals?.[k] ?? "")])));
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { await api.saveVitals(visit.id, form); toast({ title: "Vitals saved" }); onSaved(); onClose(); }
    catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
    finally { setBusy(false); }
  };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Vitals for {visit.patientName}</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <p className="text-sm text-muted-foreground">Fill in only what you measured.</p>
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map(([k, label, unit]) => (
              <div key={k} className="space-y-1.5"><Label htmlFor={`v-${k}`}>{label} ({unit})</Label>
                <Input id={`v-${k}`} type="number" inputMode="decimal" step={["temperature", "weight", "height"].includes(k) ? "0.1" : "1"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="rounded-xl" /></div>
            ))}
          </div>
          <Button type="submit" disabled={busy} className="w-full rounded-xl">Save vitals</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function VitalsHistory({ vitals }: { vitals: any[] }) {
  if (!vitals?.length) return <p className="p-8 text-center text-muted-foreground">No vitals recorded</p>;
  return <div className="divide-y">{vitals.map((v) => <div key={v.appointmentId} className="p-4"><p className="font-medium">{vitalsText(v)}</p><p className="text-sm text-muted-foreground">{v.date}{v.recordedBy ? ` · ${v.recordedBy}` : ""}</p></div>)}</div>;
}

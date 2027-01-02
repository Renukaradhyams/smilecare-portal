import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api, ApiError } from "@/lib/api";

const select = "w-full h-11 rounded-xl border bg-background px-3 text-sm";
const TYPES = ["Consultation", "Follow-up", "General Checkup", "Emergency pain", "Cleaning", "Root Canal", "Tooth Extraction", "Other"];

export function WalkInDialog({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const { toast } = useToast();
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<any>(null);
  const [form, setForm] = useState({ patientName: "", patientPhone: "", age: "", gender: "", doctorId: "", treatmentType: TYPES[0], problem: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.getPatients().then(setPatients).catch(() => {}); api.getDoctors().then(setDoctors).catch(() => {}); }, []);

  const found = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q.length < 2 ? [] : patients.filter((p) => `${p.name} ${p.phone || ""} ${p.id}`.toLowerCase().includes(q)).slice(0, 5);
  }, [search, patients]);

  const save = async (anyway = false) => {
    setBusy(true);
    try {
      const r = await api.addWalkIn({ ...form, ...(chosen ? { patientId: chosen.id } : {}), anyway });
      toast({ title: r.message }); onAdded(); onClose();
    } catch (err: any) {
      if (err instanceof ApiError && err.message.endsWith("Add the patient anyway?") && confirm(err.message)) return save(true);
      toast({ title: "Not added", description: err.message, variant: "destructive" });
    } finally { setBusy(false); }
  };
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="rounded-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Walk-in patient</DialogTitle></DialogHeader>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
          {chosen ? (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-primary/10 p-3"><div><p className="font-semibold">{chosen.name}</p><p className="text-sm">{chosen.id} · {chosen.phone || "no phone"}</p></div><Button type="button" size="sm" variant="outline" onClick={() => setChosen(null)}>Change</Button></div>
          ) : <>
            <div className="space-y-1.5"><Label htmlFor="ws">Been here before? Search name or phone</Label><Input id="ws" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-xl" />
              {found.map((p) => <button type="button" key={p.id} onClick={() => setChosen(p)} className="block w-full text-left rounded-lg border px-3 py-2 text-sm hover:bg-muted"><strong>{p.name}</strong> · {p.phone || "no phone"} · {p.id}</button>)}</div>
            <p className="text-sm font-medium border-t pt-3">New patient</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label htmlFor="wn">Name</Label><Input id="wn" required value={form.patientName} onChange={set("patientName")} className="rounded-xl" /></div>
              <div className="space-y-1.5"><Label htmlFor="wp">Phone</Label><Input id="wp" required type="tel" value={form.patientPhone} onChange={set("patientPhone")} className="rounded-xl" /></div>
              <div className="space-y-1.5"><Label htmlFor="wa">Age</Label><Input id="wa" type="number" min="0" max="120" value={form.age} onChange={set("age")} className="rounded-xl" /></div>
              <div className="space-y-1.5"><Label htmlFor="wg">Gender</Label><select id="wg" className={select} value={form.gender} onChange={set("gender")}><option value="">Not given</option>{["Male", "Female", "Other"].map((g) => <option key={g}>{g}</option>)}</select></div>
            </div>
          </>}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="wd">Doctor</Label><select id="wd" required className={select} value={form.doctorId} onChange={set("doctorId")}><option value="">Choose</option>{doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="wt">Visit for</Label><select id="wt" className={select} value={form.treatmentType} onChange={set("treatmentType")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="wq">Problem (optional)</Label><Input id="wq" value={form.problem} onChange={set("problem")} className="rounded-xl" /></div>
          <Button type="submit" disabled={busy} className="w-full rounded-xl h-11">Give token</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

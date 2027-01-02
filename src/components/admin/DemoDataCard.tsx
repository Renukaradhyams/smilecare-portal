import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

// Shown only while the demo logins are on.
export function DemoDataCard() {
  const { toast } = useToast();
  const [available, setAvailable] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.canLoadDemoData().then(setAvailable).catch(() => {}); }, []);
  if (!available) return null;
  const load = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { const r = await api.loadDemoData(typed); setTyped(""); toast({ title: r.message, description: `${r.patients} patients, ${r.appointments} visits and ${r.bills} bills` }); }
    catch (err: any) { toast({ title: "Not loaded", description: err.message, variant: "destructive" }); }
    finally { setBusy(false); }
  };
  return (
    <section className="bg-card border border-destructive/40 rounded-2xl p-6">
      <h2 className="text-lg font-semibold">Load demo data</h2>
      <p className="text-sm text-muted-foreground mt-1 mb-4">Deletes every patient, visit, prescription, bill, file and message, then adds a sample clinic dated around today. Doctors, staff logins, medicines, prices and settings stay. Use it before showing a demo. Never use it in a real clinic.</p>
      <form onSubmit={load} className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5"><Label htmlFor="dd-confirm">Type DELETE to confirm</Label><Input id="dd-confirm" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className="rounded-xl" /></div>
        <Button type="submit" variant="destructive" disabled={busy || typed !== "DELETE"} className="rounded-xl">{busy ? "Loading..." : "Delete all and load demo data"}</Button>
      </form>
    </section>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { closedDaysText } from "@/lib/clinic";
import { todayIST } from "@/lib/dates";
import { roleFromPath } from "@/lib/session";

const EMPTY = { doctorId: "", fromDate: "", toDate: "", reason: "" };

export default function Leave({ layout: Layout }: { layout: any }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[] | null>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [affected, setAffected] = useState<any[]>([]);
  const role = roleFromPath();

  const load = useCallback(() => api.getClosures().then(setRows).catch((err) => {
    setRows([]);
    toast({ title: "Could not load", description: err.message, variant: "destructive" });
  }), [toast]);
  useEffect(() => { load(); api.getDoctors().then(setDoctors).catch(() => {}); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await api.addClosure({ ...form, toDate: form.toDate || form.fromDate });
      setAffected(r.affected);
      setForm(EMPTY);
      toast({ title: "Saved", description: "These days can no longer be booked" });
      load();
    } catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
  };
  const remove = async (row: any) => {
    if (!confirm("Open these days for booking again?")) return;
    try { await api.removeClosure(row.id); load(); }
    catch (err: any) { toast({ title: "Not removed", description: err.message, variant: "destructive" }); }
  };

  return (
    <Layout title="Holidays and leave" subtitle="Days that cannot be booked">
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={save} className="bg-card border rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold">Add days</h2>
          <div className="space-y-1.5"><Label htmlFor="lw">Who is away?</Label>
            <select id="lw" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} className="w-full h-11 rounded-xl border bg-background px-3 text-sm">
              <option value="">Whole clinic (holiday)</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="lf">First day</Label><Input id="lf" type="date" required min={todayIST()} value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} className="rounded-xl" /></div>
            <div className="space-y-1.5"><Label htmlFor="lt">Last day</Label><Input id="lt" type="date" min={form.fromDate || todayIST()} value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} className="rounded-xl" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="lr">Reason (patients see this for clinic holidays)</Label><Input id="lr" maxLength={120} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="rounded-xl" /></div>
          <Button type="submit" className="w-full rounded-xl">Save</Button>
          <p className="text-sm text-muted-foreground">Closed every week: {closedDaysText() || "no days"}. {role === "admin" ? <Link className="text-primary underline" to="/admin/settings">Change in Settings</Link> : "An admin can change this in Settings."}</p>
        </form>
        <div className="lg:col-span-2 space-y-5">
          {!!affected.length && (
            <section role="alert" className="border border-amber-300 bg-amber-50 text-amber-950 rounded-2xl p-5">
              <h2 className="font-semibold">{affected.length} booked visit(s) need to be moved</h2>
              <p className="text-sm mb-3">They are still booked on the days you just closed.</p>
              <ul className="text-sm space-y-1">{affected.map((a) => <li key={a.id}>{a.date}, {a.timeSlot}: {a.patientName} ({a.patientPhone || "no phone"}) with {a.doctorName}</li>)}</ul>
              <Link to={`/${role}/appointments`} className="inline-block mt-3 font-semibold underline">Open appointments</Link>
            </section>
          )}
          <div className="bg-card border rounded-2xl divide-y">
            {rows?.map((r) => (
              <div key={r.id} className="p-4 flex items-center gap-4">
                <CalendarOff className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{r.doctorName || "Whole clinic"}</p>
                  <p className="text-sm text-muted-foreground">{r.fromDate === r.toDate ? r.fromDate : `${r.fromDate} to ${r.toDate}`}{r.reason ? ` · ${r.reason}` : ""}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive" aria-label={`Remove ${r.doctorName || "clinic holiday"} ${r.fromDate}`} onClick={() => remove(r)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            {!rows?.length && <p className="p-10 text-center text-muted-foreground">{rows ? "No holidays or leave planned" : "Loading..."}</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { PortalLoginCard } from "@/components/staff/PortalLoginCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PatientFiles } from "@/components/care/PatientFiles";
import { PrescriptionSheet } from "@/components/care/PrescriptionSheet";
import { VitalsHistory } from "@/components/care/Vitals";
import { useToast } from "@/hooks/use-toast";
import { getStatusColor } from "@/config/treatmentColors";
import { api } from "@/lib/api";
import { doctorTitle, rupees } from "@/lib/dates";

const FIELDS = [["name", "Name", "text"], ["phone", "Phone", "tel"], ["email", "Email", "email"], ["age", "Age", "number"], ["bloodGroup", "Blood group", "text"], ["emergencyContact", "Emergency contact", "tel"], ["address", "Address", "text"]];
const TABS = ["Visits", "Prescriptions", "Files", "Vitals", "Medical history", "Bills"];
const select = "w-full h-10 rounded-xl border bg-background px-3 text-sm";

export default function AdminPatientProfile() {
  const { id = "" } = useParams();
  const { toast } = useToast();
  const [record, setRecord] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [doctors, setDoctors] = useState<any[]>([]);
  const [tab, setTab] = useState(TABS[0]);
  const [error, setError] = useState("");
  const [sheet, setSheet] = useState<any>(null);
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await api.getFullPatientHistory(id);
      setRecord(r);
      setForm(Object.fromEntries([...FIELDS.map((f) => f[0]), "gender", "assignedDoctor", "status", "isSentinel"].map((k) => [k, r.patient[k] ?? ""])));
    } catch (err: any) { setError(err.message); }
  }, [id]);
  useEffect(() => { load(); api.getDoctors().then(setDoctors).catch(() => {}); }, [load]);

  const run = async (work: () => Promise<any>, done: string) => {
    try { await work(); toast({ title: done }); await load(); return true; }
    catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); return false; }
  };

  const back = <Link to="/admin/patients" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-5"><ArrowLeft className="w-4 h-4" /> All patients</Link>;
  if (!record) return <AdminLayout title="Patient">{back}<p className="text-muted-foreground">{error || "Loading..."}</p></AdminLayout>;

  const { patient, appointments, prescriptions, medicalHistory, invoices, files, vitals } = record;
  const empty = (list: any[], text: string) => !list.length && <p className="p-8 text-center text-muted-foreground">{text}</p>;

  return (
    <AdminLayout title={patient.name} subtitle={`${patient.id} · Registered ${patient.registeredDate || "date not known"}`}>
      {back}
      {!!patient.isSentinel && <p className="mb-5 rounded-xl bg-destructive/10 text-destructive px-4 py-3 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> Medical alert: check the history before treatment</p>}
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <form onSubmit={(e) => { e.preventDefault(); run(() => api.updatePatient(id, form), "Patient updated"); }} className="bg-card border rounded-2xl p-5 space-y-3">
            <h2 className="font-semibold">Details</h2>
            {FIELDS.map(([k, label, type]) => <div key={k} className="space-y-1.5"><Label htmlFor={k}>{label}</Label><Input id={k} type={type} required={k === "name"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="rounded-xl" /></div>)}
            <div className="space-y-1.5"><Label htmlFor="gender">Gender</Label><select id="gender" className={select} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option value="">Not given</option>{["Male", "Female", "Other"].map((g) => <option key={g}>{g}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="ad">Doctor</Label><select id="ad" className={select} value={form.assignedDoctor} onChange={(e) => setForm({ ...form, assignedDoctor: e.target.value })}><option value="">Not assigned</option>{doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="st">Status</Label><select id="st" className={select} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Inactive</option></select></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="w-4 h-4 accent-primary" checked={!!form.isSentinel} onChange={(e) => setForm({ ...form, isSentinel: e.target.checked })} /> Show a medical alert</label>
            <Button type="submit" className="w-full rounded-xl">Save details</Button>
          </form>
          <PortalLoginCard key={patient.id} patient={patient} />
        </div>
        <div className="lg:col-span-2 min-w-0">
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3">{TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium ${tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t}</button>)}</div>
          <div className="bg-card border rounded-2xl divide-y">
            {tab === "Visits" && <>{appointments.map((a: any) => { const c = getStatusColor(a.status); return (
              <div key={a.id} className="p-4 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[180px]"><p className="font-medium">{a.treatmentType}</p><p className="text-sm text-muted-foreground">{doctorTitle(a.doctorName)} · {a.date}, {a.timeSlot}</p>{a.notes && <p className="text-sm mt-1">{a.notes}</p>}</div><span className={`text-sm rounded-lg px-2.5 py-1 ${c.bg} ${c.text}`}>{a.status}</span></div>
            ); })}{empty(appointments, "No visits yet")}</>}
            {tab === "Prescriptions" && <>{prescriptions.map((rx: any) => (
              <div key={rx.id} className="p-4"><p className="font-medium">{doctorTitle(rx.doctorName)} · {rx.date}</p>{rx.diagnosis && <p className="text-sm">Diagnosis: {rx.diagnosis}</p>}{rx.treatmentPlan && <p className="text-sm">Plan: {rx.treatmentPlan}</p>}<p className="text-sm text-muted-foreground">{rx.medicines.map((m: any) => `${m.name} × ${m.quantity}`).join(", ")}</p>{rx.followUpDate && <p className="text-sm">Come back on {rx.followUpDate}</p>}<Button size="sm" variant="outline" className="rounded-lg mt-2" onClick={() => setSheet(rx)}>Open and print</Button></div>
            ))}{empty(prescriptions, "No prescriptions yet")}</>}
            {tab === "Files" && <PatientFiles patientId={id} files={files} onChange={load} />}
            {tab === "Vitals" && <VitalsHistory vitals={vitals} />}
            {tab === "Medical history" && <>
              <form className="p-4 grid sm:grid-cols-[1fr_1fr_auto] gap-3" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.addMedicalHistory(id, { condition, notes }), "Record added")) { setCondition(""); setNotes(""); } }}>
                <Input aria-label="Condition or allergy" required placeholder="Condition or allergy" value={condition} onChange={(e) => setCondition(e.target.value)} className="rounded-xl" />
                <Input aria-label="Notes" placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="rounded-xl" />
                <Button type="submit" variant="outline" className="rounded-xl">Add</Button>
              </form>
              {medicalHistory.map((r: any) => <div key={r.id} className="p-4"><p className="font-medium">{r.condition}</p><p className="text-sm text-muted-foreground">{r.date}{r.notes ? ` · ${r.notes}` : ""}</p></div>)}{empty(medicalHistory, "No medical history recorded")}</>}
            {tab === "Bills" && <>{invoices.map((i: any) => <div key={i.id} className="p-4 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[180px]"><p className="font-medium">{i.description}</p><p className="text-sm text-muted-foreground">{i.id} · {i.date}</p></div><p className="font-semibold">{rupees(i.amount)}</p><span className="text-sm rounded-lg bg-muted px-2.5 py-1">{i.status}</span></div>)}{empty(invoices, "No bills yet")}</>}
          </div>
        </div>
      </div>
      {sheet && <PrescriptionSheet rx={sheet} patient={patient} vitals={vitals} onClose={() => setSheet(null)} />}
    </AdminLayout>
  );
}

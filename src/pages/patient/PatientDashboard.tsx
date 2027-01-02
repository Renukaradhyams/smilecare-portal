import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, CalendarPlus, FileText, FolderOpen, HeartPulse, LogOut, Receipt, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChangePassword } from "@/components/ChangePassword";
import { SEOHead } from "@/components/SEOHead";
import { PatientFiles } from "@/components/care/PatientFiles";
import { PrescriptionSheet } from "@/components/care/PrescriptionSheet";
import { UpiQr } from "@/components/care/UpiQr";
import { VitalsHistory } from "@/components/care/Vitals";
import { upiLink } from "@/lib/share";
import { useToast } from "@/hooks/use-toast";
import { getStatusColor } from "@/config/treatmentColors";
import { api } from "@/lib/api";
import { clinic, telLink } from "@/lib/clinic";
import { doctorTitle, rupees, todayIST } from "@/lib/dates";
import { clearSession } from "@/lib/session";

const TABS = [
  { id: "visits", label: "Appointments", icon: CalendarDays }, { id: "prescriptions", label: "Prescriptions", icon: FileText },
  { id: "files", label: "Reports", icon: FolderOpen }, { id: "bills", label: "Bills", icon: Receipt }, { id: "medical", label: "Medical records", icon: HeartPulse }, { id: "account", label: "My details", icon: UserRound },
];
const card = "bg-card border rounded-2xl p-5";
const Empty = ({ children }: { children: string }) => <p className="bg-card border rounded-2xl p-10 text-center text-muted-foreground">{children}</p>;

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState("visits");
  const [record, setRecord] = useState<any>(null);
  const [sheet, setSheet] = useState<any>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => api.getMyRecord().then(setRecord).catch((err) => setError(err.message)), []);
  useEffect(() => { load(); }, [load]);

  const cancel = async (a: any) => {
    if (!confirm(`Cancel your appointment on ${a.date}, ${a.timeSlot}?`)) return;
    try { await api.cancelMyAppointment(a.id); toast({ title: "Appointment cancelled" }); load(); }
    catch (err: any) { toast({ title: "Not cancelled", description: err.message, variant: "destructive" }); }
  };

  if (!record) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">{error || "Loading..."}</div>;

  const { patient, appointments, prescriptions, invoices, medicalHistory, files, vitals } = record;
  const active = (a: any) => ["Scheduled", "Waiting", "In Progress"].includes(a.status) && a.date >= todayIST();
  const upcoming = appointments.filter(active).reverse();
  const past = appointments.filter((a: any) => !active(a));
  const due = invoices.filter((i: any) => i.status === "Pending").reduce((s: number, i: any) => s + i.balance, 0);

  const visit = (a: any) => {
    const c = getStatusColor(a.status);
    return (
      <article key={a.id} className={`${card} flex flex-wrap items-center gap-4`}>
        <div className="flex-1 min-w-[200px]">
          <p className="font-semibold">{a.treatmentType}</p>
          <p className="text-sm text-muted-foreground">{doctorTitle(a.doctorName)} · {a.id}</p>
          <p className="text-sm">{a.date}, {a.timeSlot}</p>
        </div>
        {a.tokenNumber && a.status !== "Completed" && <p className="font-bold text-primary">Token {a.tokenNumber}</p>}
        <span className={`text-sm font-medium rounded-lg px-2.5 py-1 ${c.bg} ${c.text}`}>{a.status}</span>
        {a.status === "Scheduled" && active(a) && <Button size="sm" variant="outline" className="rounded-lg text-destructive" onClick={() => cancel(a)}>Cancel</Button>}
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="My dashboard" description="Your appointments, prescriptions and bills" />
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="container-custom h-16 flex items-center justify-between gap-4">
          <Link to="/" className="font-bold truncate">{clinic.clinicName}</Link>
          <Button variant="ghost" onClick={() => { clearSession("patient"); navigate("/patient/login"); }}><LogOut className="w-4 h-4 mr-2" /> Log out</Button>
        </div>
      </header>
      <main className="container-custom py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div><h1 className="text-2xl md:text-3xl font-bold">Hello, {patient.name}</h1><p className="text-muted-foreground">Patient ID {patient.id}</p></div>
          <Link to="/appointment"><Button className="rounded-xl h-11"><CalendarPlus className="w-4 h-4 mr-2" /> Book appointment</Button></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[["Upcoming", upcoming.length], ["Visits done", past.filter((a: any) => a.status === "Completed").length], ["Prescriptions", prescriptions.length], ["To pay", rupees(due)]].map(([l, v]) => (
            <div key={l} className={card}><p className="text-sm text-muted-foreground">{l}</p><p className="text-2xl font-bold">{v}</p></div>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "visits" && <div className="space-y-3">
          <h2 className="text-lg font-semibold">Upcoming</h2>
          {upcoming.length ? upcoming.map(visit) : <Empty>No upcoming appointments</Empty>}
          <h2 className="text-lg font-semibold pt-4">Past</h2>
          {past.length ? past.map(visit) : <Empty>No past visits yet</Empty>}
        </div>}
        {tab === "prescriptions" && <div className="space-y-3">
          {prescriptions.map((rx: any) => (
            <article key={rx.id} className={card}>
              <p className="font-semibold">{doctorTitle(rx.doctorName)} · {rx.date}</p>
              {rx.diagnosis && <p className="text-sm mt-2"><span className="text-muted-foreground">Diagnosis:</span> {rx.diagnosis}</p>}
              {rx.treatmentPlan && <p className="text-sm mt-1"><span className="text-muted-foreground">Treatment plan:</span> {rx.treatmentPlan}</p>}
              {!!rx.medicines.length && <ul className="mt-3 divide-y border rounded-xl">
                {rx.medicines.map((m: any, i: number) => <li key={i} className="px-4 py-2 text-sm flex justify-between gap-4"><span className="font-medium">{m.name}</span><span className="text-muted-foreground text-right">{[m.dosage, m.duration].filter(Boolean).join(", ")}</span></li>)}
              </ul>}
              {rx.followUpDate && <p className="text-sm mt-3 font-medium">Come back on {rx.followUpDate}</p>}
              <Button size="sm" variant="outline" className="rounded-lg mt-3" onClick={() => setSheet(rx)}>Open and print</Button>
            </article>
          ))}
          {!prescriptions.length && <Empty>No prescriptions yet</Empty>}
        </div>}
        {tab === "files" && <div className={card.replace(" p-5", "")}><PatientFiles files={files} /></div>}
        {tab === "bills" && <div className="space-y-3">
          {invoices.map((i: any) => (
            <article key={i.id} className={`${card} flex flex-wrap items-center gap-4`}>
              <div className="flex-1 min-w-[200px]"><p className="font-semibold">{i.description}</p><p className="text-sm text-muted-foreground">{i.id} · {i.date}</p></div>
              <p className="font-bold">{rupees(i.amount)}</p><span className="text-sm rounded-lg bg-muted px-2.5 py-1">{i.status === "Pending" && i.paidAmount > 0 ? "Part paid" : i.status}</span>
              {i.balance > 0 && <div className="basis-full border-t pt-3"><p className="text-sm font-medium">{rupees(i.balance)} to pay</p>{clinic.upiId && <><a href={upiLink(i.balance, i.id)} className="md:hidden inline-flex items-center h-10 px-4 mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">Pay by UPI</a><div className="hidden md:block mt-3 w-fit"><UpiQr amount={i.balance} note={i.id} /></div><p className="text-sm text-muted-foreground mt-2">The bill shows as paid after reception confirms the money.</p></>}</div>}
            </article>
          ))}
          {!invoices.length && <Empty>No bills</Empty>}
        </div>}
        {tab === "medical" && <div className="space-y-3">
          {!!vitals.length && <div className={card.replace(" p-5", "")}><h2 className="font-semibold p-4 border-b">Vitals</h2><VitalsHistory vitals={vitals} /></div>}
          {medicalHistory.map((r: any) => <article key={r.id} className={card}><p className="font-semibold">{r.condition}</p><p className="text-sm text-muted-foreground">{r.date}</p>{r.notes && <p className="text-sm mt-2">{r.notes}</p>}</article>)}
          {!medicalHistory.length && <Empty>No medical records yet</Empty>}
        </div>}
        {tab === "account" && <div className="grid md:grid-cols-2 gap-4">
          <section className={card}>
            <h2 className="text-lg font-semibold mb-3">My details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {[["Phone", patient.phone], ["Email", patient.email], ["Age", patient.age], ["Gender", patient.gender], ["Blood group", patient.bloodGroup], ["Address", patient.address]].map(([l, v]) => (
                <div key={l} className="contents"><dt className="text-muted-foreground">{l}</dt><dd className="break-words">{v || "Not given"}</dd></div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground mt-4">Something wrong? Call <a href={telLink()} className="text-primary">{clinic.phone}</a> and we will correct it.</p>
          </section>
          <section className={card}><h2 className="text-lg font-semibold mb-4">Change password</h2><ChangePassword role="patient" /></section>
        </div>}
      </main>
      {sheet && <PrescriptionSheet rx={sheet} patient={patient} vitals={vitals} onClose={() => setSheet(null)} />}
    </div>
  );
}

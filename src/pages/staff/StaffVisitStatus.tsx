import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle, Megaphone, Play, RotateCcw, Tv, UserCheck, UserPlus, UserX, XCircle, HeartPulse } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { doctorTitle } from "@/lib/dates";
import { VitalsDialog, vitalsText } from "@/components/care/Vitals";
import { WalkInDialog } from "@/components/care/WalkInDialog";
import { WhatsAppButton } from "@/components/care/WhatsAppButton";

const COLUMNS = [
  { status: "Scheduled", title: "Booked today", hint: "Press Arrived when the patient comes in", dot: "bg-blue-500" },
  { status: "Waiting", title: "Waiting room", hint: "Has a token number", dot: "bg-amber-500" },
  { status: "In Progress", title: "With doctor", hint: "Being treated now", dot: "bg-sky-500" },
  { status: "Completed", title: "Completed", hint: "Finished today", dot: "bg-emerald-500" },
];

export default function StaffVisitStatus() {
  const { toast } = useToast();
  const [queue, setQueue] = useState<any[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);
  const [walkIn, setWalkIn] = useState(false);
  const [vitalsFor, setVitalsFor] = useState<any>(null);
  const [busyId, setBusyId] = useState("");

  const refresh = useCallback(async () => {
    try {
      setQueue(await api.getLiveQueue());
      setUpdatedAt(new Date());
      setFailed(false);
    } catch { setFailed(true); }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  const act = async (id: string, work: () => Promise<any>, done: (r: any) => string) => {
    setBusyId(id);
    try {
      const r = await work();
      toast({ title: done(r) });
      await refresh();
    } catch (err: any) {
      toast({ title: "Could not update", description: err.message, variant: "destructive" });
    } finally { setBusyId(""); }
  };
  const setStatus = (a: any, status: string, text?: (r: any) => string) =>
    act(a.id, () => api.updateAppointmentStatus(a.id, status), text || (() => `${a.patientName}: ${status}`));
  const call = (a: any) => act(a.id, () => api.callPatient(a.id), () => `Calling token ${a.tokenNumber}`);

  const buttons = (a: any) => {
    const props = { size: "sm" as const, disabled: busyId === a.id, className: "rounded-lg" };
    switch (a.status) {
      case "Scheduled": return <>
        <Button {...props} onClick={() => setStatus(a, "Waiting", (r) => `${a.patientName} checked in. Token ${r.data.tokenNumber}`)}><UserCheck className="w-4 h-4 mr-1" /> Arrived</Button>
        <Button {...props} variant="outline" onClick={() => setStatus(a, "No Show")}><UserX className="w-4 h-4 mr-1" /> No show</Button>
        <Button {...props} variant="ghost" className="rounded-lg text-destructive" onClick={() => confirm(`Cancel ${a.patientName}'s appointment?`) && setStatus(a, "Cancelled")}><XCircle className="w-4 h-4 mr-1" /> Cancel</Button>
        <WhatsAppButton phone={a.patientPhone} name={a.patientName} label="Remind" text={`Hello ${a.patientName}, this is a reminder of your appointment today at ${a.timeSlot.split(" - ")[0]} with ${doctorTitle(a.doctorName)}.`} />
      </>;
      case "Waiting": return <>
        <Button {...props} onClick={() => call(a)}><Megaphone className="w-4 h-4 mr-1" /> Call</Button>
        <Button {...props} variant="secondary" onClick={() => setStatus(a, "In Progress")}><Play className="w-4 h-4 mr-1" /> Send in</Button>
        <Button {...props} variant="outline" onClick={() => setVitalsFor(a)}><HeartPulse className="w-4 h-4 mr-1" /> Vitals</Button>
      </>;
      case "In Progress": return <>
        <Button {...props} onClick={() => setStatus(a, "Completed")}><CheckCircle className="w-4 h-4 mr-1" /> Complete</Button>
        <Button {...props} variant="outline" onClick={() => setStatus(a, "Waiting")}><RotateCcw className="w-4 h-4 mr-1" /> Back to waiting</Button>
      </>;
      default: return <Link to={`/staff/billing?patient=${a.patientId}`}><Button size="sm" variant="outline" className="rounded-lg">Make bill</Button></Link>;
    }
  };

  return (
    <StaffLayout title="Today's queue" subtitle="Check patients in, call them and send them to the doctor">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className={`text-sm ${failed ? "text-destructive" : "text-muted-foreground"}`}>
          {failed ? "Could not refresh. Trying again..." : updatedAt ? `Updated ${updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Loading..."}
        </p>
        <div className="flex flex-wrap gap-2"><Button className="rounded-xl" onClick={() => setWalkIn(true)}><UserPlus className="w-4 h-4 mr-2" /> Walk-in patient</Button>
        <Link to="/staff/live-tv" target="_blank"><Button variant="outline" className="rounded-xl"><Tv className="w-4 h-4 mr-2" /> Open TV display</Button></Link></div>
      </div>
      <div className="grid md:grid-cols-2 2xl:grid-cols-4 gap-5">
        {COLUMNS.map((col) => {
          const items = queue.filter((a) => a.status === col.status);
          return (
            <section key={col.status} className="bg-muted/40 rounded-2xl border p-4">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                <h2 className="font-semibold">{col.title}</h2>
                <span className="ml-auto text-sm font-semibold bg-background border rounded-lg px-2">{items.length}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{col.hint}</p>
              <div className="space-y-3">
                {items.map((a) => (
                  <article key={a.id} className="bg-card rounded-xl border p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center font-bold text-lg ${a.tokenNumber ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                        {a.tokenNumber ?? "–"}
                      </div>
                      <div className="min-w-0">
                        <Link to={a.patientId ? `/staff/patients/${a.patientId}` : "#"} className="font-semibold hover:text-primary break-words">{a.patientName}</Link>
                        <p className="text-sm text-muted-foreground">{a.treatmentType} · {a.doctorName}</p>
                        <p className="text-sm text-muted-foreground">{a.timeSlot}</p>
                        {a.status === "Waiting" && <p className="text-sm text-amber-700 dark:text-amber-400">{a.waitMinutes ? `About ${a.waitMinutes} min wait` : "Next in line"}</p>}
                        {a.vitals && <p className="text-sm">{vitalsText(a.vitals)}</p>}
                        {!!a.isSentinel && <p className="text-sm text-destructive flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Medical alert</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">{buttons(a)}</div>
                  </article>
                ))}
                {!items.length && <p className="text-sm text-muted-foreground text-center py-8">Nobody here</p>}
              </div>
            </section>
          );
        })}
      </div>
      {walkIn && <WalkInDialog onClose={() => setWalkIn(false)} onAdded={refresh} />}
      {vitalsFor && <VitalsDialog visit={vitalsFor} onClose={() => setVitalsFor(null)} onSaved={refresh} />}
    </StaffLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/care/WhatsAppButton";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { doctorTitle, todayIST } from "@/lib/dates";
import { roleFromPath } from "@/lib/session";

export default function FollowUps({ layout: Layout }: { layout: any }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[] | null>(null);
  const load = useCallback(() => api.getFollowUps().then(setRows).catch((err) => { setRows([]); toast({ title: "Could not load", description: err.message, variant: "destructive" }); }), [toast]);
  useEffect(() => { load(); }, [load]);
  const done = async (r: any) => {
    if (!confirm(`Remove ${r.patientName} from this list?`)) return;
    try { await api.closeFollowUp(r.id); load(); } catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
  };
  return (
    <Layout title="Follow-ups" subtitle="Patients the doctor asked to come back: overdue and the next 7 days">
      <div className="bg-card border rounded-2xl divide-y">
        {rows?.map((r) => (
          <div key={r.id} className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[220px]">
              <p className="font-semibold">{r.patientName}</p>
              <p className="text-sm text-muted-foreground">{doctorTitle(r.doctorName)} · last visit {r.visitDate}</p>
              <p className={`text-sm font-medium ${r.followUpDate < todayIST() ? "text-destructive" : ""}`}>{r.followUpDate < todayIST() ? "Was due" : "Due"} {r.followUpDate}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {r.patientPhone && <a href={`tel:${r.patientPhone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${r.patientName}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-sm font-medium"><Phone className="w-4 h-4" /> Call</a>}
              <WhatsAppButton phone={r.patientPhone} name={r.patientName} text={`Hello ${r.patientName}, ${doctorTitle(r.doctorName)} asked you to come back on ${r.followUpDate}. Please book your visit: ${window.location.origin}/appointment`} />
              <Link to={`/${roleFromPath()}/appointments`}><Button size="sm" className="rounded-lg">Book</Button></Link>
              <Button size="sm" variant="ghost" className="rounded-lg" aria-label={`Remove ${r.patientName}`} onClick={() => done(r)}><Check className="w-4 h-4 mr-1" /> Done</Button>
            </div>
          </div>
        ))}
        {!rows?.length && <p className="p-10 text-center text-muted-foreground">{rows ? "Nobody is due" : "Loading..."}</p>}
      </div>
      <p className="text-sm text-muted-foreground mt-4">A patient leaves this list by themselves once the visit is booked.</p>
    </Layout>
  );
}

import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { clinic } from "@/lib/clinic";
import { rupees, todayIST } from "@/lib/dates";
import { downloadCsv } from "@/lib/share";

const time = (v: string) => new Date(v).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default function DayClosing({ layout: Layout }: { layout: any }) {
  const { toast } = useToast();
  const [date, setDate] = useState(todayIST());
  const [day, setDay] = useState<any>(null);
  const [counted, setCounted] = useState("");
  useEffect(() => {
    if (!date) return;
    let current = true;
    setDay(null); setCounted("");
    api.getDayClosing(date).then((d) => { if (current) setDay(d); }).catch((err) => toast({ title: "Could not load", description: err.message, variant: "destructive" }));
    return () => { current = false; };
  }, [date, toast]);
  const cash = day?.methods.find((m: any) => m.method === "Cash")?.net || 0;
  const gap = counted === "" ? null : Math.round((Number(counted) - cash) * 100) / 100;

  return (
    <Layout title="Day closing" subtitle="Money taken and given back on one day">
      <div className="flex flex-wrap items-end gap-3 mb-5">
        <div className="space-y-1.5"><Label htmlFor="dd">Date</Label><Input id="dd" type="date" max={todayIST()} value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl" /></div>
        <Button variant="outline" className="rounded-xl" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" /> Print</Button>
        <Button variant="outline" className="rounded-xl" disabled={!day?.payments.length} onClick={() => downloadCsv(`payments-${date}`, ["Time", "Bill", "Patient", "Method", "Amount", "Taken by"], day.payments.map((p: any) => [time(p.at), p.invoiceId, p.patientName, p.method, p.amount, p.receivedBy]))}><Download className="w-4 h-4 mr-2" /> Excel file</Button>
      </div>
      {!day ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="print-area space-y-5">
          <h2 className="hidden print:block text-xl font-bold">{clinic.clinicName}: {day.date}</h2>
          <div className="grid lg:grid-cols-3 gap-5 items-start">
            <div className="bg-card border rounded-2xl p-5">
              <p className="text-sm text-muted-foreground">Total for the day</p><p className="text-3xl font-bold mb-4">{rupees(day.total)}</p>
              <dl className="space-y-2">{day.methods.map((m: any) => <div key={m.method} className="flex justify-between gap-4"><dt>{m.method}{m.refunded > 0 && <span className="text-sm text-muted-foreground"> (refunded {rupees(m.refunded)})</span>}</dt><dd className="font-semibold">{rupees(m.net)}</dd></div>)}</dl>
              <div className="border-t mt-4 pt-4 space-y-1.5 print:hidden"><Label htmlFor="dc">Cash counted in the box (₹)</Label><Input id="dc" type="number" min="0" step="0.01" value={counted} onChange={(e) => setCounted(e.target.value)} className="rounded-xl" />
                {gap !== null && <p role="status" className={`font-medium ${gap === 0 ? "text-success" : "text-destructive"}`}>{gap === 0 ? "Cash matches" : gap > 0 ? `${rupees(gap)} extra` : `${rupees(-gap)} short`}</p>}
                <p className="text-sm text-muted-foreground">Leave out any change you kept in the box from before.</p></div>
            </div>
            <div className="lg:col-span-2 bg-card border rounded-2xl divide-y">
              {day.payments.map((p: any) => (
                <div key={p.id} className="p-4 flex items-center gap-3"><div className="flex-1 min-w-0"><p className="font-medium">{p.patientName}</p><p className="text-sm text-muted-foreground">{time(p.at)} · {p.invoiceId} · {p.method}{p.receivedBy ? ` · ${p.receivedBy}` : ""}</p></div><p className={`font-semibold ${p.amount < 0 ? "text-destructive" : ""}`}>{p.amount < 0 ? `Refund ${rupees(-p.amount)}` : rupees(p.amount)}</p></div>
              ))}
              {!day.payments.length && <p className="p-10 text-center text-muted-foreground">No money taken on this day</p>}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

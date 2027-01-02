import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Printer, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { clinic } from "@/lib/clinic";
import { rupees } from "@/lib/dates";
import { roleFromPath } from "@/lib/session";

const METHODS = ["Cash", "UPI", "Card", "Insurance"];
const TABS = ["Pending", "Paid", "Refunded", "Cancelled", "All"];
const COLORS: Record<string, string> = { Paid: "bg-success/10 text-success", Pending: "bg-warning/10 text-warning", Cancelled: "bg-muted text-muted-foreground", Refunded: "bg-destructive/10 text-destructive" };
const select = "w-full h-11 rounded-xl border bg-background px-3 text-sm";

export default function Billing({ layout: Layout }: { layout: any }) {
  const { toast } = useToast();
  const [params] = useSearchParams();
  const [bills, setBills] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Pending");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(!!params.get("patient"));
  const [form, setForm] = useState({ patientId: params.get("patient") || "", description: "", amount: "" });
  const [paying, setPaying] = useState<any>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const [refunding, setRefunding] = useState<any>(null);
  const [reason, setReason] = useState("");
  const isAdmin = roleFromPath() === "admin";
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setBills(await api.getInvoices()); }
    catch (err: any) { toast({ title: "Could not load bills", description: err.message, variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); api.getPatients().then(setPatients).catch(() => {}); }, [load]);

  const run = async (work: () => Promise<any>, after?: () => void) => {
    setBusy(true);
    try { const r = await work(); toast({ title: r.message }); after?.(); await load(); }
    catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const q = search.toLowerCase();
  const shown = bills.filter((b) => (tab === "All" || b.status === tab) && (!q || `${b.patientName} ${b.id} ${b.description} ${b.patientPhone || ""}`.toLowerCase().includes(q)));
  const sum = (status: string) => bills.filter((b) => b.status === status).reduce((s, b) => s + b.amount, 0);

  return (
    <Layout title="Billing" subtitle="Create bills and record payments">
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-card border rounded-2xl p-5"><p className="text-sm text-muted-foreground">To collect</p><p className="text-2xl font-bold">{rupees(sum("Pending"))}</p></div>
        <div className="bg-card border rounded-2xl p-5"><p className="text-sm text-muted-foreground">Collected</p><p className="text-2xl font-bold">{rupees(sum("Paid"))}</p></div>
      </div>
      <div className="flex flex-wrap gap-3 items-center mb-4">
        <div className="flex max-w-full overflow-x-auto bg-muted rounded-xl p-1">
          {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 text-sm rounded-lg font-medium ${tab === t ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{t}</button>)}
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input aria-label="Search bills" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient, phone or bill number" className="pl-10 rounded-xl" />
        </div>
        <Button onClick={() => setAdding(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-1" /> New bill</Button>
      </div>
      <div className="bg-card border rounded-2xl divide-y">
        {shown.map((b) => (
          <div key={b.id} className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]">
              <p className="font-semibold">{b.patientName}</p>
              <p className="text-sm text-muted-foreground">{b.id} · {b.date}{b.paymentMethod ? ` · ${b.paymentMethod}` : ""}</p>
              <p className="text-sm">{b.description}</p>
              {b.status === "Refunded" && <p className="text-sm text-muted-foreground">Refunded by {b.refundedBy}: {b.refundReason}</p>}
            </div>
            <p className="text-lg font-bold">{rupees(b.amount)}</p>
            <span className={`text-sm font-medium rounded-lg px-2.5 py-1 ${COLORS[b.status]}`}>{b.status}</span>
            <div className="flex gap-2">
              {b.status === "Pending" && <>
                <Button size="sm" className="rounded-lg" onClick={() => setPaying(b)}>Take payment</Button>
                <Button size="sm" variant="ghost" className="rounded-lg text-destructive" disabled={busy} onClick={() => confirm(`Cancel bill ${b.id}?`) && run(() => api.cancelInvoice(b.id))}>Cancel</Button>
              </>}
              {b.status === "Paid" && <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setReceipt(b)}>Receipt</Button>}
              {b.status === "Paid" && isAdmin && <Button size="sm" variant="ghost" className="rounded-lg text-destructive" onClick={() => { setReason(""); setRefunding(b); }}>Refund</Button>}
            </div>
          </div>
        ))}
        {!shown.length && <p className="p-10 text-center text-muted-foreground">{loading ? "Loading..." : "No bills here"}</p>}
      </div>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>New bill</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => api.createInvoice(form), () => { setAdding(false); setTab("Pending"); setForm({ patientId: "", description: "", amount: "" }); }); }}>
            <div className="space-y-1.5"><Label htmlFor="bp">Patient</Label>
              <select id="bp" required className={select} value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                <option value="">Choose a patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select></div>
            <div className="space-y-1.5"><Label htmlFor="bd">What is it for?</Label><Input id="bd" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Consultation, root canal..." className="rounded-xl" /></div>
            <div className="space-y-1.5"><Label htmlFor="ba">Amount (₹)</Label><Input id="ba" required type="number" min="1" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="rounded-xl" /></div>
            <Button type="submit" disabled={busy} className="w-full rounded-xl">Create bill</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!paying} onOpenChange={() => setPaying(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{paying?.patientName}: {rupees(paying?.amount)}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">How was it paid?</p>
          <div className="grid grid-cols-2 gap-3">
            {METHODS.map((m) => <Button key={m} variant="outline" disabled={busy} className="rounded-xl h-12" onClick={() => run(() => api.payInvoice(paying.id, m), () => setPaying(null))}>{m}</Button>)}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!refunding} onOpenChange={() => setRefunding(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Refund {rupees(refunding?.amount)} to {refunding?.patientName}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => api.refundInvoice(refunding.id, reason), () => setRefunding(null)); }}>
            <p className="text-sm text-muted-foreground">This records the refund. Give the money back yourself. To correct an amount, refund this bill and make a new one. Medicine stock does not change.</p>
            <div className="space-y-1.5"><Label htmlFor="rr">Reason</Label><Input id="rr" required value={reason} onChange={(e) => setReason(e.target.value)} className="rounded-xl" /></div>
            <Button type="submit" variant="destructive" disabled={busy} className="w-full rounded-xl">Record refund</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receipt} onOpenChange={() => setReceipt(null)}>
        <DialogContent className="rounded-2xl print-area">
          <DialogHeader><DialogTitle>Receipt {receipt?.id}</DialogTitle></DialogHeader>
          {receipt && (
            <div className="space-y-4 text-sm">
              <div><p className="font-semibold">{clinic.clinicName}</p><p className="text-muted-foreground">{clinic.address}</p><p className="text-muted-foreground">{clinic.phone}</p></div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y py-4">
                <dt className="text-muted-foreground">Patient</dt><dd>{receipt.patientName} ({receipt.patientId})</dd>
                <dt className="text-muted-foreground">For</dt><dd>{receipt.description}</dd>
                <dt className="text-muted-foreground">Paid</dt><dd>{receipt.paidAt ? new Date(receipt.paidAt).toLocaleString("en-IN") : receipt.date} by {receipt.paymentMethod}</dd>
                <dt className="text-muted-foreground">Amount</dt><dd className="font-bold text-lg">{rupees(receipt.amount)}</dd>
              </dl>
              <Button onClick={() => window.print()} className="w-full rounded-xl print:hidden"><Printer className="w-4 h-4 mr-2" /> Print</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

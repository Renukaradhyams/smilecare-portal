import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Printer, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UpiQr } from "@/components/care/UpiQr";
import { WhatsAppButton } from "@/components/care/WhatsAppButton";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { clinic } from "@/lib/clinic";
import { rupees } from "@/lib/dates";
import { roleFromPath } from "@/lib/session";

const METHODS = ["Cash", "UPI", "Card", "Insurance"];
const TABS = ["Pending", "Paid", "Refunded", "Cancelled", "All"];
const label = (b: any) => (b.status === "Pending" && b.paidAmount > 0 ? "Part paid" : b.status);
const EMPTY_LINE = { name: "", price: "", quantity: "1" };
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
  const [form, setForm] = useState({ patientId: params.get("patient") || "", items: [EMPTY_LINE], discount: "" });
  const [paying, setPaying] = useState<any>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const [refunding, setRefunding] = useState<any>(null);
  const [reason, setReason] = useState("");
  const isAdmin = roleFromPath() === "admin";
  const [services, setServices] = useState<any[]>([]);
  const [payAmount, setPayAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setBills(await api.getInvoices()); }
    catch (err: any) { toast({ title: "Could not load bills", description: err.message, variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); api.getPatients().then(setPatients).catch(() => {}); api.getServices().then(setServices).catch(() => {}); }, [load]);

  const run = async (work: () => Promise<any>, after?: () => void) => {
    setBusy(true);
    try { const r = await work(); toast({ title: r.message }); after?.(); await load(); }
    catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
    finally { setBusy(false); }
  };

  // Picking a name from the price list fills in its price.
  const setLine = (i: number, change: any) => setForm({ ...form, items: form.items.map((line, n) => {
    if (n !== i) return line;
    const listed = change.name !== undefined && services.find((s) => s.name === change.name);
    return { ...line, ...change, ...(listed ? { price: String(listed.price) } : {}) };
  }) });
  const subtotal = form.items.reduce((sum, l) => sum + Number(l.price || 0) * Number(l.quantity || 0), 0);

  const q = search.toLowerCase();
  const shown = bills.filter((b) => (tab === "All" || b.status === tab) && (!q || `${b.patientName} ${b.id} ${b.description} ${b.patientPhone || ""}`.toLowerCase().includes(q)));
  const toCollect = bills.reduce((s, b) => s + b.balance, 0);
  const collected = bills.filter((b) => b.status !== "Refunded").reduce((s, b) => s + b.paidAmount, 0);

  return (
    <Layout title="Billing" subtitle="Create bills and record payments">
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-card border rounded-2xl p-5"><p className="text-sm text-muted-foreground">To collect</p><p className="text-2xl font-bold">{rupees(toCollect)}</p></div>
        <div className="bg-card border rounded-2xl p-5"><p className="text-sm text-muted-foreground">Collected</p><p className="text-2xl font-bold">{rupees(collected)}</p></div>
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
            <div className="text-right"><p className="text-lg font-bold">{rupees(b.amount)}</p>{b.status === "Pending" && b.paidAmount > 0 && <p className="text-sm">{rupees(b.balance)} left</p>}</div>
            <span className={`text-sm font-medium rounded-lg px-2.5 py-1 ${COLORS[b.status]}`}>{label(b)}</span>
            <div className="flex flex-wrap gap-2">
              {b.status === "Pending" && <>
                <Button size="sm" className="rounded-lg" onClick={() => { setPayAmount(String(b.balance)); setPaying(b); }}>Take payment</Button>
                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setReceipt(b)}>Bill</Button>
                {!b.paidAmount && <Button size="sm" variant="ghost" className="rounded-lg text-destructive" disabled={busy} onClick={() => confirm(`Cancel bill ${b.id}?`) && run(() => api.cancelInvoice(b.id))}>Cancel</Button>}
              </>}
              {b.status === "Paid" && <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setReceipt(b)}>Receipt</Button>}
              {b.paidAmount > 0 && ["Paid", "Pending"].includes(b.status) && isAdmin && <Button size="sm" variant="ghost" className="rounded-lg text-destructive" onClick={() => { setReason(""); setRefunding(b); }}>Refund</Button>}
            </div>
          </div>
        ))}
        {!shown.length && <p className="p-10 text-center text-muted-foreground">{loading ? "Loading..." : "No bills here"}</p>}
      </div>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>New bill</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => api.createInvoice(form), () => { setAdding(false); setTab("Pending"); setForm({ patientId: "", items: [EMPTY_LINE], discount: "" }); }); }}>
            <div className="space-y-1.5"><Label htmlFor="bp">Patient</Label>
              <select id="bp" required className={select} value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                <option value="">Choose a patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select></div>
            <datalist id="price-list">{services.map((x) => <option key={x.id} value={x.name}>{rupees(x.price)}</option>)}</datalist>
            <div className="space-y-3">
              {form.items.map((line, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_7rem_5rem_auto] gap-2 items-end border-b sm:border-0 pb-3 sm:pb-0">
                  <div className="col-span-2 sm:col-span-1 space-y-1.5"><Label htmlFor={`bi-${i}`}>What is it for?</Label><Input id={`bi-${i}`} required list="price-list" autoComplete="off" value={line.name} onChange={(e) => setLine(i, { name: e.target.value })} placeholder="Consultation" className="rounded-xl" /></div>
                  <div className="space-y-1.5"><Label htmlFor={`bp-${i}`}>Price (₹)</Label><Input id={`bp-${i}`} required type="number" min="1" step="0.01" value={line.price} onChange={(e) => setLine(i, { price: e.target.value })} className="rounded-xl" /></div>
                  <div className="space-y-1.5"><Label htmlFor={`bq-${i}`}>Count</Label><Input id={`bq-${i}`} required type="number" min="1" max="100" value={line.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} className="rounded-xl" /></div>
                  {form.items.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label={`Remove line ${i + 1}`} onClick={() => setForm({ ...form, items: form.items.filter((_, n) => n !== i) })}><X className="w-4 h-4" /></Button>}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="rounded-lg" onClick={() => setForm({ ...form, items: [...form.items, EMPTY_LINE] })}><Plus className="w-4 h-4 mr-1" /> Add a line</Button>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1.5"><Label htmlFor="bdis">Discount (₹)</Label><Input id="bdis" type="number" min="0" step="0.01" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="rounded-xl w-36" /></div>
              <div className="text-right"><p className="text-sm text-muted-foreground">Total</p><p className="text-2xl font-bold">{rupees(Math.max(0, subtotal - Number(form.discount || 0)))}</p></div>
            </div>
            <Button type="submit" disabled={busy} className="w-full rounded-xl">Create bill</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!paying} onOpenChange={() => setPaying(null)}>
        <DialogContent className="rounded-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{paying?.patientName}: {rupees(paying?.balance)} to pay</DialogTitle></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="pa">Amount received now (₹)</Label><Input id="pa" type="number" min="1" step="0.01" max={paying?.balance} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="rounded-xl" /></div>
          {paying && Number(payAmount) > 0 && Number(payAmount) <= paying.balance && <UpiQr amount={Number(payAmount)} note={paying.id} />}
          <p className="text-sm text-muted-foreground">How was it paid?</p>
          <div className="grid grid-cols-2 gap-3">
            {METHODS.map((m) => <Button key={m} variant="outline" disabled={busy} className="rounded-xl h-12" onClick={() => run(() => api.payInvoice(paying.id, m, payAmount), () => setPaying(null))}>{m}</Button>)}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!refunding} onOpenChange={() => setRefunding(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Refund {rupees(refunding?.paidAmount)} to {refunding?.patientName}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => api.refundInvoice(refunding.id, reason), () => setRefunding(null)); }}>
            <p className="text-sm text-muted-foreground">This records the refund. Give the money back yourself. To correct an amount, refund this bill and make a new one. Medicine stock does not change.</p>
            <div className="space-y-1.5"><Label htmlFor="rr">Reason</Label><Input id="rr" required value={reason} onChange={(e) => setReason(e.target.value)} className="rounded-xl" /></div>
            <Button type="submit" variant="destructive" disabled={busy} className="w-full rounded-xl">Record refund</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receipt} onOpenChange={() => setReceipt(null)}>
        <DialogContent className="rounded-2xl print-area max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{receipt?.status === "Paid" ? "Receipt" : "Bill"} {receipt?.id}</DialogTitle></DialogHeader>
          {receipt && (
            <div className="space-y-4 text-sm">
              <div><p className="font-semibold">{clinic.clinicName}</p><p className="text-muted-foreground">{clinic.address}</p><p className="text-muted-foreground">{clinic.phone}</p></div>
              <p><strong>{receipt.patientName}</strong> ({receipt.patientId}) · {receipt.date}</p>
              <table className="w-full border-y">
                <tbody>
                  {receipt.items.map((i: any, n: number) => <tr key={n} className="border-b"><td className="py-2 pr-3">{i.name}{i.quantity > 1 ? ` × ${i.quantity}` : ""}</td><td className="py-2 text-right">{rupees(i.price * i.quantity)}</td></tr>)}
                  {receipt.discount > 0 && <tr><td className="py-2">Discount</td><td className="py-2 text-right">− {rupees(receipt.discount)}</td></tr>}
                  <tr className="font-bold text-base"><td className="py-2">Total</td><td className="py-2 text-right">{rupees(receipt.amount)}</td></tr>
                  {receipt.paidAmount > 0 && <tr><td className="py-2">Paid{receipt.paymentMethod ? ` (${receipt.paymentMethod === "Mixed" ? "more than one way" : receipt.paymentMethod})` : ""}</td><td className="py-2 text-right">{rupees(receipt.paidAmount)}</td></tr>}
                  {receipt.balance > 0 && <tr className="font-semibold"><td className="py-2">Left to pay</td><td className="py-2 text-right">{rupees(receipt.balance)}</td></tr>}
                </tbody>
              </table>
              {receipt.balance > 0 && <UpiQr amount={receipt.balance} note={receipt.id} />}
              <div className="flex flex-wrap gap-2 print:hidden">
                <Button onClick={() => window.print()} className="flex-1 rounded-xl"><Printer className="w-4 h-4 mr-2" /> Print</Button>
                <WhatsAppButton phone={receipt.patientPhone} name={receipt.patientName} text={`Hello ${receipt.patientName}, ${receipt.balance > 0 ? `your bill ${receipt.id} is ${rupees(receipt.amount)}. ${rupees(receipt.balance)} is left to pay.` : `we received ${rupees(receipt.paidAmount)} for bill ${receipt.id}. Thank you.`}`} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { rupees } from "@/lib/dates";

export default function AdminPriceList() {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[] | null>(null);
  const [form, setForm] = useState<any>({ name: "", price: "" });
  const load = useCallback(() => api.getServices().then(setRows).catch(() => setRows([])), []);
  useEffect(() => { load(); }, [load]);
  const run = async (work: Promise<any>) => {
    try { toast({ title: (await work).message }); setForm({ name: "", price: "" }); load(); }
    catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
  };
  return (
    <AdminLayout title="Price list" subtitle="Your usual charges. Reception picks from these when making a bill.">
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <form className="bg-card border rounded-2xl p-5 space-y-4" onSubmit={(e) => { e.preventDefault(); run(form.id ? api.updateService(form.id, form) : api.addService(form)); }}>
          <h2 className="font-semibold">{form.id ? "Change" : "Add a charge"}</h2>
          <div className="space-y-1.5"><Label htmlFor="sn">Name</Label><Input id="sn" required maxLength={120} placeholder="Consultation" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl" /></div>
          <div className="space-y-1.5"><Label htmlFor="sp">Price (₹)</Label><Input id="sp" required type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-xl" /></div>
          <div className="flex gap-2"><Button type="submit" className="flex-1 rounded-xl">Save</Button>{form.id && <Button type="button" variant="outline" className="rounded-xl" onClick={() => setForm({ name: "", price: "" })}>Cancel</Button>}</div>
        </form>
        <div className="lg:col-span-2 bg-card border rounded-2xl divide-y">
          {rows?.map((s) => <div key={s.id} className="p-4 flex items-center gap-3"><p className="flex-1 min-w-0 font-medium">{s.name}</p><p className="font-semibold">{rupees(s.price)}</p>
            <Button size="sm" variant="outline" className="rounded-lg" aria-label={`Change ${s.name}`} onClick={() => setForm(s)}>Change</Button>
            <Button size="sm" variant="ghost" className="text-destructive" aria-label={`Remove ${s.name}`} onClick={() => confirm(`Remove ${s.name}?`) && run(api.deleteService(s.id))}><Trash2 className="w-4 h-4" /></Button></div>)}
          {!rows?.length && <p className="p-10 text-center text-muted-foreground">{rows ? "Add your first charge, such as Consultation" : "Loading..."}</p>}
        </div>
      </div>
    </AdminLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const ROLES: Record<string, string> = { admin: "Admin", staff: "Reception", doctor: "Doctor", pharmacist: "Pharmacy", patient: "Patient" };

export default function AdminActivity() {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[] | null>(null);
  const [more, setMore] = useState(true);
  const [q, setQ] = useState("");
  const load = useCallback(async (before?: number) => {
    try { const next = await api.getActivity(before); setRows((old) => (before ? [...(old || []), ...next] : next)); setMore(next.length === 100); }
    catch (err: any) { setRows((old) => old || []); toast({ title: "Could not load", description: err.message, variant: "destructive" }); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  const shown = rows?.filter((r) => `${r.userName} ${r.action} ${r.target || ""} ${ROLES[r.role]}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <AdminLayout title="Activity" subtitle="Who did what, newest first">
      <Input aria-label="Search the activity shown" placeholder="Search by person, action or number" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-xl max-w-md mb-4" />
      <div className="bg-card border rounded-2xl divide-y">
        {shown?.map((r) => <div key={r.id} className="p-4 flex flex-wrap items-center gap-x-4 gap-y-1"><div className="flex-1 min-w-[200px]"><p className="font-medium">{r.action}{r.target && <span className="text-muted-foreground font-normal"> · {r.target}</span>}</p><p className="text-sm text-muted-foreground">{r.userName} ({ROLES[r.role] || r.role})</p></div><p className="text-sm text-muted-foreground">{new Date(r.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</p></div>)}
        {!shown?.length && <p className="p-10 text-center text-muted-foreground">{rows ? "Nothing here yet" : "Loading..."}</p>}
      </div>
      {more && !!rows?.length && <Button variant="outline" className="rounded-xl mt-4" onClick={() => load(rows[rows.length - 1].id)}>Show older</Button>}
    </AdminLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const ROLES: Record<string, string> = { admin: "Admin", doctor: "Doctor", staff: "Reception", pharmacist: "Pharmacy" };
const EMPTY = { role: "staff", userId: "", newName: "", username: "", password: "" };
const select = "w-full h-11 rounded-xl border bg-background px-3 text-sm";

export default function AdminCredentials() {
  const { toast } = useToast();
  const [logins, setLogins] = useState<any[] | null>(null);
  const [people, setPeople] = useState<any[]>([]);
  const [form, setForm] = useState<(typeof EMPTY & { editing?: boolean }) | null>(null);

  const load = useCallback(async () => {
    try {
      const [l, p] = await Promise.all([api.getCredentials(), api.getUsersForCredentials()]);
      setLogins(l);
      setPeople(p);
    } catch (err: any) {
      setLogins([]);
      toast({ title: "Could not load logins", description: err.message, variant: "destructive" });
    }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const nameOf = (l: any) => people.find((p) => p.id === l.userId && p.role === l.role)?.name || l.userId;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.upsertCredentials(form);
      toast({ title: "Login saved" });
      setForm(null);
      load();
    } catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
  };
  const remove = async (l: any) => {
    if (!confirm(`Delete the login ${l.username}?`)) return;
    try { await api.deleteCredentials(l.id); toast({ title: "Login deleted" }); load(); }
    catch (err: any) { toast({ title: "Not deleted", description: err.message, variant: "destructive" }); }
  };

  return (
    <AdminLayout title="Staff logins" subtitle="Who can log in, and to which portal">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <p className="text-sm text-muted-foreground max-w-xl">Passwords are stored scrambled and cannot be viewed. If someone forgets theirs, set a new one here.</p>
        <Button onClick={() => setForm(EMPTY)} className="rounded-xl"><Plus className="w-4 h-4 mr-1" /> New login</Button>
      </div>
      <div className="bg-card border rounded-2xl divide-y">
        {logins?.map((l) => (
          <div key={l.id} className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]">
              <p className="font-semibold">{nameOf(l)}{!!l.isDemo && <span className="ml-2 text-xs font-medium rounded-md bg-primary/10 text-primary px-2 py-0.5">Demo</span>}</p>
              <p className="text-sm text-muted-foreground break-all">{l.username}</p>
            </div>
            <span className="text-sm rounded-lg bg-muted px-2.5 py-1">{ROLES[l.role]}</span>
            <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setForm({ ...EMPTY, role: l.role, userId: l.userId, username: l.username, editing: true })}><Pencil className="w-4 h-4 mr-1" /> Set password</Button>
            <Button size="sm" variant="ghost" className="rounded-lg text-destructive" aria-label={`Delete ${l.username}`} onClick={() => remove(l)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        ))}
        {!logins?.length && <p className="p-10 text-center text-muted-foreground">{logins ? "No logins" : "Loading..."}</p>}
      </div>

      <Dialog open={!!form} onOpenChange={() => setForm(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{form?.editing ? "Change login" : "New login"}</DialogTitle></DialogHeader>
          {form && (
            <form onSubmit={save} className="space-y-4">
              {!form.editing && <>
                <div className="space-y-1.5"><Label htmlFor="lr">Portal</Label>
                  <select id="lr" className={select} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value, userId: "", newName: "" })}>
                    {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select></div>
                <div className="space-y-1.5"><Label htmlFor="lu">Person</Label>
                  <select id="lu" className={select} value={form.userId} required={form.role === "doctor"} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
                    <option value="">{form.role === "doctor" ? "Choose a doctor" : "Someone new"}</option>
                    {people.filter((p) => p.role === form.role && !logins?.some((l) => l.userId === p.id && l.role === p.role)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select></div>
                {!form.userId && form.role !== "doctor" && <div className="space-y-1.5"><Label htmlFor="ln">Name</Label><Input id="ln" required value={form.newName} onChange={(e) => setForm({ ...form, newName: e.target.value })} className="rounded-xl" /></div>}
              </>}
              <div className="space-y-1.5"><Label htmlFor="le">Email</Label><Input id="le" type="email" required autoComplete="off" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="rounded-xl" /></div>
              <div className="space-y-1.5"><Label htmlFor="lp">New password (at least 8 characters)</Label><Input id="lp" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-xl" /></div>
              <Button type="submit" className="w-full rounded-xl">Save login</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

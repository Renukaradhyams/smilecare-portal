import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { DemoDataCard } from "@/components/admin/DemoDataCard";
import { ChangePassword } from "@/components/ChangePassword";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { clinic } from "@/lib/clinic";

const TEXT = [["clinicName", "Clinic name", "text"], ["phone", "Phone", "tel"], ["email", "Email", "email"], ["address", "Address", "text"], ["openTime", "Opens at", "time"], ["closeTime", "Closes at", "time"]];
const SWITCHES = [
  ["emailConfirmations", "Email patients when they book, and when a visit is moved or cancelled"],
  ["emailReminders", "Email patients about an hour before their visit"],
  ["emailClinicAlerts", "Email the clinic about new bookings and website messages"],
];

export default function AdminSettings() {
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api.getSettings().then(setForm).catch((err) => toast({ title: "Could not load settings", description: err.message, variant: "destructive" }));
  }, [toast]);

  const closedDays = (form?.closedDays || "").split(",").filter(Boolean);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const saved = await api.saveSettings(form);
      setForm(saved);
      Object.keys(clinic).forEach((k) => { (clinic as any)[k] = saved[k]; });
      toast({ title: "Settings saved" });
    } catch (err: any) {
      toast({ title: "Not saved", description: err.message, variant: "destructive" });
    } finally { setBusy(false); }
  };

  return (
    <AdminLayout title="Settings" subtitle="Clinic details, emails and your password">
      <div className="max-w-3xl space-y-6">
        {!form ? <p className="text-muted-foreground">Loading...</p> : (
          <form onSubmit={save} className="space-y-6">
            <section className="bg-card border rounded-2xl p-6">
              <h2 className="text-lg font-semibold">Clinic details</h2>
              <p className="text-sm text-muted-foreground mb-4">Shown on the website, in emails and on receipts. Doctor timings are set on the Doctors page.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {TEXT.map(([k, label, type]) => (
                  <div key={k} className={`space-y-1.5 ${k === "address" || k === "clinicName" ? "sm:col-span-2" : ""}`}>
                    <Label htmlFor={k}>{label}</Label>
                    <Input id={k} type={type} required value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="rounded-xl" />
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 mt-4"><Label htmlFor="upiId">UPI ID (optional)</Label>
                <Input id="upiId" placeholder="name@bank" value={form.upiId || ""} onChange={(e) => setForm({ ...form, upiId: e.target.value.trim() })} className="rounded-xl" />
                <p className="text-sm text-muted-foreground">Shows a scan-to-pay code on bills. Check it carefully: money goes to this ID.</p></div>
              <fieldset className="mt-5">
                <legend className="text-sm font-medium mb-2">Closed every week on</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, i) => (
                    <label key={day} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-5 h-5 accent-primary" checked={closedDays.includes(String(i))}
                        onChange={(e) => setForm({ ...form, closedDays: (e.target.checked ? [...closedDays, String(i)] : closedDays.filter((d) => d !== String(i))).sort().join(",") })} />
                      {day}
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>
            <section className="bg-card border rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-3">Emails</h2>
              {SWITCHES.map(([k, label]) => (
                <label key={k} className="flex items-center gap-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={form[k] === "1"} onChange={(e) => setForm({ ...form, [k]: e.target.checked ? "1" : "0" })} className="w-5 h-5 accent-primary" />
                  {label}
                </label>
              ))}
            </section>
            <Button type="submit" disabled={busy} className="rounded-xl">{busy ? "Saving..." : "Save settings"}</Button>
          </form>
        )}
        <section className="bg-card border rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4">Change your password</h2>
          <ChangePassword role="admin" />
        </section>
        <DemoDataCard />
      </div>
    </AdminLayout>
  );
}

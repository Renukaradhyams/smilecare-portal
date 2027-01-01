import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { getProfile, saveSession, type Role } from "@/lib/session";

export function ChangePassword({ role }: { role: Role }) {
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { token } = await api.changePassword(current, next);
      saveSession(role, token, getProfile(role));
      setCurrent(""); setNext("");
      toast({ title: "Password changed" });
    } catch (err: any) {
      toast({ title: "Password not changed", description: err.message, variant: "destructive" });
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5"><Label htmlFor="cp">Current password</Label><Input id="cp" type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className="rounded-xl" /></div>
      <div className="space-y-1.5"><Label htmlFor="np">New password (at least 8 characters)</Label><Input id="np" type="password" required minLength={8} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className="rounded-xl" /></div>
      <Button type="submit" variant="outline" className="rounded-xl">Change password</Button>
    </form>
  );
}

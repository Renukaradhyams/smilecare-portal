import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export function PortalLoginCard({ patient }: { patient: any }) {
  const { toast } = useToast();
  const [username, setUsername] = useState(patient.email || "");
  const [password, setPassword] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.setPortalLogin(patient.id, username, password);
      setPassword("");
      toast({ title: "Portal login is ready", description: `${patient.name} can log in with ${username}` });
    } catch (err: any) { toast({ title: "Not saved", description: err.message, variant: "destructive" }); }
  };
  return (
    <form onSubmit={save} className="bg-card border rounded-2xl p-5 space-y-3">
      <h3 className="font-semibold flex items-center gap-2"><KeyRound className="w-4 h-4 text-primary" /> Patient portal login</h3>
      <p className="text-sm text-muted-foreground">Check who the patient is first. This opens their medical record to whoever has the password.</p>
      <div className="space-y-1.5"><Label htmlFor="ple">Email</Label><Input id="ple" type="email" required autoComplete="off" value={username} onChange={(e) => setUsername(e.target.value)} className="rounded-xl" /></div>
      <div className="space-y-1.5"><Label htmlFor="plp">New password</Label><Input id="plp" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className="rounded-xl" /></div>
      <Button type="submit" variant="outline" className="w-full rounded-xl">Set login</Button>
    </form>
  );
}

import { ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { clinic } from "@/lib/clinic";
import { saveSession, type Role } from "@/lib/session";

const PORTALS: { role: Role; label: string }[] = [
  { role: "patient", label: "Patient" }, { role: "doctor", label: "Doctor" }, { role: "staff", label: "Reception" },
  { role: "pharmacist", label: "Pharmacy" }, { role: "admin", label: "Admin" },
];

interface Props { role: Role; title: string; icon: LucideIcon; image: string; forgot: string; canRegister?: boolean }

export function PortalLogin({ role, title, icon: Icon, image, forgot, canRegister }: Props) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState<string | null>(null);

  useEffect(() => { api.getDemoUsername(role).then(setDemo).catch(() => setDemo(null)); }, [role]);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [field]: e.target.value });
    setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = registering ? await api.registerAccount(form) : await api.login(form.email, form.password, role);
      saveSession(role, data.token, data[role]);
      toast({ title: registering ? "Account created" : `Welcome, ${data[role].name}` });
      navigate(`/${role}/dashboard`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (name: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, extra?: ReactNode) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <div className="relative">
        <Input id={name} value={form[name]} onChange={set(name)} required className="h-11 rounded-xl pr-10" {...props} />
        {extra}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-background p-4">
      <SEOHead title={title} description={`${title} for ${clinic.clinicName}`} />
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to website
        </Link>
        <div className="bg-card rounded-3xl shadow-xl border overflow-hidden">
          <div className="relative h-28">
            <img src={image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/20" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between text-white">
              <div>
                <h1 className="font-bold text-xl">{title}</h1>
                <p className="text-sm text-white/90">{clinic.clinicName}</p>
              </div>
              <Icon className="w-7 h-7" />
            </div>
          </div>
          <div className="p-6 sm:p-8">
            {canRegister && (
              <div className="grid grid-cols-2 gap-1 bg-muted rounded-xl p-1 mb-5">
                {[false, true].map((r) => (
                  <button key={String(r)} type="button" onClick={() => { setRegistering(r); setError(""); }}
                    className={`py-2 text-sm font-semibold rounded-lg ${registering === r ? "bg-background shadow-sm" : "text-muted-foreground"}`}>
                    {r ? "Create account" : "Log in"}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="space-y-4">
              {registering && field("name", "Full name", { autoComplete: "name" })}
              {registering && field("phone", "Phone number", { type: "tel", autoComplete: "tel", placeholder: "10-digit mobile number" })}
              {field("email", "Email", { type: "email", autoComplete: "username" })}
              {field("password", "Password", {
                type: showPassword ? "text" : "password", autoComplete: registering ? "new-password" : "current-password",
                minLength: registering ? 8 : undefined, placeholder: registering ? "At least 8 characters" : undefined,
              }, (
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              ))}
              {error && <p role="alert" className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full h-11 rounded-xl text-base font-semibold">
                {busy ? "Please wait..." : registering ? "Create account" : "Log in"}
              </Button>
            </form>
            {!registering && demo && (
              <button type="button" onClick={() => setForm({ ...form, email: demo })}
                className="mt-4 w-full text-left text-sm rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3 py-2 hover:bg-primary/10">
                <span className="font-semibold">Demo login:</span> {demo} <span className="text-primary">(tap to fill)</span>
              </button>
            )}
            {!registering && <p className="mt-4 text-sm text-muted-foreground">{forgot}</p>}
            <div className="mt-5 pt-4 border-t flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {PORTALS.filter((p) => p.role !== role).map((p) => (
                <Link key={p.role} to={`/${p.role}/login`} className="text-muted-foreground hover:text-primary">{p.label}</Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Pill, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/SEOHead";
import { Link } from "react-router-dom";

export default function PharmacistLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    localStorage.setItem("pharmacistAuth", JSON.stringify({ name: "Pharmacy Admin", email }));
    toast({ title: "Welcome", description: "Logged in to Pharmacy Portal" });
    navigate("/pharmacist/dashboard");
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <SEOHead title="Pharmacist Login — DentalCare Pro" description="Pharmacist portal login" />

      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1585435557343-3b092031a831?w=1200&h=1600&fit=crop&q=80"
          alt="Pharmacy"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-accent-foreground" />
              <span className="text-accent-foreground text-sm font-semibold">Pharmacy Portal</span>
            </div>
            <h2 className="text-3xl font-bold text-background mb-3">Manage Medicines<br />& Prescriptions</h2>
            <p className="text-background/70 text-sm max-w-sm">Track inventory, prepare prescriptions, and manage stock efficiently.</p>
          </motion.div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center bg-background relative">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-background to-primary/5" />
        <div className="absolute bottom-20 left-20 w-72 h-72 rounded-full bg-accent/10 blur-[120px]" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md mx-6">
          <Link to="/" className="flex items-center gap-3 justify-center mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-xl shadow-lg">G</div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground">Gouravi</span>
              <span className="text-xs text-muted-foreground">Dental Clinic</span>
            </div>
          </Link>

          <div className="bg-card rounded-3xl p-8 border shadow-lg">
            <div className="text-center mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent mx-auto mb-3">
                <Pill className="h-7 w-7 text-accent-foreground" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Pharmacist Login</h1>
              <p className="text-sm text-muted-foreground mt-1">Manage pharmacy operations</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <div className="relative mt-1">
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pharmacist@clinic.com" required className="rounded-xl h-11" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button type="button" className="text-xs text-primary hover:underline">Forgot Password?</button>
                </div>
                <div className="relative mt-1">
                  <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="rounded-xl h-11 pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full rounded-xl h-11 bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground font-semibold shadow-md hover:shadow-lg transition-shadow">
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground space-y-2">
              <Link to="/doctor/login" className="text-primary hover:underline block">Doctor Login →</Link>
              <Link to="/admin/login" className="text-primary hover:underline block">Admin Login →</Link>
              <Link to="/" className="text-muted-foreground hover:text-foreground block mt-4">← Back to Website</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

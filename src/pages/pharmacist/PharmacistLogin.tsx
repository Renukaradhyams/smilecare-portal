import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/SEOHead";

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
    <div className="min-h-screen flex">
      <SEOHead title="Pharmacist Login — DentalCare Pro" description="Pharmacist portal login" />
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary/90 to-secondary/90 items-center justify-center p-12">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1585435557343-3b092031a831?w=1200')] bg-cover bg-center opacity-20" />
        <div className="relative z-10 text-center text-primary-foreground">
          <div className="w-20 h-20 rounded-2xl bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-6 text-4xl">💊</div>
          <h1 className="text-4xl font-bold mb-4">Pharmacy Portal</h1>
          <p className="text-lg opacity-90 max-w-md">Manage medicines, prescriptions, and inventory efficiently</p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8 lg:hidden">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 text-3xl">💊</div>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-1">Pharmacist Login</h2>
          <p className="text-muted-foreground mb-8">Sign in to manage pharmacy operations</p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pharmacist@clinic.com" className="mt-1 rounded-xl h-11" />
            </div>
            <div>
              <Label>Password</Label>
              <div className="relative mt-1">
                <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="rounded-xl h-11 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full rounded-xl h-11 bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground font-semibold">
              <Pill className="w-4 h-4 mr-2" /> Sign In
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

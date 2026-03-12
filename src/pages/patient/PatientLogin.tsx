import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";

export default function PatientLogin() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      // Mock login
      localStorage.setItem("patientAuth", JSON.stringify({ name: "Rahul Mehta", email, role: "patient" }));
      toast({ title: "Welcome back!", description: "You've been logged in successfully." });
      navigate("/patient/dashboard");
    } else {
      localStorage.setItem("patientAuth", JSON.stringify({ name, email, role: "patient" }));
      toast({ title: "Account Created!", description: "Your patient account has been created." });
      navigate("/patient/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <SEOHead title="Patient Login" description="Login to your patient account at Gouravi Dental Clinic" />

      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
      <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-20 right-20 w-72 h-72 rounded-full bg-accent/10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 justify-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-xl shadow-lg">
            G
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">Gouravi</span>
            <span className="text-xs text-muted-foreground">Dental Clinic</span>
          </div>
        </Link>

        <div className="glass-card-strong rounded-3xl p-8 shadow-3d">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-foreground">{isLogin ? "Patient Login" : "Create Account"}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isLogin ? "Access your appointments & records" : "Register for your patient portal"}
            </p>
          </div>

          {/* Tab toggle */}
          <div className="flex gap-1 bg-muted rounded-xl p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${!isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 XXXXX" required className="mt-1 rounded-xl" />
                </div>
              </>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="pl-10 rounded-xl" />
              </div>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password" type={showPassword ? "text" : "password"} value={password}
                  onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="pl-10 pr-10 rounded-xl"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full rounded-xl bg-gradient-to-r from-primary to-accent border-0 py-5">
              {isLogin ? "Login" : "Create Account"}
              <ArrowRight className="ml-2 h-4 w-4" />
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
  );
}

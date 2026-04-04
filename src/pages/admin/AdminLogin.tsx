import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles, Activity, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const floatingCards = [
  { icon: Users, label: "248 Patients", delay: 0, x: "10%", y: "20%" },
  { icon: Calendar, label: "12 Today", delay: 0.3, x: "15%", y: "55%" },
  { icon: Activity, label: "Revenue ↑18%", delay: 0.6, x: "8%", y: "75%" },
];

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await api.login({ email, password });
      localStorage.setItem("adminAuthToken", data.token);
      localStorage.setItem("adminAuth", JSON.stringify(data.admin));
      toast({ title: "Welcome, Admin!", description: "You've been logged in successfully." });
      navigate("/admin/dashboard");
    } catch (err: any) {
      toast({ 
        title: "Login Failed", 
        description: err.message || "Invalid credentials. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <SEOHead title="Admin Login — Gouravi Dental" description="Admin login for Gouravi Dental Clinic" />

      {/* Left side - Animated Visual */}
      <div className="hidden lg:flex lg:w-[55%] relative">
        <img
          src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=1600&fit=crop&q=80"
          alt="Dental Clinic"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Floating stat cards */}
        {floatingCards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: card.delay + 0.5, duration: 0.6, type: "spring" }}
            style={{ left: card.x, top: card.y }}
            className="absolute backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg"
          >
            <div className="flex items-center gap-2">
              <card.icon className="w-4 h-4 text-white" />
              <span className="text-white text-sm font-medium">{card.label}</span>
            </div>
          </motion.div>
        ))}

        {/* Bottom text */}
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/90 text-sm font-semibold tracking-wide">ADMIN PORTAL</span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-3 leading-tight">
              Complete Clinic<br />Control Center
            </h2>
            <p className="text-white/70 text-sm max-w-sm leading-relaxed">
              Full control over appointments, doctors, patients, and analytics — all in one powerful dashboard.
            </p>
            <div className="flex items-center gap-4 mt-6">
              {["Appointments", "Analytics", "Staff"].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white/80 text-xs border border-white/20">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center relative">
        {/* Background orbs */}
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 right-20 w-72 h-72 rounded-full bg-primary/10 blur-[100px]" />
        <motion.div animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 10, repeat: Infinity }}
          className="absolute bottom-20 left-20 w-64 h-64 rounded-full bg-secondary/10 blur-[100px]" />

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 w-full max-w-[420px] mx-6"
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 justify-center mb-10">
            <motion.div whileHover={{ rotate: 5, scale: 1.05 }} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold text-xl shadow-lg">
              G
            </motion.div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground">Gouravi</span>
              <span className="text-xs text-muted-foreground">Dental Clinic</span>
            </div>
          </Link>

          {/* Card */}
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-border/50">
            <div className="text-center mb-8">
              <motion.div whileHover={{ scale: 1.05 }} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary mx-auto mb-4 shadow-lg">
                <ShieldCheck className="h-8 w-8 text-primary-foreground" />
              </motion.div>
              <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
              <p className="text-sm text-muted-foreground mt-1">Manage your clinic operations</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                <div className={`relative mt-1.5 transition-all duration-300 ${focused === "email" ? "scale-[1.02]" : ""}`}>
                  <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focused === "email" ? "text-primary" : "text-muted-foreground"}`} />
                  <Input
                    id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocused("email")} onBlur={() => setFocused("")}
                    placeholder="admin@gouravi.com" required
                    className="pl-10 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <button type="button" className="text-xs text-primary hover:text-primary/80 transition-colors">Forgot Password?</button>
                </div>
                <div className={`relative mt-1.5 transition-all duration-300 ${focused === "password" ? "scale-[1.02]" : ""}`}>
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focused === "password" ? "text-primary" : "text-muted-foreground"}`} />
                  <Input
                    id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")} onBlur={() => setFocused("")}
                    placeholder="••••••••" required
                    className="pl-10 pr-10 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full rounded-xl h-12 bg-gradient-to-r from-primary via-primary to-secondary border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-primary-foreground font-semibold text-sm">
                  Sign In to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </form>

            <div className="mt-8 pt-6 border-t border-border/50 text-center text-sm space-y-2">
              <div className="flex items-center justify-center gap-4">
                <Link to="/doctor/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Doctor →</Link>
                <span className="text-border">|</span>
                <Link to="/staff/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Staff →</Link>
                <span className="text-border">|</span>
                <Link to="/pharmacist/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Pharmacy →</Link>
              </div>
              <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors block mt-3 text-xs">← Back to Website</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

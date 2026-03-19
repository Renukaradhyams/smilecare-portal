import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, UserPlus, Sparkles, Heart, Calendar } from "lucide-react";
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
  const [focused, setFocused] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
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
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <SEOHead title="Patient Login — Gouravi Dental" description="Login to your patient account" />

      {/* Left side */}
      <div className="hidden lg:flex lg:w-[55%] relative">
        <img src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1200&h=1600&fit=crop&q=80" alt="Dental Care" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-primary/65 to-primary/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: "spring" }}
          className="absolute top-[25%] left-[12%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">Trusted by 500+ Patients</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          className="absolute top-[50%] left-[8%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">Book Online 24/7</span>
          </div>
        </motion.div>

        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/90 text-sm font-semibold tracking-wide">PATIENT PORTAL</span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-3 leading-tight">Your Smile,<br />Our Priority</h2>
            <p className="text-white/70 text-sm max-w-sm leading-relaxed">View appointments, treatment history, and manage your dental health journey.</p>
            <div className="flex items-center gap-4 mt-6">
              {["Appointments", "Records", "Billing"].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white/80 text-xs border border-white/20">{tag}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex-1 flex items-center justify-center relative">
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 right-20 w-72 h-72 rounded-full bg-primary/10 blur-[100px]" />

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 w-full max-w-[420px] mx-6">

          <Link to="/" className="flex items-center gap-3 justify-center mb-10">
            <motion.div whileHover={{ rotate: 5, scale: 1.05 }} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold text-xl shadow-lg">G</motion.div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground">Gouravi</span>
              <span className="text-xs text-muted-foreground">Dental Clinic</span>
            </div>
          </Link>

          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-border/50">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-foreground">{isLogin ? "Patient Login" : "Create Account"}</h1>
              <p className="text-sm text-muted-foreground mt-1">{isLogin ? "Access your appointments & records" : "Register for your patient portal"}</p>
            </div>

            {/* Tab toggle */}
            <div className="flex gap-1 bg-muted/50 rounded-xl p-1 mb-6">
              <button onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                Login
              </button>
              <button onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${!isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required
                      className="mt-1.5 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                    <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 XXXXX" required
                      className="mt-1.5 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300" />
                  </div>
                </motion.div>
              )}
              <div>
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <div className={`relative mt-1.5 transition-all duration-300 ${focused === "email" ? "scale-[1.02]" : ""}`}>
                  <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focused === "email" ? "text-primary" : "text-muted-foreground"}`} />
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocused("email")} onBlur={() => setFocused("")}
                    placeholder="you@example.com" required
                    className="pl-10 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300" />
                </div>
              </div>
              <div>
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className={`relative mt-1.5 transition-all duration-300 ${focused === "password" ? "scale-[1.02]" : ""}`}>
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focused === "password" ? "text-primary" : "text-muted-foreground"}`} />
                  <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")} onBlur={() => setFocused("")}
                    placeholder="••••••••" required
                    className="pl-10 pr-10 rounded-xl h-12 border-border/60 bg-background/50 focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full rounded-xl h-12 bg-gradient-to-r from-primary to-secondary border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-primary-foreground font-semibold">
                  {isLogin ? "Login" : "Create Account"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </form>

            <div className="mt-8 pt-6 border-t border-border/50 text-center text-sm">
              <div className="flex items-center justify-center gap-4">
                <Link to="/doctor/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Doctor →</Link>
                <span className="text-border">|</span>
                <Link to="/admin/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Admin →</Link>
              </div>
              <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors block mt-3 text-xs">← Back to Website</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

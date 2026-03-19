import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserCheck, ArrowLeft, Eye, EyeOff, Sparkles, CalendarCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { staffMembers } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function StaffLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedStaff, setSelectedStaff] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState("");

  const handleLogin = () => {
    if (!selectedStaff) { setError("Please select your profile"); return; }
    if (!password) { setError("Please enter password"); return; }
    const staff = staffMembers.find((s) => s.id === selectedStaff);
    localStorage.setItem("staffAuth", JSON.stringify({ name: staff?.name, staffId: selectedStaff }));
    toast({ title: `Welcome, ${staff?.name}!`, description: "Logged in successfully." });
    navigate("/staff/dashboard");
  };

  const selected = staffMembers.find((s) => s.id === selectedStaff);

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-background via-background to-warning/5">
      <SEOHead title="Staff Login — Gouravi Dental" description="Staff login portal" />

      {/* Left side */}
      <div className="hidden lg:flex lg:w-[55%] relative">
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&h=1600&fit=crop&q=80" alt="Reception" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-warning/85 via-warning/65 to-warning/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: "spring" }}
          className="absolute top-[25%] left-[12%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">8 Appointments Today</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          className="absolute top-[50%] left-[8%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">3 Waiting</span>
          </div>
        </motion.div>

        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/90 text-sm font-semibold tracking-wide">RECEPTIONIST PORTAL</span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-3 leading-tight">Streamline Your<br />Front Desk</h2>
            <p className="text-white/70 text-sm max-w-sm leading-relaxed">Book appointments, manage patient check-ins, and keep the clinic running smoothly.</p>
            <div className="flex items-center gap-4 mt-6">
              {["Scheduling", "Check-ins", "Billing"].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white/80 text-xs border border-white/20">{tag}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex-1 flex items-center justify-center relative">
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 left-20 w-72 h-72 rounded-full bg-warning/10 blur-[100px]" />

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 w-full max-w-[420px] mx-6">

          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to website
          </Link>

          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-border/50">
            <div className="text-center mb-8">
              <motion.div whileHover={{ scale: 1.05 }} className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-warning to-warning/70 flex items-center justify-center mb-4 shadow-lg">
                <UserCheck className="w-8 h-8 text-primary-foreground" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground">Staff Login</h2>
              <p className="text-muted-foreground text-sm mt-1">Select your profile to continue</p>
            </div>

            <div className="space-y-5">
              <div>
                <Label className="text-sm font-medium">Select Staff</Label>
                <select value={selectedStaff} onChange={(e) => { setSelectedStaff(e.target.value); setError(""); }}
                  className="w-full border border-border/60 rounded-xl px-4 py-3 mt-1.5 bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-warning/30 focus:border-warning transition-all duration-300">
                  <option value="">Choose your profile...</option>
                  {staffMembers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {selected && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3 }}
                  className="p-4 rounded-xl bg-warning/5 flex items-center gap-4 border border-warning/20">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl shadow-sm">{selected.avatar}</div>
                  <div>
                    <p className="font-semibold text-foreground">{selected.name}</p>
                    <p className="text-sm text-muted-foreground">{selected.role}</p>
                  </div>
                </motion.div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Password</Label>
                  <button type="button" className="text-xs text-primary hover:text-primary/80 transition-colors">Forgot Password?</button>
                </div>
                <div className={`relative mt-1.5 transition-all duration-300 ${focused === "password" ? "scale-[1.02]" : ""}`}>
                  <Input type={showPassword ? "text" : "password"} placeholder="Enter password (any value)" value={password}
                    onFocus={() => setFocused("password")} onBlur={() => setFocused("")}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    className="rounded-xl h-12 pr-10 border-border/60 bg-background/50 focus:bg-background focus:border-warning focus:ring-2 focus:ring-warning/20 transition-all duration-300" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-destructive">{error}</motion.p>}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button className="w-full rounded-xl h-12 bg-gradient-to-r from-warning to-warning/80 border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-primary-foreground font-semibold" onClick={handleLogin}>
                  Sign In
                </Button>
              </motion.div>
            </div>

            <div className="mt-8 pt-6 border-t border-border/50 text-center text-sm">
              <div className="flex items-center justify-center gap-4">
                <Link to="/doctor/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Doctor →</Link>
                <span className="text-border">|</span>
                <Link to="/admin/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Admin →</Link>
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

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Stethoscope, ArrowLeft, Eye, EyeOff, Sparkles, Heart, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function DoctorLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState("");

  const handleLogin = () => {
    if (!selectedDoctor) { setError("Please select your profile"); return; }
    if (!password) { setError("Please enter password"); return; }
    const doc = mockDoctors.find((d) => d.id === selectedDoctor);
    localStorage.setItem("doctorAuth", JSON.stringify({ name: doc?.name, doctorId: selectedDoctor }));
    toast({ title: `Welcome, ${doc?.name}!`, description: "Logged in successfully." });
    navigate("/doctor/dashboard");
  };

  const selectedDoc = mockDoctors.find((d) => d.id === selectedDoctor);

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-background via-background to-success/5">
      <SEOHead title="Doctor Login — Gouravi Dental" description="Doctor login portal" />

      {/* Left side */}
      <div className="hidden lg:flex lg:w-[55%] relative">
        <img src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1200&h=1600&fit=crop&q=80" alt="Doctor" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-success/85 via-success/65 to-success/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Floating cards */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: "spring" }}
          className="absolute top-[25%] left-[12%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">12 Patients Today</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          className="absolute top-[50%] left-[8%] backdrop-blur-xl bg-white/20 rounded-2xl px-4 py-3 border border-white/30 shadow-lg">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">5 Treatments Pending</span>
          </div>
        </motion.div>

        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/90 text-sm font-semibold tracking-wide">DOCTOR PORTAL</span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-3 leading-tight">Your Patients,<br />Your Schedule</h2>
            <p className="text-white/70 text-sm max-w-sm leading-relaxed">Access treatment notes, dental charts, and your daily schedule — all in one clinical workspace.</p>
            <div className="flex items-center gap-4 mt-6">
              {["Dental Chart", "Treatment Notes", "Prescriptions"].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white/80 text-xs border border-white/20">{tag}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex-1 flex items-center justify-center relative">
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }}
          className="absolute bottom-20 right-20 w-72 h-72 rounded-full bg-success/10 blur-[100px]" />

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 w-full max-w-[420px] mx-6">

          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to website
          </Link>

          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-border/50">
            <div className="text-center mb-8">
              <motion.div whileHover={{ scale: 1.05 }} className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-success to-success/70 flex items-center justify-center mb-4 shadow-lg">
                <Stethoscope className="w-8 h-8 text-primary-foreground" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground">Doctor Login</h2>
              <p className="text-muted-foreground text-sm mt-1">Select your profile to continue</p>
            </div>

            <div className="space-y-5">
              <div>
                <Label className="text-sm font-medium">Select Doctor</Label>
                <select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setError(""); }}
                  className="w-full border border-border/60 rounded-xl px-4 py-3 mt-1.5 bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-success/30 focus:border-success transition-all duration-300">
                  <option value="">Choose your profile...</option>
                  {mockDoctors.map((doc) => <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialization}</option>)}
                </select>
              </div>

              {selectedDoc && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3 }}
                  className="p-4 rounded-xl bg-success/5 flex items-center gap-4 border border-success/20">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl shadow-sm">{selectedDoc.avatar}</div>
                  <div>
                    <p className="font-semibold text-foreground">{selectedDoc.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedDoc.specialization}</p>
                    <p className="text-xs text-muted-foreground">{selectedDoc.experience}</p>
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
                    className="rounded-xl h-12 pr-10 border-border/60 bg-background/50 focus:bg-background focus:border-success focus:ring-2 focus:ring-success/20 transition-all duration-300" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-destructive">{error}</motion.p>}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button className="w-full rounded-xl h-12 bg-gradient-to-r from-success to-success/80 border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-primary-foreground font-semibold" onClick={handleLogin}>
                  Sign In
                </Button>
              </motion.div>
            </div>

            <div className="mt-8 pt-6 border-t border-border/50 text-center text-sm">
              <div className="flex items-center justify-center gap-4">
                <Link to="/staff/login" className="text-primary hover:text-primary/80 transition-colors font-medium">Staff →</Link>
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

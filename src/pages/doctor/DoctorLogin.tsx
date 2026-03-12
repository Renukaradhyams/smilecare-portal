import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Stethoscope, ArrowLeft, Eye, EyeOff, Sparkles } from "lucide-react";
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
    <div className="min-h-screen flex relative overflow-hidden">
      <SEOHead title="Doctor Login" description="Doctor login portal" />

      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1200&h=1600&fit=crop&q=80"
          alt="Doctor at Dental Clinic"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-success" />
              <span className="text-success text-sm font-semibold">Doctor Portal</span>
            </div>
            <h2 className="text-3xl font-bold text-background mb-3">Your Patients,<br />Your Schedule</h2>
            <p className="text-background/70 text-sm max-w-sm">Access treatment notes, dental charts, and your daily schedule — all in one clinical workspace.</p>
          </motion.div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center bg-background relative">
        <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-background to-primary/5" />
        <div className="absolute bottom-20 right-20 w-72 h-72 rounded-full bg-success/10 blur-[120px]" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md mx-6">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>

          <div className="bg-card rounded-3xl p-8 border shadow-lg">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-success to-success/80 flex items-center justify-center mb-4 shadow-md">
                <Stethoscope className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Doctor Login</h2>
              <p className="text-muted-foreground mt-1">Select your profile to continue</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Select Doctor</Label>
                <select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setError(""); }}
                  className="w-full border rounded-xl px-4 py-3 mt-1 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="">Choose your profile...</option>
                  {mockDoctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialization}</option>
                  ))}
                </select>
              </div>

              {selectedDoc && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="p-4 rounded-xl bg-muted/50 flex items-center gap-4 border">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl shadow-sm">
                    {selectedDoc.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{selectedDoc.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedDoc.specialization}</p>
                    <p className="text-xs text-muted-foreground">{selectedDoc.experience} experience</p>
                  </div>
                </motion.div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <Label>Password</Label>
                  <button type="button" className="text-xs text-primary hover:underline">Forgot Password?</button>
                </div>
                <div className="relative mt-1">
                  <Input type={showPassword ? "text" : "password"} placeholder="Enter password (any value)" value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }} className="rounded-xl pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button className="w-full rounded-xl bg-gradient-to-r from-primary to-accent border-0 py-5 shadow-md hover:shadow-lg transition-shadow" onClick={handleLogin}>
                Sign In
              </Button>
            </div>

            <div className="mt-6 text-center text-sm text-muted-foreground space-y-2">
              <Link to="/staff/login" className="text-primary hover:underline block">Staff Login →</Link>
              <Link to="/admin/login" className="text-primary hover:underline block">Admin Login →</Link>
              <Link to="/" className="text-muted-foreground hover:text-foreground block mt-4">← Back to Website</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

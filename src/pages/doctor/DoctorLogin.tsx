import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Stethoscope, ArrowLeft } from "lucide-react";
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
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <SEOHead title="Doctor Login" description="Doctor login portal" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
      <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-20 right-20 w-72 h-72 rounded-full bg-accent/10 blur-[120px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md mx-4">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div className="bg-card rounded-3xl p-8 border shadow-lg">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-success to-success/80 flex items-center justify-center mb-4">
              <Stethoscope className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Doctor Login</h2>
            <p className="text-muted-foreground mt-1">Select your profile to continue</p>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Select Doctor</Label>
              <select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setError(""); }}
                className="w-full border rounded-xl px-4 py-3 mt-1 bg-background text-foreground text-sm">
                <option value="">Choose your profile...</option>
                {mockDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialization}</option>
                ))}
              </select>
            </div>

            {selectedDoc && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                className="p-4 rounded-xl bg-muted/50 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl">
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
              <Label>Password</Label>
              <Input type="password" placeholder="Enter password (any value)" value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }} className="mt-1 rounded-xl" />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button className="w-full rounded-xl bg-gradient-to-r from-primary to-accent border-0 py-5" onClick={handleLogin}>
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
  );
}

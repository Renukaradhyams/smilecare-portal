import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Save, RotateCcw } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { toothData as initialToothData } from "@/data/mockData";

interface ToothInfo {
  id: string;
  name: string;
  status: string;
}

export default function DoctorDentalChart() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teeth, setTeeth] = useState<ToothInfo[]>(initialToothData);
  const [selectedTooth, setSelectedTooth] = useState<ToothInfo | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [treatment, setTreatment] = useState("");
  const [notes, setNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const handleToothClick = (tooth: ToothInfo) => {
    setSelectedTooth(tooth);
    setNewStatus(tooth.status);
    setShowModal(true);
    setTreatment("");
    setNotes("");
  };

  const handleSave = () => {
    if (selectedTooth) {
      setTeeth(prev => prev.map(t => t.id === selectedTooth.id ? { ...t, status: newStatus } : t));
      toast({ title: "Treatment Saved", description: `Tooth ${selectedTooth.id} updated to ${newStatus === "treated" ? "Treated" : newStatus === "pending" ? "Needs Treatment" : "Normal"}` });
    }
    setShowModal(false);
  };

  const getToothColor = (status: string) => {
    switch (status) {
      case "treated": return "fill-emerald-400 stroke-emerald-600";
      case "pending": return "fill-amber-400 stroke-amber-600";
      default: return "fill-muted stroke-muted-foreground/40";
    }
  };

  const getLegendDotClass = (status: string) => {
    switch (status) {
      case "treated": return "bg-emerald-400 border-emerald-600";
      case "pending": return "bg-amber-400 border-amber-600";
      default: return "bg-muted border-muted-foreground/40";
    }
  };

  const upperRight = teeth.filter((t) => t.id.startsWith("1"));
  const upperLeft = teeth.filter((t) => t.id.startsWith("2"));
  const lowerLeft = teeth.filter((t) => t.id.startsWith("3"));
  const lowerRight = teeth.filter((t) => t.id.startsWith("4"));

  const ToothSVG = ({ tooth, isUpper }: { tooth: ToothInfo; isUpper: boolean }) => (
    <motion.button
      onClick={() => handleToothClick(tooth)}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.95 }}
      className="group relative"
    >
      <svg width="40" height="50" viewBox="0 0 40 50" className={`transition-all duration-300 ${getToothColor(tooth.status)} drop-shadow-sm hover:drop-shadow-md`}>
        {isUpper ? (
          <path d="M20 2 C15 2 10 5 8 12 C6 19 6 28 10 35 C14 42 18 46 20 48 C22 46 26 42 30 35 C34 28 34 19 32 12 C30 5 25 2 20 2 Z" strokeWidth="2" />
        ) : (
          <path d="M20 48 C15 48 10 45 8 38 C6 31 6 22 10 15 C14 8 18 4 20 2 C22 4 26 8 30 15 C34 22 34 31 32 38 C30 45 25 48 20 48 Z" strokeWidth="2" />
        )}
      </svg>
      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs text-muted-foreground group-hover:text-primary transition-colors font-medium">{tooth.id}</span>
    </motion.button>
  );

  return (
    <DoctorLayout title="Dental Chart" subtitle="Interactive tooth chart for treatment planning">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Legend */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          className="bg-card rounded-2xl border p-6 shadow-sm">
          <h3 className="text-lg font-bold text-foreground mb-4">Legend</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 ${getLegendDotClass("normal")}`} />
              <span className="text-sm text-foreground font-medium">Normal</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 ${getLegendDotClass("treated")}`} />
              <span className="text-sm text-foreground font-medium">Treated</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 ${getLegendDotClass("pending")}`} />
              <span className="text-sm text-foreground font-medium">Needs Treatment</span>
            </div>
          </div>
          <div className="mt-8">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Statistics</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Total Teeth</span><span className="font-medium text-foreground">{teeth.length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Treated</span><span className="font-bold text-emerald-600">{teeth.filter((t) => t.status === "treated").length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Pending</span><span className="font-bold text-amber-600">{teeth.filter((t) => t.status === "pending").length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Normal</span><span className="font-medium text-foreground">{teeth.filter((t) => t.status === "normal").length}</span></div>
            </div>
          </div>
        </motion.div>

        {/* Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-3 bg-card rounded-2xl border p-6 shadow-sm">
          <h3 className="text-lg font-bold text-foreground mb-6 text-center">Adult Dental Chart</h3>
          <div className="flex flex-col items-center gap-8">
            <div className="space-y-4">
              <p className="text-center text-sm font-medium text-muted-foreground">Upper Jaw</p>
              <div className="flex gap-2 justify-center">
                <div className="flex gap-1">{upperRight.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={true} />)}</div>
                <div className="w-px bg-border mx-2" />
                <div className="flex gap-1">{upperLeft.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={true} />)}</div>
              </div>
            </div>
            <div className="w-full h-px bg-border" />
            <div className="space-y-4">
              <div className="flex gap-2 justify-center">
                <div className="flex gap-1">{lowerRight.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
                <div className="w-px bg-border mx-2" />
                <div className="flex gap-1">{lowerLeft.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
              </div>
              <p className="text-center text-sm font-medium text-muted-foreground">Lower Jaw</p>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-8">Click on any tooth to add treatment details</p>
        </motion.div>
      </div>

      <AnimatePresence>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg">Tooth {selectedTooth?.id} — {selectedTooth?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Status</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  selectedTooth?.status === "treated" ? "bg-emerald-100 text-emerald-700"
                  : selectedTooth?.status === "pending" ? "bg-amber-100 text-amber-700"
                  : "bg-muted text-muted-foreground"
                }`}>
                  {selectedTooth?.status === "treated" ? "Treated" : selectedTooth?.status === "pending" ? "Needs Treatment" : "Normal"}
                </span>
              </div>
              <div>
                <Label className="text-sm font-medium">Update Status</Label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full border border-border/60 rounded-xl px-3 py-2.5 mt-1.5 text-sm bg-background text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="normal">Normal</option>
                  <option value="treated">Treated</option>
                  <option value="pending">Needs Treatment</option>
                </select>
              </div>
              <div>
                <Label className="text-sm font-medium">Treatment Type</Label>
                <select value={treatment} onChange={(e) => setTreatment(e.target.value)}
                  className="w-full border border-border/60 rounded-xl px-3 py-2.5 mt-1.5 text-sm bg-background text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="">Select treatment...</option>
                  <option value="filling">Filling</option>
                  <option value="extraction">Extraction</option>
                  <option value="root_canal">Root Canal</option>
                  <option value="crown">Crown</option>
                  <option value="cleaning">Professional Cleaning</option>
                </select>
              </div>
              <div>
                <Label className="text-sm font-medium">Notes</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add treatment notes..." className="mt-1.5 rounded-xl" rows={3} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowModal(false)} className="rounded-xl">Cancel</Button>
              <Button onClick={handleSave} className="bg-gradient-to-r from-primary to-secondary border-0 rounded-xl shadow-md hover:shadow-lg transition-all">
                <Save className="w-4 h-4 mr-2" /> Save Treatment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </AnimatePresence>
    </DoctorLayout>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Play, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { mockAppointments } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { useToast } from "@/hooks/use-toast";

export default function StaffVisitStatus() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState(mockAppointments);

  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const todayAppts = appointments.filter((a) => a.date === "2026-03-12");

  const updateStatus = (id: string, newStatus: string) => {
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: newStatus as any } : a));
    const apt = appointments.find((a) => a.id === id);
    toast({ title: "Status Updated", description: `${apt?.patientName} → ${newStatus}` });
  };

  const waiting = todayAppts.filter((a) => a.status === "Waiting" || a.status === "Scheduled" || a.status === "scheduled");
  const inProgress = todayAppts.filter((a) => a.status === "In Progress");
  const completed = todayAppts.filter((a) => a.status === "Completed" || a.status === "completed");

  const StatusCard = ({ apt }: { apt: typeof appointments[0] }) => {
    const treatColor = getColorForTreatment(apt.treatmentType);
    const statColor = getStatusColor(apt.status);
    return (
      <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className={`bg-card rounded-2xl border p-4 mb-3 hover:shadow-md transition-all`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium">
              {apt.patientName.split(" ").map((n) => n[0]).join("")}
            </div>
            <div>
              <h4 className="font-medium text-foreground">{apt.patientName}</h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                <p className={`text-sm ${treatColor.text}`}>{apt.treatmentType}</p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{apt.timeSlot}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{apt.doctorName}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {(apt.status === "Waiting" || apt.status === "Scheduled" || apt.status === "scheduled") && (
              <Button size="sm" onClick={() => updateStatus(apt.id, "In Progress")} className="rounded-lg bg-sky-500 hover:bg-sky-600 text-white">
                <Play className="w-4 h-4 mr-1" /> Start
              </Button>
            )}
            {apt.status === "In Progress" && (
              <Button size="sm" onClick={() => updateStatus(apt.id, "Completed")} className="rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white">
                <CheckCircle className="w-4 h-4 mr-1" /> Complete
              </Button>
            )}
            {apt.status !== "Completed" && apt.status !== "completed" && apt.status !== "cancelled" && (
              <Button size="sm" variant="ghost" onClick={() => updateStatus(apt.id, "cancelled")} className="rounded-lg text-destructive hover:bg-destructive/10">
                <XCircle className="w-4 h-4" />
              </Button>
            )}
            {(apt.status === "Completed" || apt.status === "completed") && (
              <Button size="sm" variant="outline" onClick={() => updateStatus(apt.id, "Waiting")} className="rounded-lg">
                <RefreshCw className="w-4 h-4 mr-1" /> Reset
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <StaffLayout title="Visit Status Board" subtitle="Track patient visits in real-time">
      <div className="grid lg:grid-cols-3 gap-6">
        {[
          { title: "Waiting", items: waiting, dotClass: "bg-amber-500 animate-pulse", countBg: "bg-amber-50 text-amber-700" },
          { title: "In Treatment", items: inProgress, dotClass: "bg-sky-500 animate-pulse", countBg: "bg-sky-50 text-sky-700" },
          { title: "Completed", items: completed, dotClass: "bg-emerald-500", countBg: "bg-emerald-50 text-emerald-700" },
        ].map((col) => (
          <div key={col.title}>
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className={`w-4 h-4 rounded-full ${col.dotClass}`} />
              <h3 className="text-lg font-bold text-foreground">{col.title}</h3>
              <span className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${col.countBg}`}>{col.items.length}</span>
            </div>
            {col.items.map((apt) => <StatusCard key={apt.id} apt={apt} />)}
            {col.items.length === 0 && (
              <div className="bg-card rounded-2xl border p-8 text-center">
                <p className="text-muted-foreground text-sm">No patients</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </StaffLayout>
  );
}

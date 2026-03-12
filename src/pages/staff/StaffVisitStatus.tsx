import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Play, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { mockAppointments } from "@/data/mockData";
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

  const StatusCard = ({ apt }: { apt: typeof appointments[0] }) => (
    <div className="bg-card rounded-2xl border p-4 mb-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium">
            {apt.patientName.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <h4 className="font-medium text-foreground">{apt.patientName}</h4>
            <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{apt.timeSlot}</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{apt.doctorName}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {(apt.status === "Waiting" || apt.status === "Scheduled" || apt.status === "scheduled") && (
            <Button size="sm" onClick={() => updateStatus(apt.id, "In Progress")} className="rounded-lg">
              <Play className="w-4 h-4 mr-1" /> Start
            </Button>
          )}
          {apt.status === "In Progress" && (
            <Button size="sm" onClick={() => updateStatus(apt.id, "Completed")} className="rounded-lg bg-success text-success-foreground hover:bg-success/90">
              <CheckCircle className="w-4 h-4 mr-1" /> Complete
            </Button>
          )}
          {apt.status !== "Completed" && apt.status !== "completed" && apt.status !== "cancelled" && (
            <Button size="sm" variant="ghost" onClick={() => updateStatus(apt.id, "cancelled")} className="rounded-lg text-destructive">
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
    </div>
  );

  return (
    <StaffLayout title="Visit Status Board" subtitle="Track patient visits in real-time">
      <div className="grid lg:grid-cols-3 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-4 h-4 rounded-full bg-warning animate-pulse" />
            <h3 className="text-lg font-bold text-foreground">Waiting</h3>
            <span className="ml-auto px-3 py-1 rounded-full bg-warning/20 text-warning text-sm font-medium">{waiting.length}</span>
          </div>
          {waiting.map((apt) => <StatusCard key={apt.id} apt={apt} />)}
          {waiting.length === 0 && <div className="bg-card rounded-2xl border p-8 text-center"><p className="text-muted-foreground">No patients waiting</p></div>}
        </div>
        <div>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
            <h3 className="text-lg font-bold text-foreground">In Treatment</h3>
            <span className="ml-auto px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium">{inProgress.length}</span>
          </div>
          {inProgress.map((apt) => <StatusCard key={apt.id} apt={apt} />)}
          {inProgress.length === 0 && <div className="bg-card rounded-2xl border p-8 text-center"><p className="text-muted-foreground">No patients in treatment</p></div>}
        </div>
        <div>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-4 h-4 rounded-full bg-success" />
            <h3 className="text-lg font-bold text-foreground">Completed</h3>
            <span className="ml-auto px-3 py-1 rounded-full bg-success/20 text-success text-sm font-medium">{completed.length}</span>
          </div>
          {completed.map((apt) => <StatusCard key={apt.id} apt={apt} />)}
          {completed.length === 0 && <div className="bg-card rounded-2xl border p-8 text-center"><p className="text-muted-foreground">No completed visits</p></div>}
        </div>
      </div>
    </StaffLayout>
  );
}

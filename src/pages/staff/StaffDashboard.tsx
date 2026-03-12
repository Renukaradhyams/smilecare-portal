import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Calendar, Clock, CheckCircle } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { mockPatients, mockAppointments } from "@/data/mockData";

export default function StaffDashboard() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const todayAppts = mockAppointments.filter((a) => a.date === "2026-03-12");
  const waiting = todayAppts.filter((a) => a.status === "Waiting");
  const inProgress = todayAppts.filter((a) => a.status === "In Progress");
  const completed = todayAppts.filter((a) => a.status === "Completed" || a.status === "completed");

  const stats = [
    { title: "Total Patients", value: mockPatients.length, icon: UserPlus, color: "bg-primary/10 text-primary" },
    { title: "Today's Appointments", value: todayAppts.length, icon: Calendar, color: "bg-success/10 text-success" },
    { title: "Waiting", value: waiting.length, icon: Clock, color: "bg-warning/10 text-warning" },
    { title: "Completed", value: completed.length, icon: CheckCircle, color: "bg-accent/10 text-accent-foreground" },
  ];

  const quickActions = [
    { label: "New Patient", href: "/staff/add-patient", icon: UserPlus, color: "bg-primary/10 text-primary" },
    { label: "Schedule", href: "/staff/appointments", icon: Calendar, color: "bg-success/10 text-success" },
    { label: "Visit Status", href: "/staff/status", icon: Clock, color: "bg-warning/10 text-warning" },
    { label: "Patients", href: "/staff/patients", icon: CheckCircle, color: "bg-accent/10 text-accent-foreground" },
  ];

  return (
    <StaffLayout title="Reception Dashboard" subtitle="Manage appointments and patient check-ins">
      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {quickActions.map((action) => (
          <Link key={action.href} to={action.href}>
            <div className="bg-card rounded-2xl border p-5 text-center hover:shadow-md transition-shadow cursor-pointer">
              <div className={`w-12 h-12 mx-auto rounded-xl ${action.color} flex items-center justify-center mb-3`}>
                <action.icon className="w-6 h-6" />
              </div>
              <p className="font-medium text-foreground">{action.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border p-5">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Live Status Board */}
      <div className="bg-card rounded-2xl border p-6">
        <h3 className="text-lg font-bold text-foreground mb-6">Live Status Board</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-warning animate-pulse" />
              <h4 className="font-medium text-foreground">Waiting ({waiting.length})</h4>
            </div>
            {waiting.map((apt) => (
              <div key={apt.id} className="p-4 rounded-xl bg-warning/10 border border-warning/20">
                <p className="font-medium text-foreground">{apt.patientName}</p>
                <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
                <p className="text-xs text-warning mt-2">{apt.timeSlot}</p>
              </div>
            ))}
            {waiting.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No patients waiting</p>}
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
              <h4 className="font-medium text-foreground">In Treatment ({inProgress.length})</h4>
            </div>
            {inProgress.map((apt) => (
              <div key={apt.id} className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="font-medium text-foreground">{apt.patientName}</p>
                <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
                <p className="text-xs text-primary mt-2">with {apt.doctorName}</p>
              </div>
            ))}
            {inProgress.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No patients in treatment</p>}
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-success" />
              <h4 className="font-medium text-foreground">Completed ({completed.length})</h4>
            </div>
            {completed.map((apt) => (
              <div key={apt.id} className="p-4 rounded-xl bg-success/10 border border-success/20">
                <p className="font-medium text-foreground">{apt.patientName}</p>
                <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
                <p className="text-xs text-success mt-2">Checked out</p>
              </div>
            ))}
            {completed.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No completed visits</p>}
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}

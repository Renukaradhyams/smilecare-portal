import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Calendar, Clock, CheckCircle, ArrowRight, Users } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { mockPatients, mockAppointments } from "@/data/mockData";

export default function StaffDashboard() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const todayAppts = mockAppointments.filter((a) => a.date === "2026-03-12");
  const waiting = todayAppts.filter((a) => a.status === "Waiting");
  const inProgress = todayAppts.filter((a) => a.status === "In Progress");
  const completed = todayAppts.filter((a) => a.status === "Completed" || a.status === "completed");

  const quickActions = [
    { label: "Add Patient", description: "Register new patient", href: "/staff/add-patient", icon: UserPlus, gradient: "from-primary to-primary/70" },
    { label: "Schedule", description: "Book appointment", href: "/staff/appointments", icon: Calendar, gradient: "from-success to-success/70" },
    { label: "Visit Status", description: "Track live status", href: "/staff/status", icon: Clock, gradient: "from-warning to-warning/70" },
    { label: "Check-in", description: "Patient records", href: "/staff/patients", icon: Users, gradient: "from-secondary to-secondary/70" },
  ];

  const stats = [
    { title: "Total Patients", value: mockPatients.length, gradient: "from-primary to-primary/70", icon: Users },
    { title: "Today's Appointments", value: todayAppts.length, gradient: "from-success to-success/70", icon: Calendar },
    { title: "Waiting", value: waiting.length, gradient: "from-warning to-warning/70", icon: Clock },
    { title: "Completed", value: completed.length, gradient: "from-secondary to-secondary/70", icon: CheckCircle },
  ];

  return (
    <StaffLayout title="Reception Dashboard" subtitle="Manage appointments and patient check-ins">
      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {quickActions.map((action, index) => (
          <Link key={action.href} to={action.href}>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl border p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform`}>
                <action.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">{action.label}</p>
              <p className="text-[11px] text-muted-foreground">{action.description}</p>
              <ArrowRight className="w-4 h-4 text-muted-foreground mt-2 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 + 0.2 }}
            className="bg-card rounded-2xl border p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-sm`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground">{stat.title}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Status Board */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-card rounded-2xl border p-5">
        <h3 className="text-base font-bold text-foreground mb-5">Live Status Board</h3>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { title: "Waiting", items: waiting, color: "warning", dot: "bg-warning animate-pulse" },
            { title: "In Treatment", items: inProgress, color: "primary", dot: "bg-primary animate-pulse" },
            { title: "Completed", items: completed, color: "success", dot: "bg-success" },
          ].map((col) => (
            <div key={col.title} className="space-y-2.5">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                <h4 className="text-sm font-semibold text-foreground">{col.title} ({col.items.length})</h4>
              </div>
              {col.items.map((apt) => (
                <div key={apt.id} className={`p-3 rounded-xl bg-${col.color}/5 border border-${col.color}/15 hover:border-${col.color}/30 transition-colors`}>
                  <p className="text-sm font-medium text-foreground">{apt.patientName}</p>
                  <p className="text-[11px] text-muted-foreground">{apt.treatmentType}</p>
                  <p className={`text-[10px] mt-1.5 font-medium text-${col.color}`}>{apt.timeSlot}</p>
                </div>
              ))}
              {col.items.length === 0 && (
                <p className="text-[11px] text-muted-foreground text-center py-6 bg-muted/30 rounded-xl">No patients</p>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </StaffLayout>
  );
}

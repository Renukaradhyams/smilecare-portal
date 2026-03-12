import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Calendar, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight,
  Activity, Clock,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";

export default function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (!auth) navigate("/admin/login");
  }, [navigate]);

  const todayAppts = mockAppointments.filter((a) => a.date === "2026-03-12");
  const completedToday = todayAppts.filter((a) => a.status === "Completed" || a.status === "completed");
  const cancelledToday = mockAppointments.filter((a) => a.status === "cancelled");

  const stats = [
    { title: "Total Appointments", value: mockAppointments.length, change: "+12%", trend: "up", icon: Calendar, gradient: "from-primary to-primary/70" },
    { title: "Today's Appointments", value: todayAppts.length, change: "+5%", trend: "up", icon: Clock, gradient: "from-success to-success/70" },
    { title: "Completed Today", value: completedToday.length, change: "+18%", trend: "up", icon: Activity, gradient: "from-secondary to-secondary/70" },
    { title: "Cancelled", value: cancelledToday.length, change: "-3%", trend: "down", icon: TrendingUp, gradient: "from-warning to-warning/70" },
    { title: "Total Patients", value: mockPatients.length, change: "+8%", trend: "up", icon: Users, gradient: "from-primary to-secondary" },
  ];

  return (
    <AdminLayout title="Clinic Management Dashboard" subtitle="Overview of your clinic performance">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-sm`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className={`flex items-center gap-0.5 text-xs font-medium ${stat.trend === "up" ? "text-success" : "text-destructive"}`}>
                {stat.trend === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Patients + Today's Schedule */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-foreground">Recent Patients</h3>
            <Link to="/admin/patients" className="text-xs text-primary font-medium hover:underline">View All →</Link>
          </div>
          <div className="space-y-3">
            {mockPatients.slice(0, 5).map((patient, index) => {
              const doctor = mockDoctors.find((d) => d.id === patient.assignedDoctor);
              return (
                <motion.div key={patient.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-xs font-bold">
                      {patient.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{patient.name}</p>
                      <p className="text-xs text-muted-foreground">{doctor?.name || "Unassigned"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      patient.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"
                    }`}>{patient.status}</span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{patient.lastVisit}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="bg-card rounded-2xl border p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-foreground">Today's Schedule</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{todayAppts.length} appts</span>
          </div>
          <div className="space-y-2.5">
            {todayAppts.slice(0, 5).map((apt, index) => {
              const treatColor = getColorForTreatment(apt.treatmentType);
              const statColor = getStatusColor(apt.status);
              return (
                <motion.div key={apt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.06 }}
                  className={`p-3 rounded-xl border ${treatColor.border} ${treatColor.bg} hover:shadow-sm transition-all`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">{apt.timeSlot}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1 ${statColor.bg} ${statColor.text}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${statColor.dot}`} />
                      {apt.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{apt.patientName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                    <p className={`text-[11px] ${treatColor.text}`}>{apt.treatmentType}</p>
                  </div>
                </motion.div>
              );
            })}
            {todayAppts.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">No appointments today</div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

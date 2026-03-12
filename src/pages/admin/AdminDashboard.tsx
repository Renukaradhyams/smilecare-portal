import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Calendar, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";

export default function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (!auth) navigate("/admin/login");
  }, [navigate]);

  const todayAppts = mockAppointments.filter((a) => a.date === "2026-03-12");

  const stats = [
    { title: "Total Patients", value: mockPatients.length, change: "+12%", trend: "up", icon: Users, color: "bg-primary/10 text-primary" },
    { title: "Appointments Today", value: todayAppts.length, change: "+5%", trend: "up", icon: Calendar, color: "bg-success/10 text-success" },
    { title: "Revenue (MTD)", value: "₹88,500", change: "+18%", trend: "up", icon: DollarSign, color: "bg-warning/10 text-warning" },
    { title: "Active Treatments", value: mockPatients.reduce((s, p) => s + p.treatments.filter(t => t.status !== "Completed").length, 0), change: "-3%", trend: "down", icon: TrendingUp, color: "bg-accent/10 text-accent-foreground" },
  ];

  return (
    <AdminLayout title="Dashboard" subtitle="Welcome back! Here's your hospital overview">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card rounded-2xl p-5 border shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stat.trend === "up" ? "text-success" : "text-destructive"}`}>
                {stat.trend === "up" ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {stat.change}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.title}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Patients + Today's Schedule */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">Recent Patients</h3>
            <Link to="/admin/patients" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {mockPatients.slice(0, 4).map((patient) => {
              const doctor = mockDoctors.find((d) => d.id === patient.assignedDoctor);
              return (
                <div key={patient.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium">
                      {patient.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">{doctor?.name || "Unassigned"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Last Visit</p>
                    <p className="text-sm font-medium text-foreground">{patient.lastVisit}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">Today's Schedule</h3>
            <span className="text-sm text-muted-foreground">{todayAppts.length} appointments</span>
          </div>
          <div className="space-y-3">
            {todayAppts.slice(0, 5).map((apt) => (
              <div key={apt.id} className="p-3 rounded-xl border hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">{apt.timeSlot}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    apt.status === "Completed" || apt.status === "completed" ? "bg-success/20 text-success"
                    : apt.status === "In Progress" ? "bg-primary/20 text-primary"
                    : "bg-warning/20 text-warning"
                  }`}>{apt.status}</span>
                </div>
                <p className="text-sm text-foreground">{apt.patientName}</p>
                <p className="text-xs text-muted-foreground">{apt.treatmentType}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

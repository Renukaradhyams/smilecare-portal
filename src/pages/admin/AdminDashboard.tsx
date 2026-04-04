import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Calendar, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight,
  Activity, Clock, ChevronRight, Bell, Search, Settings, 
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { api } from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }

    const fetchStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStatsData(data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [navigate]);

  if (isLoading || !statsData) {
    return (
      <AdminLayout title="Clinic Dashboard">
        <div className="flex items-center justify-center py-24">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
            <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  const { totalAppointments, todayAppointments, totalPatients, recentPatients, cancelledAppointments } = statsData;

  const stats = [
    { title: "Total Appointment", value: totalAppointments, change: "+12%", trend: "up", icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Today's Schedule", value: todayAppointments.length, change: "+5%", trend: "up", icon: Clock, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Active Patients", value: totalPatients, change: "+8%", trend: "up", icon: Users, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Cancelled Cases", value: cancelledAppointments, change: "-3%", trend: "down", icon: Activity, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <AdminLayout title="System Overview" subtitle="Real-time clinic analytics and operations">
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <GlassCard key={stat.title} delay={index * 0.1} className="hover-lift">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  {stat.change}
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-extrabold text-foreground tracking-tight">{stat.value}</h3>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
          {/* Recent Registrations */}
          <GlassCard delay={0.4} className="min-h-[460px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Recent Registrations</h3>
                <p className="text-sm text-muted-foreground">Latest patients joined the clinic</p>
              </div>
              <Link to="/admin/patients">
                <Button variant="outline" size="sm" className="rounded-xl hover:bg-primary/5 border-primary/20 group">
                  View Directory
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentPatients.map((patient: any, index: number) => {
                const doctor = mockDoctors.find((d) => d.id === patient.assignedDoctor);
                return (
                  <motion.div 
                    key={patient.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.05 }}
                    onClick={() => navigate(`/admin/patients/${patient.id}`)}
                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted/40 transition-all cursor-pointer group border border-transparent hover:border-border/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg">
                        {patient.name.split(" ").map((n: string) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{patient.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                           <Activity className="w-3 h-3" /> {doctor?.name || "Unassigned"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        patient.status === "Active" ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" : "bg-muted text-muted-foreground border border-border"
                      }`}>{patient.status}</span>
                      <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center justify-end gap-1">
                        <Calendar className="w-3 h-3" /> {patient.lastVisit || patient.registeredDate}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </GlassCard>

          {/* Today's Schedule Mini */}
          <GlassCard delay={0.5} className="bg-gradient-to-br from-primary/5 via-background to-accent/5">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Treatments Today</h3>
                <p className="text-sm text-muted-foreground">{todayAppointments.length} appointments scheduled</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-4">
              {todayAppointments.slice(0, 4).map((apt: any, index: number) => {
                const treatColor = getColorForTreatment(apt.treatmentType);
                const statColor = getStatusColor(apt.status);
                return (
                  <motion.div 
                    key={apt.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + index * 0.05 }}
                    className={`p-4 rounded-2xl border ${treatColor.border} ${treatColor.bg} group hover:shadow-md transition-all`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-primary px-2.5 py-1 bg-white/60 dark:bg-black/20 rounded-lg shadow-sm">{apt.timeSlot}</span>
                      <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest flex items-center gap-1.5 ${statColor.bg} ${statColor.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${statColor.dot}`} />
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-foreground mb-1">{apt.patientName}</p>
                    <div className="flex items-center gap-2">
                       <div className={`w-2.5 h-2.5 rounded-full ${treatColor.dot}`} />
                       <p className={`text-xs font-medium ${treatColor.text}`}>{apt.treatmentType}</p>
                    </div>
                  </motion.div>
                );
              })}
              
              {todayAppointments.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">No appointments today</p>
                </div>
              )}

              {todayAppointments.length > 4 && (
                <Link to="/admin/appointments">
                  <Button variant="ghost" className="w-full rounded-xl text-sm font-bold text-primary group">
                    See remaining {todayAppointments.length - 4} more
                    <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </Link>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </AdminLayout>
  );
}

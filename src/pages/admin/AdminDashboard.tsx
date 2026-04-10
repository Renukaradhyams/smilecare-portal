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
import { SkeletonDashboard, SkeletonStatCards, SkeletonTable } from "@/components/ui/SkeletonDashboard";
import { StaggerGrid, StaggerItem } from "@/components/animation/StaggerGrid";
import { AnimatedList } from "@/components/animation/AnimatedList";
import { AnimatedCounter } from "@/components/animation/AnimatedCounter";
import { InventoryAlerts } from "@/components/dashboard/InventoryAlerts";
import { AppointmentTrends } from "@/components/dashboard/AppointmentTrends";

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

  const [view, setView] = useState<"today" | "weekly">("today");

  if (isLoading || !statsData) {
    return (
      <AdminLayout title="Clinic Dashboard">
        <SkeletonDashboard />
      </AdminLayout>
    );
  }

  const { totalAppointments, todayAppointments, upcomingAppointments, totalPatients, recentPatients, cancelledAppointments } = statsData;
  const activeAppts = view === "today" ? (todayAppointments || []) : [...(todayAppointments || []), ...(upcomingAppointments || [])];

  const stats = [
    { title: "Total Appointment", value: totalAppointments || 0, change: "+12%", trend: "up", icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Today's Schedule", value: Array.isArray(todayAppointments) ? todayAppointments.length : 0, change: "+5%", trend: "up", icon: Clock, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Active Patients", value: totalPatients || 0, change: "+8%", trend: "up", icon: Users, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Cancelled Cases", value: cancelledAppointments || 0, change: "-3%", trend: "down", icon: Activity, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <AdminLayout title="System Overview" subtitle="Real-time clinic analytics and operations">
      <div className="space-y-8">
        {/* Stats Grid */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <StaggerItem key={stat.title}>
              <GlassCard className="hover-lift">
                <div className="flex items-center justify-between mb-4">
                  <motion.div 
                    className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}
                    whileHover={{ rotate: 8, scale: 1.15 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  >
                    <stat.icon className="w-6 h-6" />
                  </motion.div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {stat.change}
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
                    <AnimatedCounter value={stat.value} />
                  </h3>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
          <div className="space-y-8">
            <AppointmentTrends />
            
            {/* Recent Registrations */}
            <GlassCard delay={0.3} className="min-h-[460px]">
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
            
            <div className="space-y-3">
              {Array.isArray(recentPatients) && recentPatients.length > 0 ? (
                <AnimatedList
                  items={recentPatients}
                  getKey={(patient: any) => patient.id}
                  renderItem={(patient: any) => (
                    <div 
                      onClick={() => navigate(`/admin/patients/${patient.id}`)}
                      className="flex items-center justify-between p-4 rounded-2xl transition-all cursor-pointer group border border-transparent hover:border-border/50 hover:bg-muted/40"
                    >
                      <div className="flex items-center gap-4">
                        <motion.div 
                          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        >
                          {patient.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                        </motion.div>
                        <div>
                          <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{patient.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                             <Activity className="w-3 h-3" /> {patient.doctorName || "Unassigned"}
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
                    </div>
                  )}
                />
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16 text-muted-foreground"
                >
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-muted-foreground/60" />
                  </div>
                  <p className="text-sm font-medium">No recent registrations</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">New patients will appear here</p>
                </motion.div>
              )}
            </div>
          </GlassCard>
        </div>

          <div className="space-y-8">
            <InventoryAlerts />

            {/* Today's Schedule Mini */}
            <GlassCard delay={0.4} className="bg-gradient-to-br from-primary/5 via-background to-accent/5">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    {view === "today" ? "Treatments Today" : "Upcoming (7 Days)"}
                  </h3>
                  <p className="text-sm text-muted-foreground">{activeAppts.length} appointments scheduled</p>
                </div>
                <div className="flex bg-muted rounded-xl p-1">
                  <button 
                    onClick={() => setView("today")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${view === "today" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Day
                  </button>
                  <button 
                    onClick={() => setView("weekly")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${view === "weekly" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Week
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {(Array.isArray(activeAppts) ? activeAppts : []).length > 0 ? (
                  <AnimatedList
                    items={(Array.isArray(activeAppts) ? activeAppts : []).slice(0, 4)}
                    getKey={(apt: any) => apt.id}
                    renderItem={(apt: any) => {
                      const treatColor = getColorForTreatment(apt.treatmentType);
                      const statColor = getStatusColor(apt.status);
                      return (
                        <div className={`p-4 rounded-2xl border ${treatColor.border} ${treatColor.bg} group hover:shadow-md transition-all cursor-pointer`}>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-black text-primary px-2.5 py-1 bg-white/60 dark:bg-black/20 rounded-lg shadow-sm">
                              {apt.timeSlot} {view === "weekly" && <span className="ml-2 font-medium opacity-60">| {apt.date}</span>}
                            </span>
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
                        </div>
                      );
                    }}
                  />
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-16"
                  >
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-8 h-8 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">No appointments {view === "today" ? "today" : "this week"}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Schedule will update automatically</p>
                  </motion.div>
                )}

                {activeAppts.length > 4 && (
                  <Link to="/admin/appointments">
                    <Button variant="ghost" className="w-full rounded-xl text-sm font-bold text-primary group">
                      See remaining {activeAppts.length - 4} more
                      <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

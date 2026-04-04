import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Calendar, Clock, CheckCircle, ArrowRight, Users, Activity, Bell, Settings, ChevronRight, Search } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { mockPatients, mockAppointments } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";

export default function StaffDashboard() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const todayAppts = mockAppointments.filter((a) => a.date === "2026-03-12");
  const waiting = todayAppts.filter((a) => a.status === "Waiting" || a.status === "Scheduled" || a.status === "scheduled");
  const inProgress = todayAppts.filter((a) => a.status === "In Progress");
  const completed = todayAppts.filter((a) => a.status === "Completed" || a.status === "completed");

  const quickActions = [
    { label: "New Patient", description: "Registration", href: "/staff/add-patient", icon: UserPlus, color: "text-primary", bg: "bg-primary/10" },
    { label: "Book Slot", description: "Scheduling", href: "/staff/appointments", icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Live Queue", description: "Real-time", href: "/staff/status", icon: Activity, color: "text-violet-500", bg: "bg-violet-500/10" },
    { label: "Directory", description: "Records", href: "/staff/patients", icon: Users, color: "text-rose-500", bg: "bg-rose-500/10" },
  ];

  const stats = [
    { title: "Today's Schedule", value: todayAppts.length, icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Waiting Room", value: waiting.length, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/15" },
    { title: "In Treatment", value: inProgress.length, icon: Activity, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Fulfillment", value: completed.length, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/15" },
  ];

  return (
    <StaffLayout title="Clinic Operations" subtitle="Reception desk and patient management flow">
      <div className="space-y-8">
        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <Link key={action.href} to={action.href}>
              <GlassCard delay={index * 0.05} className="hover-lift border-primary/5 hover:border-primary/20 p-5">
                <div className={`w-12 h-12 rounded-2xl ${action.bg} ${action.color} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-6 h-6" />
                </div>
                <h4 className="text-base font-black text-foreground mb-1 uppercase tracking-tight">{action.label}</h4>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 mb-2">{action.description}</p>
                <div className="flex items-center gap-1 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                  OPEN MODULE <ChevronRight className="w-3 h-3" />
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {/* Today's Schedule Overview */}
        <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
          <GlassCard delay={0.2} className="min-h-[460px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Today's Appointments</h3>
                <p className="text-sm text-muted-foreground">{todayAppts.length} patients scheduled for today</p>
              </div>
              <Link to="/staff/appointments">
                <Button variant="outline" size="sm" className="rounded-xl border-primary/20 hover:bg-primary/5 group">
                  Full Calendar
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              <div className="hidden md:grid grid-cols-4 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50 border-b border-border/40">
                <div>Patient</div>
                <div>Treatment</div>
                <div>Time</div>
                <div className="text-right">Status</div>
              </div>
              
              {todayAppts.map((apt, index) => {
                const treatColor = getColorForTreatment(apt.treatmentType);
                const statColor = getStatusColor(apt.status);
                return (
                  <motion.div 
                    key={apt.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="grid grid-cols-2 md:grid-cols-4 items-center p-4 rounded-2xl hover:bg-muted/40 transition-all border border-transparent hover:border-border/50 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                        {apt.patientName[0]}
                      </div>
                      <p className="text-sm font-bold text-foreground">{apt.patientName}</p>
                    </div>
                    <div className="hidden md:block">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg ${treatColor.bg} ${treatColor.text}`}>
                        {apt.treatmentType}
                      </span>
                    </div>
                    <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {apt.timeSlot}
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${statColor.bg} ${statColor.text} ${statColor.border}`}>
                        {apt.status}
                      </span>
                    </div>
                  </motion.div>
                );
              })}

              {todayAppts.length === 0 && (
                <div className="text-center py-20 opacity-40">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-bold uppercase tracking-widest">No appointments today</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Quick Stats & Analytics Sidebar */}
          <div className="space-y-6">
            <GlassCard delay={0.4} className="bg-gradient-to-br from-primary/5 to-accent/5 overflow-hidden relative">
               <div className="relative z-10">
                 <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-6 opacity-60">Fulfillment Progress</h4>
                 <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Waiting Room</span>
                        <span>{todayAppts.length > 0 ? Math.round((waiting.length/todayAppts.length)*100) : 0}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (waiting.length/todayAppts.length)*100 : 0}%` }} className="h-full bg-amber-500" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>In Treatment</span>
                        <span>{todayAppts.length > 0 ? Math.round((inProgress.length/todayAppts.length)*100) : 0}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (inProgress.length/todayAppts.length)*100 : 0}%` }} className="h-full bg-violet-500" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Completed Today</span>
                        <span>{todayAppts.length > 0 ? Math.round((completed.length/todayAppts.length)*100) : 0}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (completed.length/todayAppts.length)*100 : 0}%` }} className="h-full bg-emerald-500" />
                      </div>
                    </div>
                 </div>

                 <Link to="/staff/status">
                   <Button className="w-full mt-8 rounded-xl bg-foreground text-background hover:bg-foreground/90 font-bold text-xs uppercase tracking-widest h-12">
                     Open Live Monitor board
                     <ArrowRight className="ml-2 h-4 w-4" />
                   </Button>
                 </Link>
               </div>
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
            </GlassCard>

            <GlassCard delay={0.5} className="p-6 border-dashed border-2 border-border/60 flex flex-col items-center justify-center text-center">
               <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                 <Settings className="w-6 h-6 text-muted-foreground" />
               </div>
               <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Queue Settings</p>
               <p className="text-[10px] text-muted-foreground opacity-60 px-4">Adjust display timer and patient notification alerts.</p>
            </GlassCard>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}

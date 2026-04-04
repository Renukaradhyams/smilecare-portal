import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, ClipboardCheck, Clock, ArrowRight, Activity, Bell, Settings, ChevronRight } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Badge } from "@/components/ui/badge";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";

export default function DoctorDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login");
  }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];
  const myPatients = mockPatients.filter((p) => p.assignedDoctor === doctor.id);
  const todayAppts = mockAppointments.filter((a) => a.doctorId === doctor.id && a.date === "2026-03-12");
  const pendingTreatments = myPatients.filter((p) => p.treatments.some((t) => t.status === "Ongoing")).length;

  const stats = [
    { title: "My Patient", value: myPatients.length, icon: Users, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Today's Appts", value: todayAppts.length, icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Active Cases", value: pendingTreatments, icon: ClipboardCheck, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Avg. Visit", value: "45 min", icon: Clock, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <DoctorLayout title={`Welcome back, ${doctor.name}`} subtitle={`${doctor.specialization} — Gouravi Dental Clinic`}>
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <GlassCard key={stat.title} delay={index * 0.1} className="hover-lift">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className="p-1.5 rounded-lg bg-success/10 text-success text-[10px] font-bold">
                  +12.5%
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-extrabold text-foreground tracking-tight">{stat.value}</h3>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-8">
          {/* Today's Schedule */}
          <GlassCard delay={0.4} className="bg-gradient-to-br from-primary/5 via-background to-accent/5">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Treatments Today</h3>
                <p className="text-sm text-muted-foreground">{todayAppts.length} appointments scheduled</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-4">
              {todayAppts.map((apt, index) => {
                const treatColor = getColorForTreatment(apt.treatmentType);
                const statColor = getStatusColor(apt.status);
                return (
                  <motion.div 
                    key={apt.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.05 }}
                    className={`flex items-center gap-4 p-4 rounded-2xl border ${treatColor.border} ${treatColor.bg} hover:shadow-md transition-all group cursor-pointer`}
                  >
                    <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-white/60 dark:bg-black/20 shadow-sm border border-white/40">
                      <p className="text-sm font-black text-primary">{apt.timeSlot.split(" ")[0]}</p>
                      <p className="text-[10px] font-bold text-primary/70 uppercase tracking-tighter">{apt.timeSlot.split(" ")[1]}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to={`/doctor/patient/${apt.patientId}/timeline`} className="text-sm font-bold text-foreground truncate hover:text-primary transition-colors cursor-pointer block">
                        {apt.patientName}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                        <p className={`text-[11px] font-medium ${treatColor.text}`}>{apt.treatmentType}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className={`rounded-full text-[10px] px-3 py-1 border-0 uppercase tracking-widest font-black flex items-center gap-1.5 ${statColor.bg} ${statColor.text}`}>
                      <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${statColor.dot}`} />
                      {apt.status}
                    </Badge>
                  </motion.div>
                );
              })}
              {todayAppts.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">No appointments today</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Patient Directory Mini */}
          <GlassCard delay={0.5} className="min-h-[500px]">
             <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">My Patient Portfolio</h3>
                <p className="text-sm text-muted-foreground">Manage and track your assigned patients</p>
              </div>
              <Link to="/doctor/patients">
                <Button variant="outline" size="sm" className="rounded-xl hover:bg-primary/5 border-primary/20 group">
                  View All Patients
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myPatients.slice(0, 6).map((patient, index) => (
                <Link 
                  key={patient.id} 
                  to={`/doctor/patient/${patient.id}/timeline`}
                  className="p-4 rounded-3xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 hover:shadow-soft transition-all cursor-pointer group flex items-center gap-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-black shadow-lg group-hover:scale-105 transition-transform">
                    {patient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{patient.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{patient.age}Y • {patient.gender}</p>
                    <div className="flex items-center gap-2 mt-2">
                       <Badge variant="secondary" className={`rounded-full text-[9px] px-2 py-0 border-0 flex w-fit items-center gap-1 uppercase font-black tracking-wider ${
                         patient.status === "Active" ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" : "bg-muted text-muted-foreground"
                       }`}>{patient.status}</Badge>
                       <span className="text-[8px] font-black uppercase text-primary opacity-0 group-hover:opacity-100 transition-opacity">View Timeline</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </DoctorLayout>
  );
}

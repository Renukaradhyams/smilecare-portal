import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, ClipboardCheck, Clock, ArrowRight } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Badge } from "@/components/ui/badge";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";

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
    { title: "My Patients", value: myPatients.length, icon: Users, gradient: "from-primary to-primary/70" },
    { title: "Today's Appointments", value: todayAppts.length, icon: Calendar, gradient: "from-success to-success/70" },
    { title: "Pending Treatments", value: pendingTreatments, icon: ClipboardCheck, gradient: "from-warning to-warning/70" },
    { title: "Avg. Treatment Time", value: "45 min", icon: Clock, gradient: "from-secondary to-secondary/70" },
  ];

  return (
    <DoctorLayout title={`Welcome, ${doctor.name}`} subtitle={doctor.specialization}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
            className="bg-card rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3 shadow-sm`}>
              <stat.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Patients */}
        <div className="bg-card rounded-2xl border p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-foreground">My Patients</h3>
            <Link to="/doctor/patients" className="text-xs text-primary font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {myPatients.slice(0, 4).map((patient, index) => (
              <motion.div key={patient.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }}
                className="p-3 rounded-xl border hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer group">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-xs font-bold mb-2 group-hover:scale-105 transition-transform">
                  {patient.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <p className="text-sm font-medium text-foreground truncate">{patient.name}</p>
                <p className="text-[11px] text-muted-foreground">{patient.age} years</p>
                <Badge variant="secondary" className={`mt-1.5 rounded-full text-[10px] px-2 py-0 border-0 ${
                  patient.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"
                }`}>{patient.status}</Badge>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-card rounded-2xl border p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-foreground">Today's Schedule</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{todayAppts.length} appts</span>
          </div>
          <div className="space-y-2.5">
            {todayAppts.map((apt, index) => {
              const treatColor = getColorForTreatment(apt.treatmentType);
              const statColor = getStatusColor(apt.status);
              return (
                <motion.div key={apt.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${treatColor.border} ${treatColor.bg} transition-all hover:shadow-sm`}>
                  <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
                    <p className="text-sm font-bold text-primary">{apt.timeSlot.split(" ")[0]}</p>
                    <p className="text-[10px] text-primary/70">{apt.timeSlot.split(" ")[1]}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{apt.patientName}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                      <p className={`text-[11px] ${treatColor.text}`}>{apt.treatmentType}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className={`rounded-full text-[10px] px-2 py-0.5 border-0 inline-flex items-center gap-1 ${statColor.bg} ${statColor.text}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${statColor.dot}`} />
                    {apt.status}
                  </Badge>
                </motion.div>
              );
            })}
            {todayAppts.length === 0 && <p className="text-center text-muted-foreground py-8 text-sm">No appointments today</p>}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}

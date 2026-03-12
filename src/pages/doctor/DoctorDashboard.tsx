import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, ClipboardCheck, Clock } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Badge } from "@/components/ui/badge";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";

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
    { title: "My Patients", value: myPatients.length, icon: Users, color: "bg-primary/10 text-primary" },
    { title: "Today's Appointments", value: todayAppts.length, icon: Calendar, color: "bg-success/10 text-success" },
    { title: "Pending Treatments", value: pendingTreatments, icon: ClipboardCheck, color: "bg-warning/10 text-warning" },
    { title: "Avg. Treatment Time", value: "45 min", icon: Clock, color: "bg-accent/10 text-accent-foreground" },
  ];

  return (
    <DoctorLayout title={`Welcome, ${doctor.name}`} subtitle={doctor.specialization}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
            className="bg-card rounded-2xl p-5 border shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Patients */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">My Patients</h3>
            <Link to="/doctor/patients" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {myPatients.slice(0, 4).map((patient, index) => (
              <Link key={patient.id} to={`/doctor/patients`}>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-xl bg-muted/50 hover:bg-muted hover:scale-[1.02] transition-all cursor-pointer">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium mb-3">
                    {patient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <p className="font-medium text-foreground text-sm">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">{patient.age} years</p>
                  <Badge variant="outline" className={`mt-2 rounded-lg text-xs ${
                    patient.status === "Active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                  }`}>{patient.status}</Badge>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">Today's Schedule</h3>
            <span className="text-sm text-muted-foreground">{todayAppts.length} appointments</span>
          </div>
          <div className="space-y-3">
            {todayAppts.map((apt, index) => (
              <motion.div key={apt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl border hover:border-primary/30 transition-colors">
                <div className="text-center">
                  <p className="text-lg font-bold text-primary">{apt.timeSlot.split(":")[0]}</p>
                  <p className="text-xs text-muted-foreground">{apt.timeSlot.includes("PM") ? "PM" : "AM"}</p>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{apt.patientName}</p>
                  <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
                </div>
                <Badge variant="outline" className={`rounded-lg text-xs ${
                  apt.status === "Completed" || apt.status === "completed" ? "bg-success/10 text-success"
                  : apt.status === "In Progress" ? "bg-primary/10 text-primary"
                  : "bg-warning/10 text-warning"
                }`}>{apt.status}</Badge>
              </motion.div>
            ))}
            {todayAppts.length === 0 && <p className="text-center text-muted-foreground py-8">No appointments today</p>}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}

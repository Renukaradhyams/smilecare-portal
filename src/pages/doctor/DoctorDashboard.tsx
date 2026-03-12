import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays, Clock, User, LogOut, FileText, Users, CheckCircle, XCircle,
  Stethoscope, ClipboardList, Settings, Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { mockAppointments, mockDoctors, type Appointment } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-success/10 text-success border-success/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"today" | "upcoming" | "patients" | "schedule">("today");
  const [noteText, setNoteText] = useState("");
  const [selectedApt, setSelectedApt] = useState<string | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem("doctorAuth");
    if (!auth) navigate("/doctor/login");
  }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"name":"Dr. Priya Sharma","doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];
  const myAppointments = mockAppointments.filter((a) => a.doctorId === doctor.id);
  const todayDate = "2026-03-12";
  const todayAppts = myAppointments.filter((a) => a.date === todayDate);
  const upcomingAppts = myAppointments.filter((a) => a.date > todayDate && a.status === "scheduled");
  const uniquePatients = [...new Set(myAppointments.map((a) => a.patientId))];

  const handleLogout = () => {
    localStorage.removeItem("doctorAuth");
    navigate("/doctor/login");
  };

  const handleComplete = (id: string) => {
    toast({ title: "Appointment Completed", description: `Marked as completed.` });
  };

  const handleSaveNote = (id: string) => {
    toast({ title: "Note Saved", description: "Treatment notes have been saved." });
    setSelectedApt(null);
    setNoteText("");
  };

  const tabs = [
    { id: "today" as const, label: "Today's Schedule", icon: CalendarDays },
    { id: "upcoming" as const, label: "Upcoming", icon: Clock },
    { id: "patients" as const, label: "Patient Records", icon: Users },
    { id: "schedule" as const, label: "My Schedule", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Doctor Dashboard" description="Doctor dashboard - Gouravi Dental Clinic" />

      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
        <div className="container-custom flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold shadow">G</div>
            <span className="font-bold text-foreground">Doctor Portal</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <Stethoscope className="h-4 w-4 text-primary" />
              <span className="text-foreground font-medium">{doctor.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Welcome, {doctor.name} 👋</h1>
          <p className="text-muted-foreground mt-1">{doctor.specialization} • {doctor.qualification}</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Today's Appointments", value: todayAppts.length, icon: CalendarDays, color: "text-primary" },
            { label: "Upcoming", value: upcomingAppts.length, icon: Clock, color: "text-accent" },
            { label: "Total Patients", value: uniquePatients.length, icon: Users, color: "text-success" },
            { label: "Completed Today", value: todayAppts.filter((a) => a.status === "completed").length, icon: CheckCircle, color: "text-warning" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card rounded-2xl p-5 border shadow-sm">
              <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${activeTab === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              <tab.icon className="h-4 w-4" />{tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {(activeTab === "today" || activeTab === "upcoming") && (
          <div className="space-y-4">
            {(activeTab === "today" ? todayAppts : upcomingAppts).map((apt, i) => (
              <motion.div key={apt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card rounded-2xl border p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{apt.patientName}</h3>
                      <p className="text-sm text-muted-foreground">{apt.treatmentType}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{apt.date}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.timeSlot}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`${statusColors[apt.status]} rounded-lg`}>
                      {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                    </Badge>
                    {apt.status === "scheduled" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedApt(apt.id); setNoteText(""); }} className="rounded-lg">
                          <ClipboardList className="h-3 w-3 mr-1" /> Notes
                        </Button>
                        <Button size="sm" onClick={() => handleComplete(apt.id)} className="rounded-lg bg-success text-success-foreground hover:bg-success/90">
                          <CheckCircle className="h-3 w-3 mr-1" /> Complete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {selectedApt === apt.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 pt-4 border-t">
                    <Label className="text-sm">Treatment Notes</Label>
                    <Textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add treatment notes..." className="mt-2 rounded-xl" rows={3} />
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" onClick={() => handleSaveNote(apt.id)} className="rounded-lg"><Save className="h-3 w-3 mr-1" /> Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setSelectedApt(null)} className="rounded-lg">Cancel</Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
            {(activeTab === "today" ? todayAppts : upcomingAppts).length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No appointments</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "patients" && (
          <div className="space-y-4">
            {uniquePatients.map((pid, i) => {
              const patientAppts = myAppointments.filter((a) => a.patientId === pid);
              const latest = patientAppts[0];
              return (
                <motion.div key={pid} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-2xl border p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 flex-shrink-0">
                      <User className="h-6 w-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{latest.patientName}</h3>
                      <p className="text-sm text-muted-foreground">{latest.patientPhone} • {latest.patientEmail}</p>
                      <p className="text-xs text-muted-foreground mt-1">{patientAppts.length} visits • Last: {latest.treatmentType}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="bg-card rounded-2xl border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">My Schedule Settings</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label>Working Hours Start</Label>
                <Input defaultValue={doctor.workingHours.start} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Working Hours End</Label>
                <Input defaultValue={doctor.workingHours.end} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Break Start</Label>
                <Input defaultValue={doctor.breakTime.start} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Break End</Label>
                <Input defaultValue={doctor.breakTime.end} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Slot Duration (minutes)</Label>
                <Input type="number" defaultValue={doctor.slotDuration} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Blocked Days</Label>
                <Input defaultValue={doctor.blockedDays.join(", ")} placeholder="YYYY-MM-DD, ..." className="mt-1 rounded-xl" />
              </div>
            </div>
            <Button className="mt-6 rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              <Save className="h-4 w-4 mr-2" /> Save Schedule
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

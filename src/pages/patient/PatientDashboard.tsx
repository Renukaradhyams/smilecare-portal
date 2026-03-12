import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarDays, Clock, User, LogOut, FileText, History, X, Calendar, Stethoscope, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEOHead } from "@/components/SEOHead";
import { mockAppointments, type Appointment } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-success/10 text-success border-success/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  rescheduled: "bg-warning/10 text-warning border-warning/20",
};

const statusIcons: Record<string, React.ElementType> = {
  scheduled: Clock,
  completed: CheckCircle,
  cancelled: XCircle,
  rescheduled: RefreshCw,
};

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"upcoming" | "history">("upcoming");

  useEffect(() => {
    const auth = localStorage.getItem("patientAuth");
    if (!auth) navigate("/patient/login");
  }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("patientAuth") || '{"name":"Rahul Mehta"}');
  // Filter appointments for this patient (mock: show patient p1's appointments)
  const patientAppointments = mockAppointments.filter((a) => a.patientId === "p1");
  const upcoming = patientAppointments.filter((a) => a.status === "scheduled");
  const history = patientAppointments.filter((a) => a.status !== "scheduled");

  const handleLogout = () => {
    localStorage.removeItem("patientAuth");
    navigate("/patient/login");
  };

  const handleCancel = (id: string) => {
    toast({ title: "Appointment Cancelled", description: `Appointment ${id} has been cancelled.` });
  };

  const tabs = [
    { id: "upcoming" as const, label: "Upcoming", icon: CalendarDays, count: upcoming.length },
    { id: "history" as const, label: "History", icon: History, count: history.length },
  ];

  const displayAppointments = activeTab === "upcoming" ? upcoming : history;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Patient Dashboard" description="Your patient dashboard at Gouravi Dental Clinic" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
        <div className="container-custom flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold shadow">G</div>
            <span className="font-bold text-foreground">Patient Portal</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-foreground font-medium">{auth.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Welcome, {auth.name} 👋</h1>
          <p className="text-muted-foreground mt-1">Manage your appointments and dental records</p>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Upcoming", value: upcoming.length, icon: CalendarDays, color: "text-primary" },
            { label: "Completed", value: patientAppointments.filter((a) => a.status === "completed").length, icon: CheckCircle, color: "text-success" },
            { label: "Cancelled", value: patientAppointments.filter((a) => a.status === "cancelled").length, icon: XCircle, color: "text-destructive" },
            { label: "Total Visits", value: patientAppointments.length, icon: FileText, color: "text-accent" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-5 border shadow-sm"
            >
              <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <Link to="/appointment">
            <Button className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              <Calendar className="h-4 w-4 mr-2" /> Book New Appointment
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1 mb-6 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              <span className="text-xs bg-muted-foreground/10 px-1.5 py-0.5 rounded-md">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {displayAppointments.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No {activeTab} appointments</p>
            </div>
          ) : (
            displayAppointments.map((apt, i) => {
              const StatusIcon = statusIcons[apt.status];
              return (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-2xl border p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0">
                        <Stethoscope className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{apt.treatmentType}</h3>
                        <p className="text-sm text-muted-foreground">{apt.doctorName}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {apt.date}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {apt.timeSlot}</span>
                        </div>
                        {apt.notes && <p className="text-xs text-muted-foreground mt-2 italic">Note: {apt.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={`${statusColors[apt.status]} rounded-lg`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                      </Badge>
                      {apt.status === "scheduled" && (
                        <Button variant="ghost" size="sm" onClick={() => handleCancel(apt.id)} className="text-destructive hover:text-destructive">
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

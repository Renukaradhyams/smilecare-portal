import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays, Clock, User, LogOut, Users, CheckCircle, XCircle, Plus,
  Stethoscope, ShieldCheck, FileText, Download, Search, Edit, Trash2, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SEOHead } from "@/components/SEOHead";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { mockAppointments, mockPatients, mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-success/10 text-success border-success/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  rescheduled: "bg-warning/10 text-warning border-warning/20",
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"appointments" | "patients" | "doctors" | "reports">("appointments");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (!auth) navigate("/admin/login");
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/admin/login");
  };

  const handleExportCSV = () => {
    const headers = ["Patient", "Doctor", "Date", "Time", "Treatment", "Status"];
    const rows = mockAppointments.map((a) => [a.patientName, a.doctorName, a.date, a.timeSlot, a.treatmentType, a.status]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appointments-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report Exported", description: "CSV file has been downloaded." });
  };

  const filteredAppointments = mockAppointments.filter(
    (a) => a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase()) ||
      a.treatmentType.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPatients = mockPatients.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase())
  );

  const todayDate = "2026-03-12";
  const todayAppts = mockAppointments.filter((a) => a.date === todayDate);
  const completedToday = todayAppts.filter((a) => a.status === "completed").length;
  const cancelledToday = todayAppts.filter((a) => a.status === "cancelled").length;

  const tabs = [
    { id: "appointments" as const, label: "Appointments", icon: CalendarDays },
    { id: "patients" as const, label: "Patients", icon: Users },
    { id: "doctors" as const, label: "Doctors", icon: Stethoscope },
    { id: "reports" as const, label: "Reports", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Admin Dashboard" description="Admin dashboard - Gouravi Dental Clinic" />

      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
        <div className="container-custom flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold shadow">G</div>
            <span className="font-bold text-foreground">Admin Panel</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span className="text-foreground font-medium">Administrator</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Clinic Management Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage appointments, patients, doctors & reports</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Appointments", value: mockAppointments.length, icon: CalendarDays, color: "text-primary" },
            { label: "Today's Appts", value: todayAppts.length, icon: Clock, color: "text-accent" },
            { label: "Completed Today", value: completedToday, icon: CheckCircle, color: "text-success" },
            { label: "Cancelled", value: cancelledToday, icon: XCircle, color: "text-destructive" },
            { label: "Total Patients", value: mockPatients.length, icon: Users, color: "text-warning" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-4 border shadow-sm">
              <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-1 bg-muted rounded-xl p-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSearch(""); }}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${activeTab === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                <tab.icon className="h-4 w-4" />{tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-10 rounded-xl" />
          </div>
        </div>

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <div className="bg-card rounded-2xl border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Treatment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{apt.patientName}</TableCell>
                      <TableCell>{apt.doctorName}</TableCell>
                      <TableCell>{apt.date}</TableCell>
                      <TableCell>{apt.timeSlot}</TableCell>
                      <TableCell>{apt.treatmentType}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${statusColors[apt.status]} rounded-lg text-xs`}>
                          {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Edit className="h-3.5 w-3.5" /></Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Patients Tab */}
        {activeTab === "patients" && (
          <div className="bg-card rounded-2xl border overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold text-foreground">Patient Records</h3>
              <Button size="sm" className="rounded-lg bg-gradient-to-r from-primary to-accent border-0">
                <Plus className="h-4 w-4 mr-1" /> Add Patient
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Blood Group</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.email}</TableCell>
                      <TableCell>{p.phone}</TableCell>
                      <TableCell>{p.age}</TableCell>
                      <TableCell>{p.gender}</TableCell>
                      <TableCell>{p.bloodGroup}</TableCell>
                      <TableCell>{p.registeredDate}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Edit className="h-3.5 w-3.5" /></Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Doctors Tab */}
        {activeTab === "doctors" && (
          <div className="grid md:grid-cols-3 gap-6">
            {mockDoctors.map((doc, i) => (
              <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card rounded-2xl border p-6 text-center">
                <img src={doc.image} alt={doc.name} className="w-20 h-20 rounded-2xl object-cover mx-auto mb-4" loading="lazy" />
                <h3 className="font-semibold text-foreground">{doc.name}</h3>
                <p className="text-sm text-primary">{doc.specialization}</p>
                <p className="text-xs text-muted-foreground mt-1">{doc.qualification}</p>
                <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                  <p>Hours: {doc.workingHours.start} - {doc.workingHours.end}</p>
                  <p>Break: {doc.breakTime.start} - {doc.breakTime.end}</p>
                  <p>Slot: {doc.slotDuration} min</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" className="flex-1 rounded-lg"><Edit className="h-3 w-3 mr-1" /> Edit</Button>
                  <Button size="sm" variant="outline" className="flex-1 rounded-lg text-destructive border-destructive/20"><Trash2 className="h-3 w-3 mr-1" /> Remove</Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl border p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">Daily Appointment Report — {todayDate}</h3>
                <Button onClick={handleExportCSV} variant="outline" className="rounded-xl">
                  <Download className="h-4 w-4 mr-2" /> Export CSV
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Total", value: todayAppts.length, color: "text-primary" },
                  { label: "Scheduled", value: todayAppts.filter((a) => a.status === "scheduled").length, color: "text-accent" },
                  { label: "Completed", value: completedToday, color: "text-success" },
                  { label: "Cancelled", value: cancelledToday, color: "text-destructive" },
                ].map((s) => (
                  <div key={s.label} className="bg-muted/50 rounded-xl p-4 text-center">
                    <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Treatment</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todayAppts.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell className="font-medium">{apt.patientName}</TableCell>
                        <TableCell>{apt.doctorName}</TableCell>
                        <TableCell>{apt.timeSlot}</TableCell>
                        <TableCell>{apt.treatmentType}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`${statusColors[apt.status]} rounded-lg text-xs`}>
                            {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

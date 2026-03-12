import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Calendar, DollarSign, TrendingUp, Download } from "lucide-react";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

type Tab = "patients" | "appointments" | "billing";

export default function AdminReports() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("patients");

  useEffect(() => { if (!localStorage.getItem("adminAuth")) navigate("/admin/login"); }, [navigate]);

  const totalRevenue = mockPatients.reduce((sum, p) => sum + p.billingHistory.reduce((s, b) => s + b.amount, 0), 0);
  const paidAmount = mockPatients.reduce((sum, p) => sum + p.billingHistory.filter((b) => b.status === "Paid").reduce((s, b) => s + b.amount, 0), 0);
  const pendingAmount = totalRevenue - paidAmount;

  const handleExport = () => {
    let csv = "";
    if (tab === "patients") {
      csv = "Name,Age,Doctor,Status,Treatments,Total Billed\n" +
        mockPatients.map((p) => {
          const doc = mockDoctors.find((d) => d.id === p.assignedDoctor);
          return `${p.name},${p.age},${doc?.name || "N/A"},${p.status},${p.treatments.length},${p.billingHistory.reduce((s, b) => s + b.amount, 0)}`;
        }).join("\n");
    } else if (tab === "appointments") {
      csv = "Patient,Doctor,Date,Time,Type,Status\n" +
        mockAppointments.map((a) => `${a.patientName},${a.doctorName},${a.date},${a.timeSlot},${a.treatmentType},${a.status}`).join("\n");
    } else {
      csv = "Patient,Description,Date,Amount,Status\n" +
        mockPatients.flatMap((p) => p.billingHistory.map((b) => `${p.name},${b.description},${b.date},${b.amount},${b.status}`)).join("\n");
    }
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${tab}-report.csv`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${tab} report downloaded as CSV.` });
  };

  const tabs = [
    { id: "patients" as Tab, label: "Patient Report", icon: Users },
    { id: "appointments" as Tab, label: "Appointment Report", icon: Calendar },
    { id: "billing" as Tab, label: "Billing Summary", icon: DollarSign },
  ];

  return (
    <AdminLayout title="Reports" subtitle="View hospital analytics and summaries">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Patients", value: mockPatients.length, icon: Users, color: "bg-primary/10 text-primary" },
          { label: "Total Appointments", value: mockAppointments.length, icon: Calendar, color: "bg-success/10 text-success" },
          { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "bg-warning/10 text-warning" },
          { label: "Pending Amount", value: `₹${pendingAmount.toLocaleString()}`, icon: TrendingUp, color: "bg-destructive/10 text-destructive" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border p-5">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs + Export */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}>
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </div>
        <Button variant="outline" className="rounded-xl" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
      </div>

      {/* Patient Report */}
      {tab === "patients" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead><TableHead>Age</TableHead><TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead><TableHead>Treatments</TableHead><TableHead>Total Billed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockPatients.map((p) => {
                  const doc = mockDoctors.find((d) => d.id === p.assignedDoctor);
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.age}</TableCell>
                      <TableCell>{doc?.name || "N/A"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`rounded-lg text-xs ${
                          p.status === "Active" ? "bg-success/10 text-success" : p.status === "Pending" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"
                        }`}>{p.status}</Badge>
                      </TableCell>
                      <TableCell>{p.treatments.length}</TableCell>
                      <TableCell className="font-medium">₹{p.billingHistory.reduce((s, b) => s + b.amount, 0).toLocaleString()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Appointment Report */}
      {tab === "appointments" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 border-b">
            {["Scheduled", "Waiting", "In Progress", "Completed"].map((status) => (
              <div key={status} className="p-4 rounded-xl bg-muted/50 text-center">
                <p className="text-2xl font-bold text-foreground">{mockAppointments.filter((a) => a.status === status || a.status === status.toLowerCase()).length}</p>
                <p className="text-sm text-muted-foreground">{status}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Date</TableHead>
                  <TableHead>Time</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockAppointments.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.patientName}</TableCell>
                    <TableCell>{a.doctorName}</TableCell>
                    <TableCell>{a.date}</TableCell>
                    <TableCell>{a.timeSlot}</TableCell>
                    <TableCell>{a.treatmentType}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        (a.status === "Completed" || a.status === "completed") ? "bg-success/10 text-success"
                        : a.status === "In Progress" ? "bg-primary/10 text-primary"
                        : "bg-warning/10 text-warning"
                      }`}>{a.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Billing Summary */}
      {tab === "billing" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="grid grid-cols-3 gap-4 p-6 border-b">
            <div className="p-4 rounded-xl bg-success/10 text-center"><p className="text-2xl font-bold text-success">₹{paidAmount.toLocaleString()}</p><p className="text-sm text-muted-foreground">Paid</p></div>
            <div className="p-4 rounded-xl bg-warning/10 text-center"><p className="text-2xl font-bold text-warning">₹{pendingAmount.toLocaleString()}</p><p className="text-sm text-muted-foreground">Pending</p></div>
            <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-2xl font-bold text-primary">₹{totalRevenue.toLocaleString()}</p><p className="text-sm text-muted-foreground">Total</p></div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead><TableHead>Description</TableHead><TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead><TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockPatients.flatMap((p) => p.billingHistory.map((b) => ({ ...b, patientName: p.name }))).map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium">{b.patientName}</TableCell>
                    <TableCell>{b.description}</TableCell>
                    <TableCell>{b.date}</TableCell>
                    <TableCell className="font-medium">₹{b.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        b.status === "Paid" ? "bg-success/10 text-success" : b.status === "Pending" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                      }`}>{b.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
